// SPDX-License-Identifier: GPL-2.0-or-later
import { Worker } from 'node:worker_threads';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const kernel = process.env.LINUX_IMAGE || fileURLToPath(new URL('../vendor/linux/bzImage', import.meta.url));
const worker = new Worker(new URL('./worker-harness.mjs', import.meta.url), { workerData: { kernel } });
const decoder = new TextDecoder();
let output = '';
let progress = 0;
const events = [];
let resolveReady, rejectReady;
const ready = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; });
const deadline = setTimeout(() => rejectReady(new Error('El Web Worker no llegó a listo: ' + output.slice(-1500))), 90_000);
worker.on('error', rejectReady);
worker.on('message', data => {
  if (data.type === 'harness-ready') worker.postMessage({ type: 'boot' });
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
} finally {
  clearTimeout(deadline);
  await worker.terminate();
}
