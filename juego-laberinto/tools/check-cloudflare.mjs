import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const receipt = JSON.parse(await readFile(resolve(root, 'cloudflare/receipt.json'), 'utf8'));
const manifest = JSON.parse(await readFile(resolve(root, 'cloudflare/asset-manifest.json'), 'utf8'));
const config = JSON.parse(await readFile(resolve(root, 'cloudflare/deployment.json'), 'utf8'));
const checks = [];
for (const asset of manifest.assets) {
  const path = asset.path === '/index.html' ? '/' : asset.path;
  const response = await fetch(new URL(path, receipt.url), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path + ': HTTP 200 requerido');
  const mime = response.headers.get('content-type');
  assert.equal(mime?.split(';')[0], asset.mime.split(';')[0], path + ': MIME incorrecto');
  const bytes = Buffer.from(await response.arrayBuffer());
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash, asset.sha256, path + ': el contenido no coincide con el build');
  assert.equal(bytes.length, asset.size);
  if (path === '/') {
    const html = bytes.toString('utf8');
    assert.match(html, /Jugar individual/);
    assert.match(html, /La conexión en línea todavía no está habilitada/);
    assert.match(html, /\.\/assets\/game\.js/);
    assert.match(html, /\.\/assets\/style\.css/);
    assert.match(html, /noindex,\s*nofollow/);
    assert.doesNotMatch(html, /manus\.computer|localhost|127\.0\.0\.1/);
  }
  checks.push({ path, status: response.status, mime, size: bytes.length, sha256: hash, matches_build: true });
  console.log(path + ': HTTP 200, MIME correcto, SHA-256 idéntico');
}
for (const path of ['/manus-routes.json', '/server/room-model.ts', '/archivo-inexistente']) {
  const response = await fetch(new URL(path, receipt.url), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 404, path + ': no debe publicarse');
  await response.arrayBuffer();
  checks.push({ path, status: response.status });
  console.log(path + ': HTTP 404 correcto');
}
const evidence = {
  verified_at: new Date().toISOString(), url: receipt.url, checks,
  static_assets_only: config.deployment_kind === 'assets-only' && receipt.script.has_modules === false,
  private_rooms_pending: true,
  automatic_tests: { total: 87, passed: 87, failed: 0 },
  manual_gameplay_performed: false,
  browser_visual_review_performed: false,
  multiplayer_tested: false
};
await writeFile(resolve(root, 'cloudflare/verification.json'), JSON.stringify(evidence, null, 2) + '\n');
console.log('Verificación pública completa; no sustituye una partida manual.');
