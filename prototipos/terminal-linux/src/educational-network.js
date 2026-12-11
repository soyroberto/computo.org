// SPDX-License-Identifier: GPL-2.0-or-later
export const WEB_LIMITS = Object.freeze({ requests: 60, concurrent: 2, bytes: 1024 * 1024 });

async function readBounded(response, maxBytes) {
  if (!response.body) return null;
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('La descarga supera el límite educativo de 1 MiB.');
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.byteLength; }
  return bytes;
}

export function makeEducationalFetch(proxy, fetcher = fetch, limits = WEB_LIMITS) {
  const endpoint = new URL(proxy);
  let count = 0;
  let active = 0;
  return async (url, options = {}) => {
    let request;
    try { request = new URL(url); } catch { return new Response('Solicitud web no válida.', { status: 400 }); }
    if (request.origin !== endpoint.origin || request.pathname !== endpoint.pathname) {
      return new Response('Sólo está disponible la pasarela educativa del laboratorio.', { status: 403 });
    }
    if ((options.method || 'GET').toUpperCase() !== 'GET') {
      return new Response('El acceso educativo permite sólo lecturas GET.', { status: 405 });
    }
    if (count >= limits.requests) return new Response('Se agotaron las 60 solicitudes de esta sesión. Reinicia Linux para empezar otra.', { status: 429 });
    if (active >= limits.concurrent) return new Response('Ya hay dos descargas en curso. Espera a que terminen e inténtalo de nuevo.', { status: 429 });
    count++; active++;
    try {
      const response = await fetcher(request, {
        method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'error',
        signal: AbortSignal.timeout(20_000), headers: { 'X-Computo-Linux': 'educational' },
      });
      // Hold the concurrency slot through EOF, not just through HTTP headers.
      const bytes = await readBounded(response, limits.bytes ?? WEB_LIMITS.bytes);
      return new Response(bytes, { status: response.status, statusText: response.statusText, headers: response.headers });
    } finally { active--; }
  };
}
