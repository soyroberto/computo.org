// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { MACHINE, buildOptions, hasShellPrompt, verifyBytes, encodeInput, progressPercent } from '../src/machine.js';

const resources = { kernel: new ArrayBuffer(4), bios: new ArrayBuffer(2), vga: new ArrayBuffer(2), wasmFn: async () => ({}) };
test('el instrumento conserva 80 columnas y 24 filas', () => {
  assert.equal(MACHINE.cols, 80); assert.equal(MACHINE.rows, 24);
});
test('el kernel, BIOS y WASM son los bytes reales entregados', () => {
  const options = buildOptions(resources);
  assert.equal(options.bzimage.buffer, resources.kernel);
  assert.equal(options.bios.buffer, resources.bios);
  assert.equal(options.wasm_fn, resources.wasmFn);
});
test('la entrada usa la consola serie, no el teclado global', () => {
  const options = buildOptions(resources);
  assert.match(options.cmdline, /console=ttyS0,115200n8/);
  assert.equal(options.disable_keyboard, true);
  assert.equal(options.disable_mouse, true);
});
test('no se configura red, proxy, modem ni disco persistente', () => {
  const options = buildOptions(resources);
  assert.equal(options.net_device.type, 'none');
  for (const key of ['network_relay_url', 'modem', 'hda', 'hdb', 'initial_state']) assert.equal(options[key], undefined);
  assert.equal(options.net_device.relay_url, undefined);
});
test('el acceso educativo es explícito, usa fetch y no un relay externo', () => {
  const options = buildOptions({ ...resources, webEnabled: true, webProxy: 'https://lab.computo.org/linux/api/web?url=' });
  assert.equal(options.net_device.type, 'ne2k');
  assert.equal(options.net_device.relay_url, 'fetch');
  assert.equal(options.net_device.cors_proxy, 'https://lab.computo.org/linux/api/web?url=');
  assert.equal(options.hda, undefined);
  assert.throws(() => buildOptions({ ...resources, webEnabled: true }), /pasarela/);
});
test('cada arranque recibe su configuración y filesystem nuevos', () => {
  const a = buildOptions(resources), b = buildOptions(resources);
  assert.notEqual(a, b); assert.notEqual(a.filesystem, b.filesystem);
});
test('detecta los prompts de root, shell y Buildroot', () => {
  for (const prompt of ['\n~% ', '\r\nroot@lab:~# ', '\n$ ', '\n# ']) assert.equal(hasShellPrompt(prompt), true);
});
test('no confunde mensajes del kernel o una línea incompleta con prompt', () => {
  for (const text of ['Linux version 6.8', '[0.001] console initialized\n', 'root@lab', 'kernel #1 SMP\n', 'Linux version 6.8.12 (computo) #', 'Linux version 6.8.12 (computo) # ']) assert.equal(hasShellPrompt(text), false);
});
test('el prompt admite secuencias de color sin depender de ellas', () => {
  assert.equal(hasShellPrompt('\n\x1b[32mroot@lab:~# \x1b[0m'), true);
});
test('teclas y UTF-8 se transmiten como bytes', () => {
  assert.deepEqual([...encodeInput('\x03\r')], [3, 13]);
  assert.equal(new TextDecoder().decode(encodeInput('cómputo')), 'cómputo');
});
test('la verificación SHA comprueba datos descargados', async () => {
  const bytes = new TextEncoder().encode('Linux real');
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(await verifyBytes(bytes, hash, webcrypto.subtle), hash);
});
test('rechaza bytes distintos aunque el tamaño sea igual', async () => {
  const bytes = new TextEncoder().encode('kernel');
  const hash = createHash('sha256').update('kernal').digest('hex');
  await assert.rejects(verifyBytes(bytes, hash, webcrypto.subtle), /SHA-256/);
});
test('el progreso no sale del intervalo 0 a 100', () => {
  assert.equal(progressPercent(5, 10), 50); assert.equal(progressPercent(20, 10), 100);
  assert.equal(progressPercent(-5, 10), 0); assert.equal(progressPercent(5, 0), 0);
});
