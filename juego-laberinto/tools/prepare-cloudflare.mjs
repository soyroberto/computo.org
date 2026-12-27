import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Prepara una llamada explícita. No llama a Cloudflare ni publica por sí mismo.
// El payload contiene assets públicos, no credenciales. Mantenerlo fuera de Git.
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(resolve(root, 'cloudflare/deployment.json'), 'utf8'));
const output = process.argv[2];
if (!output) throw new Error('Uso: node tools/prepare-cloudflare.mjs /tmp/laberinto-cloudflare-input.json');
if (!config.new_worker_only || config.deployment_kind !== 'assets-only') {
  throw new Error('Este preparador sólo permite una aplicación NUEVA de assets estáticos.');
}

const files = [];
const manifest = {};
const evidence = [];
for (const entry of config.files) {
  if (!entry.path.startsWith('/') || entry.path.includes('..')) throw new Error('Ruta no válida');
  const bytes = await readFile(resolve(root, 'dist', entry.path.slice(1)));
  const base64 = bytes.toString('base64');
  const extension = extname(entry.path).slice(1);
  // Digest de 32 caracteres admitido por la API; no pretende compartir deduplicación con Wrangler.
  const hash = createHash('sha256').update(base64 + extension).digest('hex').slice(0, 32);
  manifest[entry.path] = { hash, size: bytes.length };
  files.push({ ...entry, hash, base64 });
  evidence.push({ path: entry.path, mime: entry.mime, size: bytes.length, upload_hash: hash,
    sha256: createHash('sha256').update(bytes).digest('hex') });
}

const code = `async () => {
  const config = ${JSON.stringify(config)};
  const manifest = ${JSON.stringify(manifest)};
  const files = ${JSON.stringify(files)};
  let stage = 'preflight';
  try {
    const base = '/accounts/' + accountId + '/workers';
    const current = await cloudflare.request({ method: 'GET', path: base + '/scripts' });
    if (current.result.some(s => s.id === config.worker_name)) {
      throw new Error('El Worker ya existe. No se sobrescribirá; revisar el recibo antes de cualquier nueva publicación.');
    }
    const namespace = await cloudflare.request({ method: 'GET', path: base + '/subdomain' });
    if (namespace.result.subdomain !== config.workers_dev_subdomain) throw new Error('Namespace inesperado');
    const scriptPath = base + '/scripts/' + config.worker_name;
    stage = 'register_manifest';
    const session = await cloudflare.request({ method: 'POST', path: scriptPath + '/assets-upload-session', body: {manifest} });
    const uploadJwt = session.result.jwt;
    const buckets = session.result.buckets;
    if (!uploadJwt || !Array.isArray(buckets)) throw new Error('Sesión de carga incompleta');
    let completionJwt = buckets.length === 0 ? uploadJwt : undefined;
    stage = 'upload_assets';
    for (const bucket of buckets) {
      const form = new FormData();
      for (const hash of bucket) {
        const file = files.find(f => f.hash === hash);
        if (!file) throw new Error('Hash inesperado en bucket');
        form.append(hash, new Blob([file.base64], {type:file.mime}), hash);
      }
      const uploaded = await cloudflare.request({ method:'POST', path:base + '/assets/upload', query:{base64:true}, headers:{Authorization:'Bearer ' + uploadJwt}, body:form });
      if (uploaded.result.jwt) completionJwt = uploaded.result.jwt;
    }
    if (!completionJwt) throw new Error('No se recibió confirmación de assets');
    stage = 'deploy_assets_only';
    const metadata = { assets:{jwt:completionJwt,config:config.assets_config}, compatibility_date:config.compatibility_date };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], {type:'application/json'}));
    const uploaded = await cloudflare.request({method:'PUT',path:scriptPath,body:form});
    stage = 'enable_workers_dev';
    const enabled = await cloudflare.request({method:'POST',path:scriptPath + '/subdomain',body:{enabled:config.workers_dev_enabled,previews_enabled:config.previews_enabled}});
    stage = 'read_deployment';
    const deployment = await cloudflare.request({method:'GET',path:scriptPath + '/deployments',query:{page:1,per_page:10}});
    const u = uploaded.result;
    return {status:'deployed',worker_name:config.worker_name,account_id:accountId,
      url:'https://' + config.worker_name + '.' + namespace.result.subdomain + '.workers.dev/',
      script:{id:u.id,etag:u.etag,has_assets:u.has_assets,has_modules:u.has_modules,handlers:u.handlers,created_on:u.created_on,modified_on:u.modified_on,deployment_id:u.deployment_id},
      subdomain:enabled.result,deployments:deployment.result,manifest};
  } catch(error) {
    return {status:'failed',stage,error:String(error)};
  }
}`;

await writeFile(output, JSON.stringify({ code, truncate: false }) + '\n', { mode: 0o600 });
await writeFile(resolve(root, 'cloudflare/asset-manifest.json'), JSON.stringify({
  build_source: '6759ac6a67c3469382ebd844672ce4f9f3fff97c',
  assets: evidence,
  excluded: ['manus-routes.json'],
  upload_hash_algorithm: 'sha256(base64(bytes) + extension).slice(0, 32)',
  verification_hash_algorithm: 'sha256(bytes)'
}, null, 2) + '\n');
console.log('Payload MCP preparado fuera de Git; tres assets públicos, sin credenciales.');
console.log(evidence.map(f => f.path + ': ' + f.size + ' bytes, SHA-256 ' + f.sha256).join('\n'));
