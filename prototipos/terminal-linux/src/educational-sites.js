// SPDX-License-Identifier: GPL-2.0-or-later
export function parseEducationalSites(payload) {
  if (!payload || !Array.isArray(payload.hosts) || payload.hosts.length > 50) throw new Error('Lista de sitios no válida');
  return [...new Set(payload.hosts.map(host => {
    if (typeof host !== 'string' || host.length > 253 || host !== host.toLowerCase() || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) throw new Error('Nombre educativo no válido');
    return host;
  }))];
}

export async function mountEducationalSites(document, fetcher = fetch) {
  const container = document.getElementById('educational-hosts');
  if (!container) return;
  try {
    const response = await fetcher(new URL('../api/sites', import.meta.url), { cache: 'no-store', credentials: 'omit' });
    if (!response.ok) throw new Error('No se pudo leer la configuración');
    const hosts = parseEducationalSites(await response.json());
    const nodes = [];
    for (const [index, host] of hosts.entries()) {
      if (index) nodes.push(', ');
      const link = document.createElement('a');
      link.href = `https://${host}/`;
      link.textContent = host;
      link.rel = 'noopener noreferrer';
      nodes.push(link);
    }
    container.replaceChildren(...(nodes.length ? nodes : ['ningún destino habilitado']));
    container.dataset.source = 'server';
  } catch {
    // The published HTML keeps a readable fallback; it never grants permission.
    container.dataset.source = 'fallback';
  }
}
