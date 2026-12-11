// SPDX-License-Identifier: GPL-2.0-or-later
import { Worker } from 'node:worker_threads';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const kernel = process.env.LINUX_IMAGE || fileURLToPath(new URL('../vendor/linux/bzImage', import.meta.url));
const webEnabled = process.env.LINUX_WEB === '1';
const localGateway = process.env.LINUX_GATEWAY_LOCAL === '1';
const worker = new Worker(new URL('./worker-harness.mjs', import.meta.url), { workerData: { kernel, webEnabled, localGateway } });
const decoder = new TextDecoder();
let output = '';
let progress = 0;
const events = [];
let resolveReady, rejectReady;
const ready = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; });
const deadline = setTimeout(() => rejectReady(new Error('El Web Worker no llegó a listo: ' + output.slice(-1500))), 90_000);
worker.on('error', rejectReady);
worker.on('message', data => {
  if (data.type === 'harness-ready') worker.postMessage({ type: 'boot', webEnabled });
  if (data.type === 'download') progress = Math.max(progress, data.percent);
  else events.push(data.type);
  if (data.type === 'serial') output += decoder.decode(data.bytes, { stream: true });
  if (data.type === 'error') rejectReady(new Error(data.message));
  if (data.type === 'ready') resolveReady();
});
try {
  await ready;
  clearTimeout(deadline);
  assert.equal(progress, 100);
  assert.ok(events.includes('booting'));
  assert.match(output, /Linux 6\.8\.12/);
  assert.match(output, /linux@computo:[^\r\n]*# /);
  const start = output.length;
  worker.postMessage({ type: 'input', bytes: new TextEncoder().encode("printf '\\nPUENTE_%s\\n' OK\r") });
  const timeout = Date.now() + 10_000;
  while (!output.slice(start).includes('\r\nPUENTE_OK\r\n') && !output.slice(start).includes('\nPUENTE_OK\n')) {
    if (Date.now() > timeout) throw new Error('No llegó la respuesta real por el puente de consola.');
    await new Promise(resolve => setTimeout(resolve, 30));
  }
  console.log('PASS producción: descarga SHA + Web Worker + arranque + serie ida/vuelta');
  if (webEnabled) {
    const before = output.length;
    worker.postMessage({ type: 'input', bytes: new TextEncoder().encode("wget -qO /tmp/gnu.html http://www.gnu.org/; test -s /tmp/gnu.html && printf '\\nWEB_%s\\n' REAL; grep -i -m1 '<!doctype' /tmp/gnu.html\r") });
    const deadline = Date.now() + 25_000;
    while (!output.slice(before).includes('WEB_REAL')) {
      if (Date.now() > deadline) throw new Error('No llegó el documento real: ' + output.slice(-2500));
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    assert.match(output.slice(before), /<!DOCTYPE|<!doctype/);
    console.log('PASS producción: Linux wget → v86 fetch → ' + (localGateway ? 'módulo de pasarela local' : 'Cloudflare publicado') + ' → HTTPS GNU real');
  }
} finally {
  clearTimeout(deadline);
  await worker.terminate();
}
