// SPDX-License-Identifier: GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import gateway, { educationalHosts, limits } from '../cloudflare/gateway.js';
import { parseEducationalSites, mountEducationalSites } from '../src/educational-sites.js';

test('GET sites expone la misma lista blanca y límites sin llamar a ASSETS', async () => {
  const response = await gateway.fetch(new Request('https://lab.computo.org/linux/api/sites'), { ASSETS: { fetch() { throw new Error('No assets'); } } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { hosts: [...educationalHosts], limits });
  assert.match(response.headers.get('Content-Type'), /^application\/json/);
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

test('metadatos no permiten POST y no crean rutas de API abiertas', async () => {
  const denied = await gateway.fetch(new Request('https://lab.computo.org/linux/api/sites', { method: 'POST' }));
  assert.equal(denied.status, 405);
  assert.equal(denied.headers.get('Allow'), 'GET');
  assert.equal((await gateway.fetch(new Request('https://lab.computo.org/linux/api/sites/other'))).status, 404);
});

test('la lista visible valida nombres y quita duplicados', () => {
  assert.deepEqual(parseEducationalSites({ hosts: ['docs.python.org', 'busybox.net', 'busybox.net'] }), ['docs.python.org', 'busybox.net']);
  for (const host of ['https://gnu.org', 'foo@gnu.org', 'a/b.org', '*.gnu.org', '<img>.org', 'localhost', '127.0.0.1', 'GNU.org', 'x..org']) {
    assert.throws(() => parseEducationalSites({ hosts: [host] }));
  }
  assert.throws(() => parseEducationalSites({ hosts: Array(51).fill('gnu.org') }));
});

test('la interfaz usa sólo enlaces HTTPS y conserva fallback si falla la API', async () => {
  let children;
  const container = { dataset: {}, replaceChildren(...nodes) { children = nodes; } };
  const document = { getElementById() { return container; }, createElement() { return {}; } };
  await mountEducationalSites(document, async url => {
    assert.match(String(url), /\/api\/sites$/);
    return new Response(JSON.stringify({ hosts: ['docs.python.org'] }));
  });
  assert.equal(children[0].href, 'https://docs.python.org/');
  assert.equal(children[0].textContent, 'docs.python.org');
  assert.equal(container.dataset.source, 'server');
  await mountEducationalSites(document, async () => new Response('down', { status: 503 }));
  assert.equal(container.dataset.source, 'fallback');
  assert.equal(children[0].href, 'https://docs.python.org/');
});
