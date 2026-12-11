// SPDX-License-Identifier: GPL-2.0-or-later
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { V86 } from '../vendor/v86/libv86.mjs';
import { buildOptions, encodeInput, hasShellPrompt } from '../src/machine.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const kernelPath = process.env.LINUX_IMAGE || path.join(root, 'vendor/linux/bzImage');
const arrayBuffer = async file => { const bytes = await fs.readFile(file); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); };
const kernel = await arrayBuffer(kernelPath);
const bios = await arrayBuffer(path.join(root, 'vendor/v86/seabios.bin'));
const vga = await arrayBuffer(path.join(root, 'vendor/v86/vgabios.bin'));
const wasm = await fs.readFile(path.join(root, 'vendor/v86/v86.wasm'));
let output = '';
let emulator;
let bootResolve;
let decoder = new TextDecoder();
const booted = new Promise(resolve => { bootResolve = resolve; });
let pending;
const timeout = setTimeout(() => { console.error('Arranque excedido. Última consola:\n' + output.slice(-3000)); process.exit(1); }, 90_000);

function observeByte(byte) {
  output += decoder.decode(Uint8Array.of(byte), { stream: true });
  if (hasShellPrompt(output)) bootResolve();
  if (pending && output.slice(pending.start).includes(pending.end)) {
    const result = output.slice(pending.start);
    pending.resolve(result); pending = undefined;
  }
}
function createMachine() {
  const machine = new V86(buildOptions({ kernel, bios, vga, wasmFn: async imports => (await WebAssembly.instantiate(wasm, imports)).instance.exports }));
  machine.add_listener('serial0-output-byte', observeByte);
  return machine;
}
emulator = createMachine();

await booted;
clearTimeout(timeout);
console.log('PASS Linux alcanzó la shell real');
const devices = emulator.v86.cpu.devices;
assert.ok(!devices.net && !devices.ne2k && !devices.virtio_net && !emulator.network_adapter);
console.log('PASS no se creó tarjeta ni adaptador de red');

async function command(cmd) {
  const id = 'C' + Math.random().toString(36).slice(2, 10);
  const end = 'FIN_' + id;
  const promise = new Promise(resolve => { pending = { start: output.length, end, resolve }; });
  // Construct the marker in Linux so the echoed input cannot satisfy the wait.
  emulator.serial_send_bytes(0, encodeInput(cmd + `; printf '\\nFIN_%s\\n' ${id}\n`));
  const result = await Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('Comando excedido: ' + cmd + '\n' + output.slice(-2000))), 12_000))]);
  return result;
}

const checks = [];
async function check(name, cmd, pattern) {
  const result = await command(cmd);
  assert.match(result, pattern, name);
  checks.push({ name, command: cmd, output: result });
  console.log('PASS ' + name);
}
try {
  await check('kernel Linux', 'uname -sr', /Linux 6\.8\.12/);
  await check('arquitectura x86', 'uname -m', /i[3-6]86/);
  await check('directorio de trabajo', 'pwd', /[\r\n]\/root[\r\n]/);
  await check('BusyBox real', 'busybox | head -1', /BusyBox v1\.36\.1/);
  await check('serie conserva UTF-8', "printf 'cómputo\\n'", /[\r\n]cómputo[\r\n]/);
  await check('banner produce letras ASCII', 'banner COMPUTO', /[\r\n][ #]{10,}[\r\n]/);
  await check('copiar y mover archivos', "printf 'copia real\\n' >/tmp/original; cp /tmp/original /tmp/copia; mv /tmp/copia /tmp/movido; cat /tmp/movido", /[\r\n]copia real[\r\n]/);
  await check('awk procesa texto', "printf '7 8\\n' | awk '{print $1+$2}'", /[\r\n]15[\r\n]/);
  await check('sort y uniq cooperan', "printf 'Linux\\nApolo\\nLinux\\n' | sort | uniq -c", /[\r\n]\s*2 Linux[\r\n]/);
  await check('find encuentra archivos reales', 'find /tmp -name movido', /[\r\n]\/tmp\/movido[\r\n]/);
  await check('tar y gzip conservan el archivo', 'tar -czf /tmp/prueba.tgz -C /tmp movido; tar -xOzf /tmp/prueba.tgz movido', /[\r\n]copia real[\r\n]/);
  await check('sha256sum calcula una suma real', "printf abc | sha256sum", /ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad/);
  await check('vi está instalado', 'vi --help', /BusyBox[^]*Usage: vi/);
  const listed = await command("printf 'LIST_%s\\n' BEGIN; busybox --list; printf 'LIST_%s\\n' END");
  const section = listed.split('LIST_BEGIN')[1].split('LIST_END')[0];
  const actual = section.split(/[\r\n]+/).map(name => name.trim()).filter(Boolean).sort();
  const expected = (await fs.readFile(path.join(root, 'vendor/linux/applets.txt'), 'utf8')).split(/\r?\n/).map(name => name.trim()).filter(Boolean).sort();
  assert.deepEqual(actual, expected, 'el catálogo corresponde a los applets reales');
  checks.push({ name: 'lista completa de applets reales', commands: actual });
  console.log('PASS lista completa de ' + actual.length + ' applets');
  await check('crear y leer archivos', "mkdir -p /tmp/mi-lab; printf 'hola desde la terminal\\n' > /tmp/mi-lab/notas.txt; cat /tmp/mi-lab/notas.txt", /[\r\n]hola desde la terminal[\r\n]/);
  await check('búsqueda', 'grep hola /tmp/mi-lab/notas.txt', /[\r\n]hola desde la terminal[\r\n]/);
  await check('tubería', 'cat /tmp/mi-lab/notas.txt | wc -l', /[\r\n]\s*1[\r\n]/);
  await check('procesos', 'ps', /PID[\s\S]*(?:sh|init)/);
  await check('geometría serie', 'stty cols 80 rows 24; stty size', /[\r\n]24 80[\r\n]/);
  await check('información proc', 'cat /proc/version', /Linux version 6\.8\.12/);
  // A real foreground command must be interrupted; no terminal-side emulation.
  emulator.serial_send_bytes(0, encodeInput('sleep 30\n'));
  await new Promise(resolve => setTimeout(resolve, 250));
  emulator.serial_send_bytes(0, Uint8Array.of(3));
  await new Promise(resolve => setTimeout(resolve, 250));
  await check('Ctrl+C recupera la shell', "printf 'INTERRUMPIDO\\n'", /[\r\n]INTERRUMPIDO[\r\n]/);
  await emulator.destroy();
  emulator = undefined;
  console.log('PASS instancia destruida; ningún estado se guarda');
  output = ''; decoder = new TextDecoder();
  const bootAgain = new Promise(resolve => { bootResolve = resolve; });
  emulator = createMachine();
  await Promise.race([bootAgain, new Promise((_, reject) => setTimeout(() => reject(new Error('El segundo arranque excedió el plazo.')), 90_000))]);
  await check('nuevo arranque elimina archivos anteriores', "if test -e /tmp/mi-lab/notas.txt; then printf 'PERSISTED\\n'; else printf 'RESET_OK\\n'; fi", /[\r\n]RESET_OK[\r\n]/);
  await emulator.destroy(); emulator = undefined;
  const report = { kernel: kernelPath, networkDevices: false, checks, date: new Date().toISOString() };
  if (process.env.LINUX_TEST_REPORT) await fs.writeFile(process.env.LINUX_TEST_REPORT, JSON.stringify(report, null, 2) + '\n');
} finally {
  if (emulator) await emulator.destroy();
}
process.exit(0);
