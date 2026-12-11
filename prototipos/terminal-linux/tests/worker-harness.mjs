// SPDX-License-Identifier: GPL-2.0-or-later
// Browser transport is isolated; Linux, v86, SHA and production worker code are real.
import { parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash, webcrypto } from 'node:crypto';
import { handleGateway } from '../cloudflare/gateway.js';
globalThis.self = globalThis;
Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
globalThis.addEventListener = () => {};
globalThis.postMessage = value => parentPort.postMessage(value);
globalThis.location = { origin: 'https://lab.computo.org' };
const networkFetch = globalThis.fetch;
const root = new URL('../', import.meta.url);
const entries = [
  { id: 'wasm', path: 'vendor/v86/v86.wasm', label: 'Emulador WASM' },
  { id: 'bios', path: 'vendor/v86/seabios.bin', label: 'BIOS' },
  { id: 'vga', path: 'vendor/v86/vgabios.bin', label: 'BIOS de vídeo' },
  { id: 'kernel', path: 'vendor/linux/bzImage', label: 'Linux mínimo' },
];
const contents = new Map();
for (const entry of entries) {
  const url = new URL(entry.path, root).href;
  const bytes = await fs.readFile(entry.id === 'kernel' ? workerData.kernel : fileURLToPath(url));
  entry.size = bytes.length;
  entry.sha256 = createHash('sha256').update(bytes).digest('hex');
  contents.set(url, bytes);
}
globalThis.fetch = async (url, options) => {
  const key = String(url);
  if (workerData.webEnabled && key.startsWith('https://lab.computo.org/linux/api/web?')) {
    return workerData.localGateway ? handleGateway(new Request(url, options), { fetcher: networkFetch }) : networkFetch(url, options);
  }
  if (key.endsWith('/vendor/assets.json')) return new Response(JSON.stringify(entries));
  const bytes = contents.get(key);
  return bytes ? new Response(bytes) : new Response('Unknown fixture path', { status: 404 });
};
await import('../src/linux-worker.js');
parentPort.on('message', data => globalThis.onmessage({ data }));
parentPort.postMessage({ type: 'harness-ready' });
