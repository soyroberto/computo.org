import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPreviewServer } from '../preview-server.mjs';

async function withServer(run) {
  const server = createPreviewServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try { await run(origin); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test('Preview conserva los bytes de la portada del portal', async () => {
  await withServer(async (origin) => {
    const response = await fetch(origin + '/');
    assert.equal(response.status, 200);
    assert.equal(await response.text(), await readFile(new URL('../../sitio/index.html', import.meta.url), 'utf8'));
  });
});

test('El prototipo entrega HTML y recursos JavaScript/CSS reales', async () => {
  await withServer(async (origin) => {
    const html = await fetch(origin + '/prototipos/laberinto/');
    assert.equal(html.status, 200);
    const body = await html.text();
    assert.match(body, /Jugar individual/);
    assert.match(body, /create-room-button/);
    assert.match(body, /character-choices/);
    assert.match(body, /lang="es"/);
    const js = await fetch(origin + '/prototipos/laberinto/assets/game.js');
    assert.equal(js.status, 200);
    assert.match(js.headers.get('content-type'), /javascript/);
    assert.ok((await js.text()).length > 1000);
    const css = await fetch(origin + '/prototipos/laberinto/assets/style.css');
    assert.equal(css.status, 200);
    assert.match(css.headers.get('content-type'), /text\/css/);
  });
});

test('El manifiesto de Preview añade una ruta sin reescribir el original', async () => {
  await withServer(async (origin) => {
    const originalText = await readFile(new URL('../../sitio/manus-routes.json', import.meta.url), 'utf8');
    const original = JSON.parse(originalText);
    const response = await fetch(origin + '/manus-routes.json');
    const result = await response.json();
    assert.equal(response.status, 200);
    assert.equal(result.routes.length, original.routes.length + 1);
    assert.ok(result.routes.some((route) => route.path === '/prototipos/laberinto/'));
    assert.equal(await readFile(new URL('../../sitio/manus-routes.json', import.meta.url), 'utf8'), originalText);
  });
});

test('Preview no expone fuentes o credenciales ni captura APIs ajenas al juego', async () => {
  await withServer(async (origin) => {
    for (const path of ['/prototipos/laberinto/src/main.ts', '/prototipos/laberinto/.env', '/juego-laberinto/package.json', '/api/rooms', '/ws']) {
      assert.equal((await fetch(origin + path)).status, 404, path);
    }
    const result = await fetch(origin + '/prototipos/laberinto/', { method: 'POST' });
    assert.equal(result.status, 405);
  });
});

test('La ruta corta redirige a la URL con barra y HEAD no devuelve el cuerpo', async () => {
  await withServer(async (origin) => {
    const redirect = await fetch(origin + '/prototipos/laberinto', { redirect: 'manual' });
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get('location'), '/prototipos/laberinto/');
    const head = await fetch(origin + '/prototipos/laberinto/', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  });
});
