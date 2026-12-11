// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommands, groupCommands, helpCommand } from '../src/command-catalog.js';

test('el catálogo usa nombres reales, elimina duplicados y admite applets de shell', () => {
  assert.deepEqual(parseCommands('banner\n[\n[[\r\nawk\n\nbanner\n'), ['[', '[[', 'awk', 'banner']);
});

test('el filtrado no inventa comandos y no distingue mayúsculas', () => {
  const commands = ['awk', 'banner', 'bzcat', 'cat'];
  assert.deepEqual(groupCommands(commands, ' BANNER '), [{ label: 'Jugar con caracteres', names: ['banner'] }]);
  assert.deepEqual(groupCommands(commands, 'python'), []);
  assert.equal(groupCommands(commands, 'cat').flatMap(group => group.names).length, 2);
});

test('las categorías conservan cada comando una sola vez, incluidos los no clasificados', () => {
  const commands = ['[', 'awk', 'banner', 'cp', 'gzip', 'ps', 'unknown'];
  const groups = groupCommands(commands);
  assert.deepEqual(groups.flatMap(group => group.names).sort(), commands.slice().sort());
  assert.equal(groups.find(group => group.label === 'Otras utilidades').names[0], 'unknown');
});

test('la ayuda se pide a la versión compacta instalada, no a una página GNU', () => {
  assert.equal(helpCommand('banner'), 'banner --help');
  assert.equal(helpCommand('busybox'), 'busybox --help');
  assert.equal(helpCommand('['), 'busybox [ --help');
});
