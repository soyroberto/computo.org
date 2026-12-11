// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const app = read('src/app.js');
const worker = read('src/linux-worker.js');
const page = read('index.html');

test('la CPU corre en un Web Worker distinto de la interfaz', () => {
  assert.match(app, /new Worker\(new URL\('\.\/linux-worker\.js'/);
  assert.match(worker, /new V86\(buildOptions/);
  assert.doesNotMatch(app, /new V86/);
});
test('la pantalla recibe los bytes reales y el teclado vuelve al puerto serie', () => {
  assert.match(worker, /serial0-output-byte/);
  assert.match(worker, /serial_send_bytes\(0, event\.data\.bytes\)/);
  assert.match(app, /terminal\.write\(data\.bytes\)/);
  assert.match(app, /terminal\.onData\(send\)/);
});
test('la descarga se verifica antes de crear la CPU', () => {
  assert.match(worker, /await verifyBytes\(bytes, asset\.sha256\)/);
  assert.ok(worker.indexOf('await Promise.all') < worker.indexOf('new V86'));
});
test('los fuentes propios no guardan estado, ni crean un relay remoto general', () => {
  for (const source of [app, worker, read('src/machine.js'), read('src/tutorial.js')]) {
    assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|indexedDB)\b\s*\./);
    assert.doesNotMatch(source, /navigator\.serviceWorker/);
    assert.doesNotMatch(source, /save_state\s*\(/);
    assert.doesNotMatch(source, /network_relay_url\s*:/);
  }
});
test('reiniciar y salir destruyen la máquina anterior', () => {
  assert.match(app, /\$\('restart'\)\.onclick[\s\S]*?worker\?\.terminate\(\)/);
  assert.match(app, /addEventListener\('pagehide',[\s\S]*?worker\?\.terminate\(\)/);
  assert.match(app, /if \(event\.persisted\)/);
});
test('la página tiene arranque explícito, red educativa optativa y ausencia de persistencia', () => {
  assert.match(page, /id="start"/);
  assert.match(page, /id="educational-web"/);
  assert.match(app, /\$\('educational-web'\)\.checked = false/);
  assert.match(page, /Sin guardado entre visitas/i);
  assert.match(page, /RED DESACTIVADA/);
  assert.match(page, /No ofrece SSH, Internet general/);
  assert.match(page, /NO ES HARDWARE DEC ORIGINAL/);
  assert.doesNotMatch(page, /https:\/\/.*\.(?:css|js)["']/);
});
test('el tutorial ejecuta comandos en Linux y etiqueta su progreso como manual', () => {
  assert.match(app, /send\(line \+ '\\r'\)/);
  assert.match(page, /progreso es una marca manual/);
});
test('el enlace de retorno apunta al laboratorio existente, no al portal principal', () => {
  assert.match(page, /href="\.\.\/">← Laboratorio espacial/);
  assert.doesNotMatch(page, /href="https:\/\/computo\.org\//);
});
