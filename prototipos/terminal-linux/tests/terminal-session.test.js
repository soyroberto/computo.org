// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Terminal } from '../vendor/xterm/xterm.mjs';
import { replaceTerminal } from '../src/terminal-session.js';
const options = { cols: 80, rows: 24 };
const write = (terminal, data) => new Promise(resolve => terminal.write(data, resolve));
const firstLine = terminal => terminal.buffer.active.getLine(0).translateToString(true);

test('una salida pendiente de la sesión anterior no aparece en la nueva', async () => {
  const previous = new Terminal(options);
  previous.write('SESION_ANTERIOR');
  const next = replaceTerminal(previous, Terminal, options);
  await write(next, 'SESION_NUEVA');
  assert.equal(firstLine(next), 'SESION_NUEVA');
  next.dispose();
});
test('el decodificador UTF-8 incompleto tampoco cruza sesiones', async () => {
  const previous = new Terminal(options);
  await write(previous, Uint8Array.of(0xc3));
  const next = replaceTerminal(previous, Terminal, options);
  await write(next, Uint8Array.of(0xb3));
  assert.notEqual(firstLine(next), 'ó');
  next.dispose();
});
test('cada terminal nueva comienza con geometría 80×24 y buffer vacío', () => {
  const first = replaceTerminal(undefined, Terminal, options);
  assert.equal(first.cols, 80); assert.equal(first.rows, 24);
  assert.equal(firstLine(first), '');
  first.dispose();
});
