// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { mkdtempSync, writeFileSync, chmodSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { GRAPHICS_LIMITS, GRAPHICS_INSTALL_COMMAND, GRAPHICS_IMAGE_DEMO_COMMAND, decodeGraphicPayload, mountGraphics } from '../src/graphics.js';

const payload = (type, bytes) => `computo;${type};${Buffer.from(bytes).toString('base64')}`;
const plot = text => decodeGraphicPayload(payload('plot', text));
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}
function png(width = 2, height = 1, extraBytes = 0) {
  const header = Buffer.alloc(13); header.writeUInt32BE(width); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2;
  const parts = [Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header)];
  if (extraBytes) parts.push(chunk('tEXt', Buffer.alloc(extraBytes)));
  // Dimension-limit fixtures intentionally contain only a tiny compressed row;
  // actual pixel decoding is separately enforced by mountGraphics.
  parts.push(chunk('IDAT', deflateSync(Buffer.from([0, 255, 0, 0, 0, 255, 0]))), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}
const JPEG = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwC7p3/IMtP+uKf+giiiivzefxM/Lcy/32t/il+bP//Z', 'base64');
const GIF = Buffer.from('R0lGODdhAgABAIEAAAD/AP8AAAAAAAAAACwAAAAAAgABAAAIBQADAAgIADs=', 'base64');
const WEBP = Buffer.from('UklGRjwAAABXRUJQVlA4IDAAAACwAQCdASoCAAEAAUAmJaACdAEO/gLsAM4/Whd1iCP/9NI//ppH/9NI+YsrSaSSAAA=', 'base64');

// Pure protocol / raster / CSV tests.
test('límites locales públicos e inmutables', () => {
  assert.deepEqual(GRAPHICS_LIMITS, { bytes: 131072, dimension: 2048, pixels: 4000000, points: 500 });
  assert.equal(Object.isFrozen(GRAPHICS_LIMITS), true);
});
test('otro namespace devuelve null; computo consume formatos desconocidos como error', () => {
  for (const data of [null, 123, 'other;image;AAAA', 'computo', 'computoX;plot;AAAA']) assert.equal(decodeGraphicPayload(data), null);
  for (const data of ['computo;', 'computo;image', 'computo;svg;AAAA', 'computo;plot;;AAAA']) assert.throws(() => decodeGraphicPayload(data));
});
test('base64 estricto rechaza símbolos, espacios, padding incorrecto y bits no canónicos', () => {
  for (const data of ['', 'Zg', 'Zh==', 'Zm9=', '====', 'AA=A', 'AA_A', 'AA-A', 'Zg==\n', ' Zg==', 'data:image/png;base64,AAAA']) {
    assert.throws(() => decodeGraphicPayload(`computo;image;${data}`), /Base64|vacío|128 KiB/);
  }
});
test('acepta PNG JPEG GIF WebP por sus bytes, no por extensión o etiqueta externa', () => {
  for (const [mime, bytes] of [['image/png', png()], ['image/jpeg', JPEG], ['image/gif', GIF], ['image/webp', WEBP]]) {
    const result = decodeGraphicPayload(payload('image', bytes));
    assert.equal(result.type, 'image'); assert.equal(result.mime, mime);
    assert.equal(result.width, 2); assert.equal(result.height, 1);
    assert.deepEqual(Buffer.from(result.bytes), bytes);
  }
});
test('rechaza SVG, HTML, firmas fingidas y contenedores raster incompletos', () => {
  for (const bytes of ['<svg xmlns="http://www.w3.org/2000/svg"></svg>', '<html><img src="https://x"></html>', 'image/png', Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]), 'GIF89a', 'RIFFxxxxWEBP']) {
    assert.throws(() => decodeGraphicPayload(payload('image', bytes)));
  }
  for (const bytes of [png(), JPEG, GIF, WEBP]) {
    assert.throws(() => decodeGraphicPayload(payload('image', bytes.subarray(0, bytes.length - 1))));
    assert.throws(() => decodeGraphicPayload(payload('image', Buffer.concat([bytes, Buffer.from('garbage')]))));
  }
  const damaged = png(); damaged[20] ^= 1;
  assert.throws(() => decodeGraphicPayload(payload('image', damaged)), /checksum/);
});
test('máximo 128 KiB exactos y rechazo antes de decodificar contenido sobredimensionado', () => {
  const overhead = png(2, 1, 1).length - 1;
  const exact = png(2, 1, GRAPHICS_LIMITS.bytes - overhead);
  assert.equal(exact.length, GRAPHICS_LIMITS.bytes);
  assert.equal(decodeGraphicPayload(payload('image', exact)).width, 2);
  assert.throws(() => decodeGraphicPayload(payload('image', Buffer.concat([exact, Buffer.from([0])]))), /128 KiB/);
  assert.throws(() => decodeGraphicPayload('computo;image;' + 'A'.repeat(200000)), /128 KiB/);
});
test('límites de lado, cero y 4 millones de píxeles se comprueban antes del bitmap', () => {
  for (const [width, height] of [[0, 1], [1, 0], [2049, 1], [1, 2049], [2048, 2048], [0xffffffff, 1]]) assert.throws(() => decodeGraphicPayload(payload('image', png(width, height))), /Dimensiones|2048/);
  assert.equal(decodeGraphicPayload(payload('image', png(2048, 1))).width, 2048);
  assert.equal(decodeGraphicPayload(payload('image', png(2000, 2000))).height, 2000);
  const gif = Buffer.from(GIF); gif.writeUInt16LE(2049, 6);
  assert.throws(() => decodeGraphicPayload(payload('image', gif)), /2048/);
  const jpeg = Buffer.from(JPEG), sof = jpeg.indexOf(Buffer.from([0xff, 0xc0])); jpeg.writeUInt16BE(2049, sof + 7);
  assert.throws(() => decodeGraphicPayload(payload('image', jpeg)), /2048/);
  const webp = Buffer.from(WEBP); webp.writeUInt16LE(2049, 26);
  assert.throws(() => decodeGraphicPayload(payload('image', webp)), /2048/);
});
test('CSV numérico simple admite cabecera opcional, BOM, CRLF, espacios y exponentes', () => {
  const expected = [{ x: -1.5, y: 200 }, { x: 0.5, y: -3 }];
  assert.deepEqual(plot('x,y\n-1.5,2e2\n.5,-3\n').points, expected);
  assert.deepEqual(plot('\ufeff x , y\r\n -1.5 , +200 \r\n 0.5 , -3 \r\n').points, expected);
  assert.deepEqual(plot('-1.5,200\n.5,-3').bounds, { minX: -1.5, maxX: 0.5, minY: -3, maxY: 200 });
});
test('CSV rechaza UTF-8 inválido, etiquetas, HTML, valores no finitos y columnas falsas', () => {
  assert.throws(() => decodeGraphicPayload(payload('plot', Buffer.from([0xc3, 0x28]))), /UTF-8/);
  for (const text of ['fecha,valor\n0,1\n1,2', 'x,y\n<script>,1\n1,2', '"0",1\n1,2', '0,1,2\n1,2', '0,\n1,2', '0,NaN\n1,2', '0,Infinity\n1,2', '0,1e309\n1,2', '0,0x10\n1,2', '0,1\n\n1,2', '0;1\n1;2', '0,1\r1,2', '0,1\u0000\n1,2']) assert.throws(() => plot(text));
});
test('CSV exige entre 2 y 500 puntos y conserva orden, extremos y constantes', () => {
  for (const text of ['', 'x,y', '0,1', 'x,y\n0,1']) assert.throws(() => plot(text), /2 y 500|vacío/);
  const rows = Array.from({ length: 500 }, (_, i) => `${i},${-i}`);
  assert.equal(plot(rows.join('\n')).points.length, 500);
  assert.throws(() => plot([...rows, '500,0'].join('\n')), /2 y 500/);
  assert.deepEqual(plot('2,3\n2,3').bounds, { minX: 2, maxX: 2, minY: 3, maxY: 3 });
  assert.deepEqual(plot('1e308,-1e308\n-1e308,1e308').points.map(point => point.x), [1e308, -1e308]);
});

// Small DOM doubles: any innerHTML usage fails, and no real browser is needed.
function dom({ bitmap, fallback = false } = {}) {
  const created = [], revoked = [], images = [], anchors = [], elements = new Map();
  class Element {
    constructor(tag = 'div') { this.tag = tag; this.style = {}; this.attributes = {}; this.listeners = {}; this.children = []; this.disabled = false; this.textContent = ''; }
    set innerHTML(_) { throw new Error('innerHTML prohibido'); }
    setAttribute(key, value) { this.attributes[key] = value; }
    replaceChildren(...children) { this.children = children; }
    appendChild(child) { this.children.push(child); }
    addEventListener(type, callback) { this.listeners[type] = callback; }
    click() { this.clicked = true; this.listeners.click?.(); }
    remove() { this.removed = true; }
    getContext() {
      this.calls ||= [];
      return new Proxy({}, { get: (_, key) => (...args) => this.calls.push([key, ...args]), set: (target, key, value) => { target[key] = value; return true; } });
    }
    toBlob(callback, mime) { this.exportCallback = callback; this.exportMime = mime; }
  }
  for (const id of ['graphics-output', 'graphics-status', 'graphics-clear', 'graphics-export', 'graphics-run-image', 'graphics-run-plot']) elements.set(id, new Element());
  const window = {
    Blob, URL: { createObjectURL(blob) { const url = `blob:test-${created.length}`; created.push({ url, blob }); return url; }, revokeObjectURL(url) { revoked.push(url); } },
    setTimeout(callback) { callback(); },
    Image: class { constructor() { images.push(this); } },
  };
  if (!fallback) window.createImageBitmap = bitmap || (async () => ({ width: 2, height: 1, close() { this.closed = true; } }));
  const document = { defaultView: window, body: new Element('body'), getElementById: id => elements.get(id), createElement(tag) { const element = new Element(tag); if (tag === 'a') anchors.push(element); return element; } };
  return { document, elements, created, revoked, images, anchors };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };

test('mount mantiene run buttons deshabilitados hasta ready, no instala handlers de ejecución', () => {
  const mock = dom(), graphics = mountGraphics(mock.document);
  for (const id of ['graphics-run-image', 'graphics-run-plot']) assert.equal(mock.elements.get(id).disabled, true);
  graphics.setReady(true);
  for (const id of ['graphics-run-image', 'graphics-run-plot']) { assert.equal(mock.elements.get(id).disabled, false); assert.equal(mock.elements.get(id).listeners.click, undefined); }
  graphics.setReady(false); assert.equal(mock.elements.get('graphics-run-plot').disabled, true);
  assert.equal(mock.elements.get('graphics-export').disabled, true);
});
test('handleOSC devuelve false ajeno y true para computo incluso en error, sin HTML', () => {
  const mock = dom(), graphics = mountGraphics(mock.document), status = mock.elements.get('graphics-status');
  const initial = status.textContent;
  assert.equal(graphics.handleOSC('other;image;AAAA'), false); assert.equal(status.textContent, initial);
  assert.equal(graphics.handleOSC('computo;html;<img src=x onerror=bad>'), true);
  assert.match(status.textContent, /Error:/); assert.equal(mock.elements.get('graphics-output').children.length, 0);
  assert.equal(status.attributes['aria-live'], 'polite');
});
test('gráfica Canvas accesible con escalas x ascendentes e y invertidas correctamente', () => {
  const mock = dom(), graphics = mountGraphics(mock.document);
  assert.equal(graphics.handleOSC(payload('plot', 'x,y\n0,0\n10,100')), true);
  const canvas = mock.elements.get('graphics-output').children[0];
  assert.equal(canvas.tag, 'canvas'); assert.equal(canvas.width, 800); assert.equal(canvas.height, 440);
  assert.equal(canvas.attributes.role, 'img'); assert.match(canvas.attributes['aria-label'], /2 puntos.*Eje x: 0 a 10.*Eje y: 0 a 100/);
  assert.match(mock.elements.get('graphics-status').textContent, /2 puntos.*800 × 440/);
  const dots = canvas.calls.filter(([key]) => key === 'arc');
  assert.deepEqual(dots.map(call => call.slice(1, 3)), [[110, 375], [765, 25]]);
  assert.equal(mock.elements.get('graphics-export').disabled, false);
  mock.elements.get('graphics-clear').click();
  assert.equal(mock.elements.get('graphics-output').children.length, 0); assert.equal(mock.elements.get('graphics-export').disabled, true);
});
test('gráficas constantes, subnormales y extremos finitos no producen NaN/Infinity', () => {
  for (const csv of ['0,0\n0,0', '2,3\n2,3', '-1e308,1e308\n1e308,-1e308', '1.7976931348623157e308,1.7976931348623157e308\n1.7976931348623157e308,1.7976931348623157e308', '-1.7976931348623157e308,-1.7976931348623157e308\n-1.7976931348623157e308,-1.7976931348623157e308', '5e-324,5e-324\n1e-323,1e-323']) {
    const mock = dom(), graphics = mountGraphics(mock.document); graphics.handleOSC(payload('plot', csv));
    const canvas = mock.elements.get('graphics-output').children[0]; assert.ok(canvas, mock.elements.get('graphics-status').textContent);
    for (const call of canvas.calls) for (const value of call.slice(1)) if (typeof value === 'number') assert.equal(Number.isFinite(value), true, `${csv}: ${call}`);
    for (const call of canvas.calls.filter(([key]) => key === 'fillText')) assert.doesNotMatch(String(call[1]), /NaN|Infinity/);
    for (const call of canvas.calls.filter(([key]) => key === 'arc')) assert.ok(call[1] >= 110 && call[1] <= 765 && call[2] >= 25 && call[2] <= 375);
  }
});
test('la imagen sólo aparece como canvas después de decodificar y comprobar dimensiones', async () => {
  const wait = deferred(), bitmap = { width: 2, height: 1, close() { this.closed = true; } };
  const mock = dom({ bitmap: () => wait.promise }), graphics = mountGraphics(mock.document);
  graphics.handleOSC(payload('image', png()));
  assert.equal(mock.elements.get('graphics-output').children.length, 0); assert.equal(mock.elements.get('graphics-export').disabled, true);
  wait.resolve(bitmap); await settle();
  const canvas = mock.elements.get('graphics-output').children[0];
  assert.equal(canvas.width, 2); assert.equal(canvas.height, 1); assert.match(canvas.attributes['aria-label'], /PNG, 2 × 1/);
  assert.equal(canvas.calls.filter(([key]) => key === 'drawImage').length, 1); assert.equal(bitmap.closed, true);
});
test('el decoder raster fallido, demasiado grande o con dimensiones discrepantes nunca se monta', async () => {
  for (const bitmap of [() => Promise.reject(new Error('bitmap dañado')), async () => ({ width: 2049, height: 1 }), async () => ({ width: 3, height: 1 })]) {
    const mock = dom({ bitmap }), graphics = mountGraphics(mock.document);
    graphics.handleOSC(payload('image', png())); await settle();
    assert.equal(mock.elements.get('graphics-output').children.length, 0); assert.match(mock.elements.get('graphics-status').textContent, /Error:/);
  }
});
test('cabecera sobredimensionada no llega al decodificador del navegador', async () => {
  let calls = 0;
  const mock = dom({ bitmap: () => { calls++; return Promise.resolve({ width: 2, height: 1 }); } }), graphics = mountGraphics(mock.document);
  graphics.handleOSC(payload('image', png(2049, 1))); await settle(); assert.equal(calls, 0);
});
test('clear y una gráfica nueva invalidan imágenes asíncronas y cierran bitmaps antiguos', async () => {
  for (const replace of [false, true]) {
    const wait = deferred(), bitmap = { width: 2, height: 1, close() { this.closed = true; } };
    const mock = dom({ bitmap: () => wait.promise }), graphics = mountGraphics(mock.document);
    graphics.handleOSC(payload('image', png()));
    if (replace) graphics.handleOSC(payload('plot', '0,1\n1,2')); else graphics.clear();
    const before = mock.elements.get('graphics-status').textContent;
    wait.resolve(bitmap); await settle();
    assert.equal(mock.elements.get('graphics-status').textContent, before); assert.equal(bitmap.closed, true);
    assert.equal(mock.elements.get('graphics-output').children.length, replace ? 1 : 0);
  }
});
test('fallback Image revoca objectURL al cargar, fallar o cancelar y no monta img', async () => {
  for (const action of ['load', 'error', 'clear']) {
    const mock = dom({ fallback: true }), graphics = mountGraphics(mock.document);
    graphics.handleOSC(payload('image', png()));
    const image = mock.images[0]; assert.equal(mock.created.length, 1);
    if (action === 'load') { image.naturalWidth = 2; image.naturalHeight = 1; image.onload(); }
    else if (action === 'error') image.onerror(); else graphics.clear();
    await settle(); assert.deepEqual(mock.revoked, ['blob:test-0']);
    const children = mock.elements.get('graphics-output').children;
    assert.equal(children.length, action === 'load' ? 1 : 0);
    if (children.length) assert.equal(children[0].tag, 'canvas');
  }
});
test('export PNG es sólo por click, revoca URL y exportaciones viejas no sobreviven clear', () => {
  const mock = dom(), graphics = mountGraphics(mock.document);
  graphics.handleOSC(payload('plot', '0,0\n1,1'));
  const canvas = mock.elements.get('graphics-output').children[0]; assert.equal(mock.created.length, 0);
  mock.elements.get('graphics-export').click(); assert.equal(canvas.exportMime, 'image/png');
  canvas.exportCallback(new Blob(['png'], { type: 'image/png' }));
  assert.equal(mock.created.length, 1); assert.deepEqual(mock.revoked, ['blob:test-0']);
  assert.equal(mock.anchors[0].clicked, true); assert.equal(mock.anchors[0].removed, true); assert.equal(mock.anchors[0].download, 'computo-grafico.png');
  mock.elements.get('graphics-export').click(); graphics.clear(); canvas.exportCallback(new Blob(['old']));
  assert.equal(mock.created.length, 1);
});

const helperSources = Object.fromEntries([...GRAPHICS_INSTALL_COMMAND.matchAll(/printf '%s' '([A-Za-z0-9+/=]+)' \| base64 -d > \/usr\/bin\/(verimagen|grafica)/g)].map(match => [match[2], Buffer.from(match[1], 'base64').toString('utf8')]));
function withFiles(callback) {
  const directory = mkdtempSync(join(tmpdir(), 'computo-graphics-'));
  try { callback(directory); } finally { rmSync(directory, { recursive: true, force: true }); }
}
function runHelper(name, args, options = {}) { return spawnSync('sh', ['-c', helperSources[name], name, ...args], { ...options, maxBuffer: 1024 * 1024 }); }

test('instalación de una sola línea contiene dos scripts shell, chmod y errores claros', () => {
  assert.equal(GRAPHICS_INSTALL_COMMAND.includes('\n'), false); assert.equal(GRAPHICS_INSTALL_COMMAND.includes('\r'), false);
  assert.ok(Buffer.byteLength(GRAPHICS_INSTALL_COMMAND) < 3500, 'deja margen para export/stty en la línea de arranque');
  assert.deepEqual(Object.keys(helperSources), ['verimagen', 'grafica']);
  assert.match(GRAPHICS_INSTALL_COMMAND, /chmod 755 \/usr\/bin\/verimagen \/usr\/bin\/grafica/);
  assert.match(GRAPHICS_INSTALL_COMMAND, /Error:.*>&2; false;/);
  const syntax = spawnSync('sh', ['-n', '-c', GRAPHICS_INSTALL_COMMAND]); assert.equal(syntax.status, 0, syntax.stderr.toString());
  for (const [name, source] of Object.entries(helperSources)) {
    assert.ok(source.startsWith('#!/bin/sh\n')); assert.doesNotMatch(source, /\becho\b|\bcurl\b|\bwget\b/);
    assert.match(source, /wc -c/); assert.match(source, /131072/); assert.match(source, /tr -d '\\n'/);
    assert.match(source, /printf '\\033\]1777;computo;/); assert.match(source, /printf '\\007'/);
    assert.equal(spawnSync('sh', ['-n', '-c', source]).status, 0);
    const help = runHelper(name, ['--help']); assert.equal(help.status, 0); assert.match(help.stdout.toString(), new RegExp(`Uso: ${name} ARCHIVO`)); assert.equal(help.stderr.length, 0);
    const missing = runHelper(name, []); assert.equal(missing.status, 2); assert.equal(missing.stdout.length, 0); assert.match(missing.stderr.toString(), /Uso:/);
  }
});
test('helpers emiten OSC 1777 binario exacto, base64 sin LF, nombres con espacios y sin red', () => {
  withFiles(directory => {
    for (const [name, kind, bytes] of [['verimagen', 'image', png()], ['grafica', 'plot', Buffer.from('x,y\n0,1\n1,2\n')]]) {
      const filename = join(directory, 'archivo con espacios;$.dat'); writeFileSync(filename, bytes);
      const result = runHelper(name, [filename]); assert.equal(result.status, 0, result.stderr.toString());
      assert.deepEqual(result.stdout, Buffer.from(`\x1b]1777;${payload(kind, bytes)}\x07`)); assert.equal(result.stderr.length, 0);
      assert.equal(result.stdout.includes(10), false); assert.equal(decodeGraphicPayload(result.stdout.toString().slice('\x1b]1777;'.length, -1)).type, kind);
    }
  });
});
test('helpers rechazan archivos ausentes, directorios, vacíos, >128 KiB y fallo de base64 antes de OSC', () => {
  withFiles(directory => {
    const empty = join(directory, 'empty'), large = join(directory, 'large'), good = join(directory, 'good');
    writeFileSync(empty, ''); writeFileSync(large, Buffer.alloc(131073)); writeFileSync(good, '0,1\n1,2');
    for (const name of Object.keys(helperSources)) {
      for (const filename of [join(directory, 'missing'), directory, empty, large]) {
        const result = runHelper(name, [filename]); assert.notEqual(result.status, 0); assert.equal(result.stdout.length, 0); assert.ok(result.stderr.length > 0);
      }
    }
    const bin = join(directory, 'bin'); mkdirSync(bin); writeFileSync(join(bin, 'base64'), '#!/bin/sh\nprintf partial\nexit 1\n'); chmodSync(join(bin, 'base64'), 0o755);
    const failure = runHelper('verimagen', [good], { env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    assert.notEqual(failure.status, 0); assert.equal(failure.stdout.length, 0); assert.match(failure.stderr.toString(), /fallo de base64/);
  });
});
test('helpers aceptan exactamente 128 KiB y vuelven a comprobar tamaño tras base64', () => {
  withFiles(directory => {
    const filename = join(directory, 'exact'); writeFileSync(filename, Buffer.alloc(131072));
    const exact = runHelper('verimagen', [filename]); assert.equal(exact.status, 0, exact.stderr.toString());
    assert.equal(Buffer.from(exact.stdout.toString().slice('\x1b]1777;computo;image;'.length, -1), 'base64').length, 131072);
    const bin = join(directory, 'bin'); mkdirSync(bin);
    // Simulates the file growing between wc and base64 without any OSC leakage.
    writeFileSync(join(bin, 'base64'), '#!/bin/sh\nhead -c 131073 /dev/zero | /usr/bin/base64\n'); chmodSync(join(bin, 'base64'), 0o755);
    const grown = runHelper('verimagen', [filename], { env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    assert.notEqual(grown.status, 0); assert.equal(grown.stdout.length, 0); assert.match(grown.stderr.toString(), /cambio|128 KiB/);
  });
});
test('demo offline es PNG real multicolor 8×8 y sólo invoca el helper local', () => {
  assert.doesNotMatch(GRAPHICS_IMAGE_DEMO_COMMAND, /https?:|\becho\b|\bcurl\b|\bwget\b/);
  assert.equal(GRAPHICS_IMAGE_DEMO_COMMAND.includes('\n'), false);
  assert.match(GRAPHICS_IMAGE_DEMO_COMMAND, /base64 -d > \/tmp\/imagen.png && verimagen \/tmp\/imagen.png$/);
  const encoded = GRAPHICS_IMAGE_DEMO_COMMAND.match(/printf '%s' '([A-Za-z0-9+/=]+)'/)[1];
  const decoded = decodeGraphicPayload(`computo;image;${encoded}`);
  assert.equal(decoded.mime, 'image/png'); assert.equal(decoded.width, 8); assert.equal(decoded.height, 8);
});
