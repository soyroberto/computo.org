// SPDX-License-Identifier: GPL-2.0-or-later
// Browser transport is isolated; Linux, v86, SHA and production worker code are real.
import { parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash, webcrypto } from 'node:crypto';
globalThis.self = globalThis;
Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
globalThis.addEventListener = () => {};
globalThis.postMessage = value => parentPort.postMessage(value);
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
globalThis.fetch = async url => {
  const key = String(url);
  if (key.endsWith('/vendor/assets.json')) return new Response(JSON.stringify(entries));
  const bytes = contents.get(key);
  return bytes ? new Response(bytes) : new Response('Unknown fixture path', { status: 404 });
};
await import('../src/linux-worker.js');
parentPort.on('message', data => globalThis.onmessage({ data }));
parentPort.postMessage({ type: 'harness-ready' });
