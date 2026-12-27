import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Sólo prepara un input. El operador decide cuándo ejecutar la llamada MCP autorizada.
const root = fileURLToPath(new URL('../', import.meta.url));
const output = process.argv[2];
if (!output) throw new Error('Uso: node tools/prepare-multiplayer.mjs /tmp/laberinto-multiplayer-input.json');
const config = JSON.parse(await readFile(resolve(root, 'cloudflare/multiplayer/config.json'), 'utf8'));
if (config.worker_name !== 'laberinto-c') throw new Error('Destino inesperado');
const files = [];
const manifest = {};
const evidence = [];
for (const entry of config.files) {
  const bytes = await readFile(resolve(root, 'dist', entry.path.slice(1)));
  const base64 = bytes.toString('base64');
  const hash = createHash('sha256').update(base64 + extname(entry.path).slice(1)).digest('hex').slice(0,32);
  manifest[entry.path] = {hash,size:bytes.length};
  files.push({...entry,base64,hash});
  evidence.push({...entry,size:bytes.length,upload_hash:hash,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const module = await readFile(resolve(root,config.module_file));
const moduleBase64 = module.toString('base64');
const code = `async () => {
  const config=${JSON.stringify(config)};
  const files=${JSON.stringify(files)};
  const manifest=${JSON.stringify(manifest)};
  const moduleBase64=${JSON.stringify(moduleBase64)};
  let stage='preflight';
  try {
    const base='/accounts/'+accountId+'/workers';
    const scriptPath=base+'/scripts/'+config.worker_name;
    const namespace=await cloudflare.request({method:'GET',path:base+'/subdomain'});
    if(namespace.result.subdomain!==config.workers_dev_subdomain) throw new Error('Namespace inesperado');
    const previous=await cloudflare.request({method:'GET',path:scriptPath+'/deployments',query:{page:1,per_page:10}});
    const active=previous.result.deployments[0];
    if(!active?.versions?.some(v=>v.version_id===config.expected_previous_version&&v.percentage===100)) throw new Error('Versión anterior inesperada: revisar antes de actualizar');
    const listed=await cloudflare.request({method:'GET',path:base+'/scripts'});
    const existing=listed.result.find(s=>s.id===config.worker_name);
    if(!existing) throw new Error('El Worker propio no existe');
    if(existing.migration_tag) throw new Error('Ya tiene migración: no repetir creación de clases');
    stage='manifest';
    const session=await cloudflare.request({method:'POST',path:scriptPath+'/assets-upload-session',body:{manifest}});
    const jwt=session.result.jwt;
    let completion=session.result.buckets.length===0?jwt:undefined;
    stage='assets';
    for(const bucket of session.result.buckets){
      const form=new FormData();
      for(const hash of bucket){const f=files.find(f=>f.hash===hash); if(!f)throw new Error('Bucket inesperado');form.append(hash,new Blob([f.base64],{type:f.mime}),hash);}
      const r=await cloudflare.request({method:'POST',path:base+'/assets/upload',query:{base64:true},headers:{Authorization:'Bearer '+jwt},body:form});
      if(r.result.jwt)completion=r.result.jwt;
    }
    if(!completion)throw new Error('Carga incompleta');
    stage='worker_and_sqlite';
    const metadata={main_module:config.main_module,assets:{jwt:completion,config:config.assets_config},compatibility_date:config.compatibility_date,bindings:config.bindings,migrations:{new_tag:config.migration_tag,new_sqlite_classes:config.classes},observability:{enabled:false},logpush:false,cache_options:{enabled:false}};
    const form=new FormData();
    form.append('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}));
    const bytes=Uint8Array.from(atob(moduleBase64),c=>c.charCodeAt(0));
    form.append(config.main_module,new Blob([bytes],{type:'application/javascript+module'}),config.main_module);
    const uploaded=await cloudflare.request({method:'PUT',path:scriptPath,body:form});
    stage='workers_dev';
    const subdomain=await cloudflare.request({method:'POST',path:scriptPath+'/subdomain',body:{enabled:true,previews_enabled:false}});
    stage='receipt';
    const deployments=await cloudflare.request({method:'GET',path:scriptPath+'/deployments',query:{page:1,per_page:10}});
    const u=uploaded.result;
    return {status:'deployed',url:'https://'+config.worker_name+'.'+namespace.result.subdomain+'.workers.dev/',worker_name:config.worker_name,previous_version:config.expected_previous_version,script:{id:u.id,has_assets:u.has_assets,has_modules:u.has_modules,migration_tag:u.migration_tag,modified_on:u.modified_on},subdomain:subdomain.result,deployments:deployments.result.deployments.map(d=>({id:d.id,created_on:d.created_on,source:d.source,strategy:d.strategy,versions:d.versions})),manifest};
  }catch(error){return {status:'failed',stage,error:String(error)};}
}`;
await writeFile(output,JSON.stringify({code,truncate:false})+'\n',{mode:0o600});
await mkdir(resolve(root,'cloudflare/multiplayer'),{recursive:true});
await writeFile(resolve(root,'cloudflare/multiplayer/asset-manifest.json'),JSON.stringify({assets:evidence,worker:{file:config.module_file,size:module.length,sha256:createHash('sha256').update(module).digest('hex')},excluded:['manus-routes.json','server/','src/'],protocol:'laberinto-online-v1'},null,2)+'\n');
console.log('Input preparado fuera de Git; no publica ni guarda JWT.');
console.log(evidence.map(f=>f.path+': '+f.size+' bytes').join('\n'));
