// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEducationalFetch } from '../src/educational-network.js';
const proxy = 'https://lab.computo.org/linux/api/web?url=';
const url = proxy + encodeURIComponent('http://www.gnu.org/');

test('el transporte sólo llama a la pasarela y omite credenciales y encabezados del invitado', async () => {
  let seen;
  const transport = makeEducationalFetch(proxy, async (target, options) => { seen = { target, options }; return new Response('documento real'); });
  const response = await transport(url, { method: 'GET', headers: { Authorization: 'never', Cookie: 'never' } });
  assert.equal(await response.text(), 'documento real');
  assert.equal(seen.target.href, url);
  assert.equal(seen.options.credentials, 'omit');
  assert.deepEqual(seen.options.headers, { 'X-Computo-Linux': 'educational' });
  assert.equal(seen.options.redirect, 'error');
});

test('rechaza destinos fuera de la pasarela, URL inválida y operaciones de escritura', async () => {
  const transport = makeEducationalFetch(proxy, () => { throw new Error('No debe haber llamada externa'); });
  assert.equal((await transport('https://example.com/')).status, 403);
  assert.equal((await transport('not a url')).status, 400);
  assert.equal((await transport(url, { method: 'POST' })).status, 405);
});

test('la cuota de solicitudes es por máquina nueva, no almacenamiento persistente', async () => {
  const fixture = async () => new Response('ok');
  const transport = makeEducationalFetch(proxy, fixture, { requests: 1, concurrent: 2 });
  assert.equal((await transport(url)).status, 200);
  assert.equal((await transport(url)).status, 429);
  assert.equal((await makeEducationalFetch(proxy, fixture, { requests: 1, concurrent: 2 })(url)).status, 200);
});

test('limita la concurrencia y libera el turno aunque falle la red externa', async () => {
  let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  const transport = makeEducationalFetch(proxy, () => pending, { requests: 5, concurrent: 1 });
  const first = transport(url);
  assert.equal((await transport(url)).status, 429);
  finish(new Response('ok')); await first;
  assert.equal((await transport(url)).status, 200);
  let attempts = 0;
  const flaky = makeEducationalFetch(proxy, async () => { if (++attempts === 1) throw new Error('offline'); return new Response('ok'); }, { requests: 5, concurrent: 1 });
  await assert.rejects(flaky(url), /offline/);
  assert.equal((await flaky(url)).status, 200);
});

test('mantiene el turno hasta terminar el cuerpo aunque los encabezados ya hayan llegado', async () => {
  let controller;
  let calls = 0;
  const transport = makeEducationalFetch(proxy, async () => ++calls === 1 ? new Response(new ReadableStream({ start(value) { controller = value; } })) : new Response('siguiente'), { requests: 10, concurrent: 1 });
  const first = transport(url);
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal((await transport(url)).status, 429);
  controller.enqueue(new TextEncoder().encode('completo')); controller.close();
  assert.equal(await (await first).text(), 'completo');
  assert.equal(await (await transport(url)).text(), 'siguiente');
});

test('limita también los bytes reales recibidos en el navegador', async () => {
  const transport = makeEducationalFetch(proxy, async () => new Response('12345'), { requests: 2, concurrent: 1, bytes: 4 });
  await assert.rejects(transport(url), /límite educativo/);
});
