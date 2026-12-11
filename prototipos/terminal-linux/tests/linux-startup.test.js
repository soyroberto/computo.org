// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startupCommands } from '../src/linux-startup.js';
import { GRAPHICS_INSTALL_COMMAND } from '../src/graphics.js';

test('el arranque transfiere el script por líneas cortas y lo ejecuta dentro de Linux', () => {
  const commands = startupCommands();
  const lines = commands.trimEnd().split('\n');
  assert.ok(lines.length > 2);
  assert.ok(lines.every(line => Buffer.byteLength(line) < 800), 'No debe superar el editor de líneas de BusyBox');
  const encoded = lines.slice(0, -1).map(line => line.match(/^printf '%s' '([A-Za-z0-9+/=]+)' (?:>|>>) \/tmp\/.computo-startup\.b64$/)[1]).join('');
  const script = Buffer.from(encoded, 'base64').toString('utf8');
  assert.ok(script.startsWith(GRAPHICS_INSTALL_COMMAND));
  assert.match(script, /stty cols 80 rows 24/);
  assert.match(script, /PS1='linux@computo:/);
  assert.match(lines.at(-1), /base64 -d.*; \. \/tmp\/.computo-startup\.sh; rm -f/);
});
