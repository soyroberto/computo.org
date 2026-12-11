// SPDX-License-Identifier: GPL-2.0-or-later
import { Worker } from 'node:worker_threads';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { IMAGE_EXAMPLE, PLOT_EXAMPLE } from '../src/graphics-examples.js';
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
  for (const [kind, command] of [['image', IMAGE_EXAMPLE], ['plot', PLOT_EXAMPLE]]) {
    const before = output.length;
    worker.postMessage({ type: 'input', bytes: new TextEncoder().encode(command + "; printf '\\nGRAPHICS_%s\\n' OK\r") });
    const end = Date.now() + 15_000;
    while (!output.slice(before).includes('GRAPHICS_OK')) {
      if (Date.now() > end) throw new Error('No llegó el gráfico real: ' + output.slice(-2500));
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    const match = output.slice(before).match(new RegExp('\\x1b\\]1777;computo;' + kind + ';([A-Za-z0-9+/=]+)\\x07'));
    assert.ok(match, 'Linux debe emitir el archivo por OSC 1777: ' + output.slice(before));
    const decoded = Buffer.from(match[1], 'base64');
    if (kind === 'image') {
      assert.equal(decoded.subarray(1, 4).toString(), 'PNG');
      assert.equal(decoded.readUInt32BE(16), 128);
      assert.equal(decoded.readUInt32BE(20), 80);
    } else {
      assert.match(decoded.toString(), /^x,y\n0,0\n/);
      assert.match(decoded.toString(), /20,400\n$/);
    }
    console.log('PASS producción: utilidad gráfica ' + kind + ' → archivo real → serie OSC 1777');
  }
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
