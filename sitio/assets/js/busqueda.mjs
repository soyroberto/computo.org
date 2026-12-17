/* Búsqueda local opcional de computo.org. Autor: Roberto. */
export const PAGE_SIZE = 5;
export const MAX_QUERY_LENGTH = 160;

export function normalizeQuery(value) {
  return String(value ?? '').normalize('NFKC').replace(/\s+/gu, ' ').trim().slice(0, MAX_QUERY_LENGTH);
}

export function exactTerms(query) {
  const normalized = normalizeQuery(query).replace(/[“”«»]/gu, '"');
  const parts = normalized.match(/"[^"]*"|[^\s"]+/gu) || [];
  const unique = new Map();
  for (const part of parts) {
    const term = part.replace(/^"|"$/gu, '').trim();
    if (term) unique.set(term.toLocaleLowerCase('es'), `"${term}"`);
  }
  return [...unique.values()];
}

const fragmentQueues = new WeakMap();

function exactFragment(engine, result) {
  let queues = fragmentQueues.get(engine);
  if (!queues) fragmentQueues.set(engine, queues = new Map());
  // Pagefind reutiliza y muta el mismo fragmento para cada consulta. Serializar
  // por documento y copiar antes del siguiente acceso evita mezclar resaltados.
  const pending = (queues.get(result.id) || Promise.resolve()).catch(() => {}).then(async () => {
    const data = await result.data();
    return { ...data, sub_results: data.sub_results?.map(part => ({ ...part })) || [] };
  });
  queues.set(result.id, pending);
  return pending.finally(() => {
    if (queues.get(result.id) === pending) queues.delete(result.id);
  });
}

/* El modo normal de Pagefind recorta palabras desconocidas (video → vida).
   Consultar cada término en modo exacto evita esa sustitución. La intersección
   conserva búsquedas de varias palabras, sin convertirlas en una sola frase. */
export async function searchExactTerms(engine, query) {
  const terms = exactTerms(query);
  if (!terms.length) return { results: [] };
  const groups = await Promise.all(terms.map(term => engine.search(term)));
  if (groups.some(group => !group.results.length)) return { results: [] };
  const maps = groups.map(group => new Map(group.results.map(result => [result.id, result])));
  const matches = groups[0].results.filter(result => maps.every(map => map.has(result.id)));
  if (!matches.length) return { results: [] };
  // Pagefind conserva la relevancia habitual, pero nunca decide qué documentos
  // pasan el filtro exacto ni de dónde se obtienen los fragmentos.
  const ranked = terms.length === 1 && normalizeQuery(query) === terms[0]
    ? groups[0] : await engine.search(query);
  const order = new Map(ranked.results.map((result, index) => [result.id, index]));
  matches.sort((a, b) => (order.get(a.id) ?? order.size) - (order.get(b.id) ?? order.size));
  return {
    results: matches.map(result => ({
      ...result,
      data: async () => {
        const fragments = await Promise.all(maps.map(map => exactFragment(engine, map.get(result.id))));
        const sections = new Map();
        for (const data of fragments) {
          const parts = data.sub_results?.length ? data.sub_results : [data];
          for (const part of parts) {
            if (!sections.has(part.url)) sections.set(part.url, part);
          }
        }
        return { ...fragments[0], sub_results: [...sections.values()] };
      }
    }))
  };
}

export function chapterUrl(value, base) {
  try {
    const url = new URL(value, base);
    const origin = new URL(base).origin;
    if (url.origin !== origin || !/^\/historia\/articulos\/[^/]+\.html$/u.test(url.pathname)) return null;
    return url.pathname + url.hash;
  } catch {
    return null;
  }
}

export function sectionMatches(data) {
  const parts = Array.isArray(data.sub_results) ? data.sub_results : [];
  const anchored = parts.filter(part => String(part.url).includes('#'));
  return (anchored.length ? anchored : parts.length ? parts : [data]).slice(0, 3);
}

/* Sólo se reconstruyen texto y <mark>; nunca se insertan títulos ni HTML arbitrario. */
export function excerptFragment(value) {
  const fragment = document.createDocumentFragment();
  const parsed = new DOMParser().parseFromString(String(value ?? ''), 'text/html');
  function copy(source, target) {
    for (const node of source.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) target.append(document.createTextNode(node.textContent));
      else if (node.nodeName === 'MARK') {
        const mark = document.createElement('mark');
        mark.textContent = node.textContent;
        target.append(mark);
      } else if (node.nodeType === Node.ELEMENT_NODE && !['SCRIPT', 'STYLE', 'IFRAME'].includes(node.nodeName)) {
        copy(node, target);
      }
    }
  }
  copy(parsed.body, fragment);
  return fragment;
}

export function startSearch() {
  const form = document.querySelector('#search-form');
  if (!form) return;
  const input = document.querySelector('#search-query');
  const clear = document.querySelector('#search-clear');
  const examples = document.querySelector('#search-examples');
  const status = document.querySelector('#search-status');
  const region = document.querySelector('#search-results');
  const list = document.querySelector('#search-list');
  const more = document.querySelector('#search-more');
  let generation = 0;
  let timer;
  let enginePromise;
  let assetsPromise;
  let importAttempt = 0;
  let results = [];
  let shown = 0;
  let activeQuery = '';
  let batchPending = false;
  examples.hidden = false;

  function announce() {
    const noun = results.length === 1 ? 'capítulo con coincidencias' : 'capítulos con coincidencias';
    status.textContent = `${results.length} ${noun} para «${activeQuery}». Mostrando ${shown}.`;
  }

  function ensureSearchAssets() {
    if (!assetsPromise) {
      assetsPromise = (async () => {
        const base = new URL('../../pagefind/', import.meta.url);
        const response = await fetch(new URL('computo-assets.json', base), { cache: 'no-store' });
        if (!response.ok) throw new Error('No se pudo cargar el catálogo del índice.');
        const assets = await response.json();
        if (assets.version !== 1 || !Array.isArray(assets.core) || !Array.isArray(assets.indexes) || !assets.indexes.length) {
          throw new Error('Catálogo del índice incompleto.');
        }
        await Promise.all([...assets.core, ...assets.indexes].map(async name => {
          if (typeof name !== 'string' || !/^(?:pagefind-entry\.json|pagefind\.es_[a-z0-9]+\.pf_meta|wasm\.es\.pagefind|index\/[a-zA-Z0-9_.-]+\.pf_index)$/u.test(name)) {
            throw new Error('Ruta de índice inesperada.');
          }
          const asset = await fetch(new URL(name, base), { cache: 'force-cache' });
          if (!asset.ok || !(await asset.arrayBuffer()).byteLength) throw new Error('No se pudo descargar un bloque del índice.');
        }));
      })().catch(error => {
        assetsPromise = undefined;
        throw error;
      });
    }
    return assetsPromise;
  }

  function loadEngine() {
    if (!enginePromise) {
      enginePromise = (async () => {
        await ensureSearchAssets();
        const url = new URL('../../pagefind/pagefind.js', import.meta.url);
        if (importAttempt++) url.searchParams.set('retry', String(importAttempt));
        const module = await import(url.href);
        const instance = module.createInstance();
        try {
          await instance.init();
          return instance;
        } catch (error) {
          await instance.destroy();
          throw error;
        }
      })().catch(error => {
        enginePromise = undefined;
        assetsPromise = undefined;
        throw error;
      });
    }
    return enginePromise;
  }

  function resetEngine() {
    const previous = enginePromise;
    enginePromise = undefined;
    assetsPromise = undefined;
    if (previous) previous.then(instance => instance.destroy()).catch(() => {});
  }

  function renderResult(data, index) {
    const href = chapterUrl(data.url, location.href);
    if (!href) throw new Error('El índice contiene una ruta fuera de los capítulos.');
    const item = document.createElement('li');
    item.className = 'search-result';
    const article = document.createElement('article');
    const label = document.createElement('p');
    label.className = 'card-meta';
    label.textContent = `LECTURA ${index + 1} · TEXTO COMPLETO`;
    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.href = href;
    link.textContent = data.meta?.title || 'Leer el capítulo';
    title.append(link);
    article.append(label, title);
    for (const part of sectionMatches(data)) {
      const section = document.createElement('div');
      section.className = 'search-section';
      const sectionHref = chapterUrl(part.url, location.href);
      if (sectionHref && sectionHref.includes('#')) {
        const sectionLink = document.createElement('a');
        sectionLink.href = sectionHref;
        sectionLink.textContent = part.title || 'Abrir la sección';
        section.append(sectionLink);
      }
      const excerpt = document.createElement('p');
      excerpt.append(excerptFragment(part.excerpt || data.excerpt));
      section.append(excerpt);
      article.append(section);
    }
    item.append(article);
    return item;
  }

  async function appendBatch(token, focusNew = false) {
    if (batchPending || token !== generation) return;
    batchPending = true;
    more.disabled = true;
    region.setAttribute('aria-busy', 'true');
    try {
      const batch = await Promise.all(results.slice(shown, shown + PAGE_SIZE).map(result => result.data()));
      if (token !== generation) return;
      const fragment = document.createDocumentFragment();
      batch.forEach((data, index) => fragment.append(renderResult(data, shown + index)));
      const firstLink = fragment.querySelector('h3 a');
      list.append(fragment);
      shown += batch.length;
      more.hidden = shown >= results.length;
      announce();
      if (focusNew && firstLink) firstLink.focus();
    } catch {
      if (token !== generation) return;
      resetEngine();
      status.textContent = 'No se pudieron cargar los resultados. Vuelve a pulsar Buscar para reintentar; también puedes recorrer los capítulos por temas.';
      more.hidden = true;
    } finally {
      if (token === generation) {
        batchPending = false;
        more.disabled = false;
        region.setAttribute('aria-busy', 'false');
      }
    }
  }

  async function run(query, token, updateUrl) {
    if (updateUrl) {
      const url = new URL(location.href);
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
    if (!query) {
      status.textContent = 'Escribe una palabra para empezar.';
      region.setAttribute('aria-busy', 'false');
      return;
    }
    status.textContent = `Buscando «${query}»…`;
    try {
      const engine = await loadEngine();
      if (token !== generation) return;
      const found = await searchExactTerms(engine, query);
      if (token !== generation) return;
      results = found.results;
      activeQuery = query;
      if (!results.length) {
        status.textContent = `No hay coincidencias para «${query}». Prueba menos palabras, otra forma de escribirlas o un nombre relacionado.`;
        region.setAttribute('aria-busy', 'false');
        return;
      }
      await appendBatch(token);
    } catch {
      if (token !== generation) return;
      resetEngine();
      status.textContent = 'No se pudo cargar el buscador. Comprueba tu conexión y vuelve a pulsar Buscar. Si abriste un archivo local, utiliza la versión web; puedes seguir leyendo por temas.';
      region.setAttribute('aria-busy', 'false');
    }
  }

  function schedule(delay = 220, updateUrl = true) {
    clearTimeout(timer);
    const token = ++generation; // Invalida también consultas que todavía cargan el índice.
    const query = normalizeQuery(input.value);
    results = [];
    shown = 0;
    batchPending = false;
    list.replaceChildren();
    more.hidden = true;
    more.disabled = false;
    clear.hidden = !input.value;
    region.setAttribute('aria-busy', query ? 'true' : 'false');
    status.textContent = query ? 'Preparando la búsqueda…' : 'Escribe una palabra para empezar.';
    timer = setTimeout(() => run(query, token, updateUrl), delay);
  }

  input.addEventListener('input', () => schedule());
  form.addEventListener('submit', event => {
    event.preventDefault();
    schedule(0);
  });
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
    schedule(0);
  });
  examples.addEventListener('click', event => {
    const button = event.target.closest('button[data-query]');
    if (!button) return;
    input.value = button.dataset.query;
    input.focus();
    schedule(0);
  });
  more.addEventListener('click', () => appendBatch(generation, true));
  window.addEventListener('popstate', () => {
    input.value = normalizeQuery(new URL(location.href).searchParams.get('q'));
    schedule(0, false);
  });
  input.value = normalizeQuery(new URL(location.href).searchParams.get('q'));
  schedule(0, false);
}

if (typeof document !== 'undefined') startSearch();
