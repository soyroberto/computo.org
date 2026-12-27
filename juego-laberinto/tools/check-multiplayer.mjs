import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../',import.meta.url));
const receipt = JSON.parse(await readFile(resolve(root,'cloudflare/multiplayer/receipt.json'),'utf8'));
const manifest = JSON.parse(await readFile(resolve(root,'cloudflare/multiplayer/asset-manifest.json'),'utf8'));
assert.equal(receipt.status,'deployed');
const checks=[];
for (const asset of manifest.assets) {
  const path=asset.path==='/index.html'?'/':asset.path;
  const response=await fetch(new URL(path,receipt.url),{signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,path); const mime=response.headers.get('content-type');
  assert.equal(mime?.split(';')[0],asset.mime.split(';')[0]);
  const bytes=Buffer.from(await response.arrayBuffer()); const hash=createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash,asset.sha256,path+' no coincide con el build'); assert.equal(bytes.length,asset.size);
  if(path==='/'){
    const html=bytes.toString('utf8');
    assert.match(html,/Jugar individual/); assert.match(html,/Crear sala/); assert.match(html,/data-character="miga"/);
    assert.match(html,/assets\/game\.js\?v=[a-f0-9]{16}/); assert.match(html,/assets\/style\.css\?v=[a-f0-9]{16}/);
    assert.doesNotMatch(html,/manus\.computer|localhost|127\.0\.0\.1/);
  }
  checks.push({path,status:response.status,mime,size:bytes.length,sha256:hash,matches_build:true});
}
for(const path of ['/manus-routes.json','/server/worker.ts','/archivo-inexistente']){
  const response=await fetch(new URL(path,receipt.url),{signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,404,path); await response.arrayBuffer();checks.push({path,status:404});
}
const health=await fetch(new URL('/api/health',receipt.url));assert.equal(health.status,200);
assert.equal((await health.json()).version,'laberinto-online-v1');checks.push({path:'/api/health',status:200});
const status=await fetch(new URL('/api/status',receipt.url));assert.equal(status.status,200);
const admission=await status.json();assert.equal(admission.dailyLimit,3);assert.equal(admission.concurrentLimit,1);
const evidence={verified_at:new Date().toISOString(),url:receipt.url,checks,admission,manual_physical_gameplay_performed:false};
await writeFile(resolve(root,'cloudflare/multiplayer/verification.json'),JSON.stringify(evidence,null,2)+'\n');
console.log('HTTPS, MIME, tres hashes, rutas privadas y piloto verificados. No crea salas.');
