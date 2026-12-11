// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { groupCommands, helpCommand } from '../src/command-catalog.js';

test('las utilidades gráficas tienen ayuda propia y aparecen una sola vez en el catálogo', async () => {
  const commands = JSON.parse(await readFile(new URL('../vendor/linux/commands.json', import.meta.url), 'utf8'));
  assert.equal(commands.length, 212);
  assert.equal(new Set(commands).size, 212);
  assert.equal(helpCommand('verimagen'), 'verimagen --help');
  assert.equal(helpCommand('grafica'), 'grafica --help');
  assert.deepEqual(groupCommands(['grafica', 'verimagen']), [{ label: 'Imágenes y gráficos', names: ['grafica', 'verimagen'] }]);
});
