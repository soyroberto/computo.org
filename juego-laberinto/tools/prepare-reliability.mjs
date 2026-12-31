import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// Sólo prepara un input MCP privado; no publica ni guarda JWT en Git.
const root = fileURLToPath(new URL('../', import.meta.url));
const output = process.argv[2];
if (!output?.startsWith('/tmp/')) throw new Error('Uso: node tools/prepare-reliability.mjs /tmp/laberinto-reliability-input.json');
const config = JSON.parse(await readFile(resolve(root, 'cloudflare/fiabilidad/config.json'), 'utf8'));
assert.equal(config.worker_name, 'laberinto-c');
assert.equal(config.expected_previous_version, 'cc95b202-cec1-4389-a874-78ae086bdd15');
assert.equal(config.expected_migration_tag, 'laberinto-online-v1');
assert.equal(config.bindings.length, 4);
const module = await readFile(resolve(root, config.module_file));
const workerHash = createHash('sha256').update(module).digest('hex');
assert.notEqual(workerHash, config.previous_worker_sha256, 'Esta entrega debe corregir el servidor');
const preserved = ['sitio', 'juego-laberinto/shared/engine.ts', 'juego-laberinto/shared/maps.ts', 'juego-laberinto/shared/types.ts', 'juego-laberinto/src/render.ts', 'juego-laberinto/src/prediction.ts', 'juego-laberinto/src/sound.ts'];
assert.equal(execFileSync('git', ['diff', config.preservation_base_commit, '--name-only', '--', ...preserved], { cwd: resolve(root, '..'), encoding: 'utf8' }).trim(), '', 'Los componentes preservados no deben cambiar');
const files = [], manifest = {}, evidence = [];
for (const entry of config.files) {
  const bytes = await readFile(resolve(root, 'dist', entry.path.slice(1)));
  const base64 = bytes.toString('base64');
  const hash = createHash('sha256').update(base64 + extname(entry.path).slice(1)).digest('hex').slice(0, 32);
  manifest[entry.path] = { hash, size: bytes.length };
  files.push({ ...entry, base64, hash });
  evidence.push({ ...entry, size: bytes.length, upload_hash: hash, sha256: createHash('sha256').update(bytes).digest('hex') });
}
const code = `async () => {
  const config = ${JSON.stringify(config)};
  const files = ${JSON.stringify(files)};
  const manifest = ${JSON.stringify(manifest)};
  const moduleBase64 = ${JSON.stringify(module.toString('base64'))};
  const canonical = value => JSON.stringify(value, Object.keys(value).sort());
  const bindingsKey = list => JSON.stringify(list.map(canonical).sort());
  const preservedScript = s => ({id:s.id,etag:s.etag,modified_on:s.modified_on,...(s.migration_tag?{migration_tag:s.migration_tag}:{})});
  let stage = 'preflight';
  try {
    if (accountId !== '9c58d33225075c03b7bfcd74a3961303') throw new Error('Cuenta inesperada');
    const base = '/accounts/' + accountId + '/workers';
    const scriptPath = base + '/scripts/' + config.worker_name;
    const namespace = await cloudflare.request({method:'GET',path:base+'/subdomain'});
    if (namespace.result.subdomain !== config.workers_dev_subdomain) throw new Error('Namespace inesperado');
    const previous = await cloudflare.request({method:'GET',path:scriptPath+'/deployments',query:{page:1,per_page:10}});
    const active = previous.result.deployments[0];
    if (active?.versions?.length !== 1 || active.versions[0].version_id !== config.expected_previous_version || active.versions[0].percentage !== 100) throw new Error('Versión anterior inesperada; inspeccionar antes de reintentar');
    const listed = await cloudflare.request({method:'GET',path:base+'/scripts'});
    const existing = listed.result.find(s => s.id === config.worker_name);
    if (existing?.migration_tag !== config.expected_migration_tag || existing.etag !== config.expected_previous_etag) throw new Error('Script o migración actuales inesperados');
    const beforeOthers = listed.result.filter(s => config.workers_preserved.some(p=>p.id===s.id)).map(preservedScript).sort((a,b)=>a.id.localeCompare(b.id));
    if (JSON.stringify(beforeOthers) !== JSON.stringify(config.workers_preserved)) throw new Error('Revisar Workers ajenos antes de publicar');
    const settings = (await cloudflare.request({method:'GET',path:scriptPath+'/settings'})).result;
    if (bindingsKey(settings.bindings) !== bindingsKey(config.bindings)) throw new Error('Bindings existentes cambiaron');
    if (settings.compatibility_date !== config.compatibility_date || JSON.stringify(settings.compatibility_flags) !== JSON.stringify(config.compatibility_flags) || settings.logpush !== false || settings.cache_options?.enabled !== false) throw new Error('Configuración inesperada');
    stage = 'manifest';
    const session = await cloudflare.request({method:'POST',path:scriptPath+'/assets-upload-session',body:{manifest}});
    const jwt = session.result.jwt;
    let completion = session.result.buckets.length === 0 ? jwt : undefined;
    stage = 'assets';
    for (const bucket of session.result.buckets) {
      const form = new FormData();
      for (const hash of bucket) {
        const file = files.find(f => f.hash === hash);
        if (!file) throw new Error('Bucket inesperado');
        form.append(hash, new Blob([file.base64], {type:file.mime}), hash);
      }
      const uploaded = await cloudflare.request({method:'POST',path:base+'/assets/upload',query:{base64:true},headers:{Authorization:'Bearer '+jwt},body:form});
      if (uploaded.result.jwt) completion = uploaded.result.jwt;
    }
    if (!completion) throw new Error('Carga incompleta');
    stage = 'worker_reliability_fix_no_migration';
    const metadata = {
      main_module:config.main_module,
      assets:{jwt:completion,config:config.assets_config},
      compatibility_date:settings.compatibility_date,
      compatibility_flags:settings.compatibility_flags,
      bindings:settings.bindings,
      observability:{enabled:false},
      logpush:settings.logpush,
      cache_options:settings.cache_options
    };
    // Deliberadamente sin migrations: conserva clases SQLite y sus namespaces.
    const form = new FormData();
    form.append('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}));
    const bytes = Uint8Array.from(atob(moduleBase64),c=>c.charCodeAt(0));
    form.append(config.main_module,new Blob([bytes],{type:'application/javascript+module'}),config.main_module);
    const uploaded = await cloudflare.request({method:'PUT',path:scriptPath,body:form});
    stage = 'receipt_and_preservation';
    const deployments = (await cloudflare.request({method:'GET',path:scriptPath+'/deployments',query:{page:1,per_page:10}})).result.deployments;
    const afterSettings = (await cloudflare.request({method:'GET',path:scriptPath+'/settings'})).result;
    const afterScripts = (await cloudflare.request({method:'GET',path:base+'/scripts'})).result;
    const afterOthers = afterScripts.filter(s => config.workers_preserved.some(p=>p.id===s.id)).map(preservedScript).sort((a,b)=>a.id.localeCompare(b.id));
    const afterScript = afterScripts.find(s=>s.id===config.worker_name);
    const u = uploaded.result;
    return {status:'deployed',url:'https://'+config.worker_name+'.'+namespace.result.subdomain+'.workers.dev/',worker_name:config.worker_name,previous_version:config.expected_previous_version,script:{id:u.id,has_assets:u.has_assets,has_modules:u.has_modules,migration_tag:afterScript.migration_tag,modified_on:u.modified_on},deployments:deployments.map(d=>({id:d.id,created_on:d.created_on,source:d.source,strategy:d.strategy,versions:d.versions})),manifest,worker_sha256:${JSON.stringify(workerHash)},migrations_sent:false,preservation:{bindings:bindingsKey(afterSettings.bindings)===bindingsKey(settings.bindings),migration_tag:afterScript?.migration_tag===config.expected_migration_tag,other_workers:JSON.stringify(afterOthers)===JSON.stringify(beforeOthers),before_bindings:settings.bindings,after_bindings:afterSettings.bindings,before_other_workers:beforeOthers,after_other_workers:afterOthers},verification_required:true};
  } catch(error) { return {status:'failed',stage,error:String(error),inspect_deployments_before_retry:true}; }
}`;
await writeFile(output, JSON.stringify({ code, truncate: false }) + '\n', { mode: 0o600 });
await mkdir(resolve(root, 'cloudflare/fiabilidad'), { recursive: true });
await writeFile(resolve(root, 'cloudflare/fiabilidad/asset-manifest.json'), JSON.stringify({ assets: evidence, worker: { file: config.module_file, size: module.length, sha256: workerHash, identical_to_previous: false }, excluded: ['manus-routes.json', 'server/', 'src/'], protocol: 'laberinto-online-v1', migrations_sent: false, preservation_base_commit: config.preservation_base_commit }, null, 2) + '\n');
console.log('Input MCP privado preparado; fiabilidad de presencia/recuperación/resultados, motor preservado y sin migraciones. Esto no publica.');
console.log(evidence.map(f => f.path + ': ' + f.size + ' bytes').join('\n'));
