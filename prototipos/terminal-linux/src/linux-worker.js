// SPDX-License-Identifier: GPL-2.0-or-later
import { V86 } from '../vendor/v86/libv86.mjs';
import { buildOptions, hasShellPrompt, verifyBytes, encodeInput, progressPercent } from './machine.js';
import { makeEducationalFetch } from './educational-network.js';

let emulator;
let pending = [];
let flushTimer;
let tail = '';
let configured = false;
let ready = false;
let failed = false;
let loadTimer;

function fail(error) {
  if (failed) return;
  failed = true;
  clearTimeout(loadTimer);
  postMessage({ type: 'error', message: error?.message || String(error) });
  emulator?.stop();
}
self.addEventListener('unhandledrejection', event => { event.preventDefault(); fail(event.reason); });
self.addEventListener('error', event => fail(new Error(event.message)));

function flush() {
  flushTimer = undefined;
  if (!pending.length) return;
  const bytes = Uint8Array.from(pending);
  pending = [];
  postMessage({ type: 'serial', bytes }, [bytes.buffer]);
}

async function loadAsset(asset, index, loaded, total) {
  const response = await fetch(new URL(asset.path, new URL('../', import.meta.url)), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`No se pudo descargar ${asset.label}: HTTP ${response.status}.`);
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); size += value.length; loaded[index] = size;
    postMessage({ type: 'download', label: asset.label, percent: progressPercent(loaded.reduce((a, b) => a + b, 0), total) });
  }
  if (size !== asset.size) throw new Error(`El tamaño de ${asset.label} no coincide con el manifiesto.`);
  const bytes = new Uint8Array(size);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.length; }
  await verifyBytes(bytes, asset.sha256);
  return bytes.buffer;
}

async function boot(webEnabled = false) {
  if (emulator) return;
  postMessage({ type: 'loading' });
  const response = await fetch(new URL('../vendor/assets.json', import.meta.url), { cache: 'no-cache' });
  if (!response.ok) throw new Error('No se pudo leer el manifiesto de la máquina.');
  const assets = await response.json();
  const loaded = assets.map(() => 0);
  const total = assets.reduce((sum, item) => sum + item.size, 0);
  const resources = await Promise.all(assets.map((asset, i) => loadAsset(asset, i, loaded, total)));
  const byName = Object.fromEntries(assets.map((asset, i) => [asset.id, resources[i]]));
  postMessage({ type: 'booting' });
  emulator = new V86(buildOptions({
    webEnabled, webProxy: webEnabled ? new URL('/linux/api/web?url=', self.location.origin).href : undefined,
    kernel: byName.kernel, bios: byName.bios, vga: byName.vga,
    wasmFn: async imports => {
      const { instance } = await WebAssembly.instantiate(byName.wasm, imports);
      return instance.exports;
    },
  }));
  emulator.add_listener('emulator-ready', () => {
    const devices = emulator.v86.cpu.devices;
    if (!webEnabled && (devices.net || devices.ne2k || devices.virtio_net || emulator.network_adapter)) fail(new Error('La configuración no cumple el aislamiento de red.'));
    if (webEnabled) {
      if (!devices.net || !emulator.network_adapter) return fail(new Error('No se pudo crear el adaptador web educativo.'));
      const proxy = new URL('/linux/api/web?url=', self.location.origin).href;
      emulator.network_adapter.fetch = makeEducationalFetch(proxy);
    }
  });
  emulator.add_listener('serial0-output-byte', byte => {
    pending.push(byte);
    if (!flushTimer) flushTimer = setTimeout(flush, 16);
    tail = (tail + String.fromCharCode(byte)).slice(-1500);
    if (!configured && hasShellPrompt(tail)) {
      configured = true;
      // These commands are executed by BusyBox inside Linux, not simulated by JS.
      emulator.serial_send_bytes(0, encodeInput("export TERM=vt100; stty cols 80 rows 24; PS1='linux@computo:\\w # '; printf '\\033[2J\\033[H'; uname -sr; printf '\\nTu Linux vive en esta pestana. Escribe un comando.\\n'\n"));
    } else if (configured && !ready && /(?:^|[\r\n])linux@computo:[^\r\n]{0,100}# $/.test(tail)) {
      ready = true;
      clearTimeout(loadTimer);
      flush();
      postMessage({ type: 'ready', webEnabled });
    }
  });
  loadTimer = setTimeout(() => fail(new Error('Linux no alcanzó la consola en 90 segundos. Reinicia y prueba en un navegador de escritorio.')), 90_000);
}

self.onmessage = event => {
  if (event.data.type === 'boot') boot(event.data.webEnabled === true).catch(fail);
  if (event.data.type === 'input' && ready && !failed) emulator.serial_send_bytes(0, event.data.bytes);
};
