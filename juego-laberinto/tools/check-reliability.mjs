import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = resolve(root, 'cloudflare/fiabilidad');
const receipt = JSON.parse(await readFile(resolve(folder, 'receipt.json'), 'utf8'));
const manifest = JSON.parse(await readFile(resolve(folder, 'asset-manifest.json'), 'utf8'));
assert.equal(receipt.status, 'deployed');
assert.equal(receipt.worker_name, 'laberinto-c');
assert.equal(receipt.migrations_sent, false);
assert.equal(manifest.worker.identical_to_previous, false);
assert.equal(receipt.worker_sha256, manifest.worker.sha256);
for (const key of ['bindings', 'migration_tag', 'other_workers']) assert.equal(receipt.preservation[key], true, key);
const checks = [];
for (const asset of manifest.assets) {
  const path = asset.path === '/index.html' ? '/' : asset.path;
  const response = await fetch(new URL(path, receipt.url), { signal: AbortSignal.timeout(20000), cache: 'no-store' });
  assert.equal(response.status, 200, path);
  const mime = response.headers.get('content-type');
  assert.equal(mime?.split(';')[0], asset.mime.split(';')[0]);
  const bytes = Buffer.from(await response.arrayBuffer());
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash, asset.sha256, path + ' no coincide con el build');
  assert.equal(bytes.length, asset.size);
  if (path === '/') {
    const html = bytes.toString('utf8');
    for (const id of ['keep-waiting', 'close-room-button', 'room-countdown', 'start-requirements', 'confirm-close-room', 'result-notice']) assert.ok(html.includes('id="' + id + '"'));
    assert.match(html, /assets\/game\.js\?v=[a-f0-9]{16}/);
    assert.match(html, /assets\/style\.css\?v=[a-f0-9]{16}/);
    assert.doesNotMatch(html, /manus\.computer|localhost|127\.0\.0\.1/);
  }
  checks.push({ path, status: response.status, mime, size: bytes.length, sha256: hash, matches_build: true });
}
for (const path of ['/manus-routes.json', '/server/worker.ts', '/archivo-inexistente']) {
  const response = await fetch(new URL(path, receipt.url), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 404, path); await response.arrayBuffer(); checks.push({ path, status: 404 });
}
const health = await fetch(new URL('/api/health', receipt.url), { signal: AbortSignal.timeout(20000) });
assert.equal(health.status, 200); assert.equal((await health.json()).version, 'laberinto-online-v1');
checks.push({ path: '/api/health', status: 200, protocol_compatible: true });
const status = await fetch(new URL('/api/status', receipt.url), { signal: AbortSignal.timeout(20000) });
assert.equal(status.status, 200); const admission = await status.json();
assert.equal(admission.dailyLimit, 3); assert.equal(admission.concurrentLimit, 1);
checks.push({ path: '/api/status', status: 200, pilot_unchanged: true });
const closed = await fetch(new URL('/api/rooms/check', receipt.url), {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: new URL(receipt.url).origin },
  body: JSON.stringify({ version: 'laberinto-online-v1', roomId: 'f'.repeat(32), invitation: 'A'.repeat(43) }), signal: AbortSignal.timeout(20000),
});
assert.equal(closed.status, 404); assert.equal((await closed.json()).code, 'ROOM_NOT_FOUND');
checks.push({ path: '/api/rooms/check', status: 404, synthetic_nonexistent_invitation: true, no_reservation: true });
const wsURL = new URL('/ws?room=' + 'f'.repeat(32), receipt.url); wsURL.protocol = 'wss:';
const deniedUpgrade = await new Promise((resolve, reject) => {
  const ws = new WebSocket(wsURL, { headers: { Origin: new URL(receipt.url).origin } });
  const timer = setTimeout(() => { reject(new Error('El diagnóstico WSS agotó su plazo.')); ws.terminate(); }, 20000);
  ws.once('unexpected-response', (_request, response) => {
    clearTimeout(timer); response.resume(); resolve(response.statusCode); ws.terminate();
  });
  ws.once('open', () => { clearTimeout(timer); reject(new Error('La sala sintética no debe aceptar upgrade.')); ws.terminate(); });
  ws.on('error', error => { clearTimeout(timer); reject(error); });
});
assert.equal(deniedUpgrade, 404);
checks.push({ path: '/ws?room=synthetic-nonexistent', transport: 'wss', status: deniedUpgrade, no_reservation: true, authenticated_gameplay_tested: false });
const evidence = { verified_at: new Date().toISOString(), url: receipt.url, checks, admission,
  worker_sha256: manifest.worker.sha256, backend_updated_reliability: true, bindings_preserved: true, migrations_sent: false,
  public_rooms_created: 0, public_multiplayer_gameplay_performed: false, manual_physical_gameplay_performed: false };
await writeFile(resolve(folder, 'verification.json'), JSON.stringify(evidence, null, 2) + '\n');
console.log('HTTPS, MIME, hashes, diagnóstico de invitación y piloto verificados; cero salas públicas creadas.');
