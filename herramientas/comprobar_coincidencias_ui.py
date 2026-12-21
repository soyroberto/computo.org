"""Regresión real de coincidencias exactas y AND del buscador Pagefind.

Requiere el sitio y su índice ya generados y el servidor ya iniciado. No genera
el sitio, inicia servicios, instala dependencias ni sustituye Pagefind por mocks.

Uso desde la raíz del proyecto (también admite ejecutar este archivo directamente):
    python3 -B -m herramientas.comprobar_coincidencias_ui [http://localhost:3000]

Prueba Chromium real a 1280×900 y 390×844. El oráculo independiente se obtiene del
HTML servido: regiones data-pagefind-body sin data-pagefind-ignore ni navegación.
No depende del número actual de capítulos que contienen una palabra o Alan Turing.
Pagefind puede incluir puntuación en mark y conserva stemming aun con comillas
(memoria/memorias); eso no autoriza video/vida ni omitir términos de una consulta.
No guarda capturas ni modifica archivos. Devuelve 1 y diagnósticos si algo falla.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
TIMEOUT = 30_000
VIEWPORTS = ((1280, 900), (390, 844))
# El orden es deliberado: los términos inexistentes se prueban antes y después
# de búsquedas válidas para detectar resultados residuales o contaminación.
CASES = (
    ('video inexistente', 'videoxyzq', ('videoxyzq',), None),
    ('video juego inexistente', 'videojuegoxyzq', ('videojuegoxyzq',), None),
    ('video', 'video', ('video',), 'videojuegos'),
    ('videojuego', 'videojuego', ('videojuego',), 'videojuegos'),
    ('videojuegos', 'videojuegos', ('videojuegos',), 'videojuegos'),
    ('Atari', 'Atari', ('Atari',), 'videojuegos'),
    ('Pong', 'Pong', ('Pong',), 'videojuegos'),
    ('AND videojuegos Atari', 'videojuegos Atari', ('videojuegos', 'Atari'), 'videojuegos'),
    ('vida no es video', 'vida', ('vida',), None),
    ('videoxyzq después de vida', 'videoxyzq', ('videoxyzq',), None),
    ('memoria antes del vacío', 'memoria', ('memoria',), 'memoria'),
    ('memoria videoxyzq', 'memoria videoxyzq', ('memoria', 'videoxyzq'), None),
    ('video después de memoria', 'video', ('video',), 'videojuegos'),
    ('DRAM sigue válido', 'DRAM', ('DRAM',), 'memoria'),
    ('criptografia sin tilde', 'criptografia', ('criptografia',), 'criptografia'),
    ('AND memoria DRAM', 'memoria DRAM', ('memoria', 'DRAM'), 'memoria'),
    ('AND con orden inverso', 'DRAM memoria', ('DRAM', 'memoria'), 'memoria'),
    ('AND sin exigir adyacencia', 'DRAM refresco', ('DRAM', 'refresco'), 'memoria'),
    ('frase no es AND no adyacente', '"DRAM refresco"', ('DRAM refresco',), None),
    ('frase exacta', '"Alan Turing"', ('Alan Turing',), None),
    ('frase y palabra con AND', '"Alan Turing" inteligencia', ('Alan Turing', 'inteligencia'), 'ia'),
    ('AND no ignora término inexistente', 'memoria videoxyzq', ('memoria', 'videoxyzq'), None),
    ('C no puede ser solamente ASM', 'C', ('C',), 'c'),
)
EMPTY_QUERIES = {'videoxyzq', 'videojuegoxyzq', 'memoria videoxyzq', '"DRAM refresco"'}


def require(condition, message):
    # No usar assert: estas comprobaciones siguen activas con python -O.
    if not condition:
        raise AssertionError(message)


def fold(text):
    """Equivalencia de mayúsculas/tildes, no stemming ni coincidencia de prefijo."""
    decomposed = unicodedata.normalize('NFKD', text).casefold()
    return ' '.join(''.join(c for c in decomposed if not unicodedata.combining(c)).split())


def contains(text, term):
    return re.search(r'(?<!\w)' + re.escape(fold(term)) + r'(?!\w)', text) is not None


def load_corpus(page, paths):
    """Leer sólo el texto indexable de los capítulos realmente servidos."""
    records = page.evaluate(r"""async paths => Promise.all(paths.map(async path => {
        const response = await fetch(path, {cache: 'no-store'});
        if (!response.ok) throw new Error(`Capítulo ${path}: HTTP ${response.status}`);
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        doc.querySelectorAll('[data-pagefind-ignore], nav, [role="navigation"], script, style, template, noscript')
            .forEach(node => node.remove());
        const roots = [...doc.querySelectorAll('[data-pagefind-body]')];
        if (!roots.length) throw new Error(`Sin regiones indexables: ${path}`);
        // Separar bloques sin romper palabras partidas sólo por marcado inline.
        roots.forEach(root => root.querySelectorAll(
            'br,p,h1,h2,h3,h4,h5,h6,li,dt,dd,td,th,pre,div,figure,figcaption,section'
        ).forEach(node => node.append(doc.createTextNode(' '))));
        return [path, roots.map(root => root.textContent).join(' ')];
    }))""", list(paths.values()))
    return {path: fold(text) for path, text in records}


def snapshot(page):
    return page.locator('.search-result').evaluate_all("""items => items.map(item => ({
        href: item.querySelector('h3 a')?.href || '',
        title: item.querySelector('h3')?.textContent || '',
        sections: [...item.querySelectorAll('.search-section')].map(s => s.textContent),
        marks: [...item.querySelectorAll('.search-section mark')].map(m => m.textContent)
    }))""")


def search_ui(page, query, rapid=False):
    field = page.locator('#search-query')
    if rapid:
        # Cambiar antes de vencer el debounce real: un trabajo viejo no puede
        # reponer memoria después de que termine la consulta inexistente video.
        field.fill('memoria')
    field.fill(query)
    field.press('Enter')
    # aria-busy=false por sí solo podría pertenecer a una búsqueda anterior.
    # Exigir también un estado terminal que nombre la consulta actual.
    page.wait_for_function("""query => {
        const region = document.querySelector('#search-results');
        const text = document.querySelector('#search-status')?.textContent || '';
        return region?.getAttribute('aria-busy') === 'false' &&
            ((text.includes(`«${query}»`) && !text.startsWith('Buscando')) ||
             /No se pudo|No se pudieron/.test(text));
    }""", arg=query, timeout=TIMEOUT)
    status = page.locator('#search-status').inner_text()
    require(not re.search(r'No se pudo|No se pudieron', status),
            f'Error real del buscador, no un vacío válido: {status}')
    # Comparar conjuntos completos, no sólo la primera página de cinco tarjetas.
    for _ in range(100):
        more = page.locator('#search-more')
        if not more.is_visible():
            break
        previous = page.locator('.search-result').count()
        more.click()
        page.wait_for_function("""previous => {
            const idle = document.querySelector('#search-results')?.getAttribute('aria-busy') === 'false';
            const count = document.querySelectorAll('.search-result').length;
            const error = /No se pudo|No se pudieron/.test(
                document.querySelector('#search-status')?.textContent || '');
            return idle && (count > previous || error);
        }""", arg=previous, timeout=TIMEOUT)
        status = page.locator('#search-status').inner_text()
        require(not re.search(r'No se pudo|No se pudieron', status), status)
        require(page.locator('.search-result').count() > previous,
                'Mostrar más no añadió capítulos.')
    else:
        raise AssertionError('La paginación no termina tras 100 lotes.')
    return snapshot(page)


def validate(page, query, terms, known_key, cards, corpus, paths, base):
    expected = {path for path, text in corpus.items()
                if all(contains(text, term) for term in terms)}
    if query in EMPTY_QUERIES:
        require(not expected,
                f'Cambió la premisa del corpus: {query!r} aparece en {sorted(expected)}')
        require(not cards, f'{query!r} produjo falsos positivos: {cards}')
        require(page.locator('#search-list').inner_text().strip() == '',
                'La lista conserva contenido residual aunque no haya tarjetas.')
        require(page.locator('#search-list mark').count() == 0,
                'Quedaron resaltados de una consulta anterior.')
        require('No hay coincidencias' in page.locator('#search-status').inner_text(),
                'El vacío debe anunciarse como ausencia de coincidencias, no como error.')
        require(not page.locator('#search-more').is_visible(),
                'Mostrar más sigue visible para una consulta vacía.')
    else:
        require(bool(expected), f'El corpus servido no contiene la consulta válida {query!r}.')
        require(bool(cards), f'{query!r} debe encontrar al menos un capítulo.')
        require('capítulo' in page.locator('#search-status').inner_text(),
                'Falta el anuncio de capítulos encontrados.')
    actual = set()
    allowed_marks = {fold(term) for term in terms}
    allowed_marks.update(fold(word) for term in terms for word in term.split())
    # Las comillas de Pagefind desactivan el recorte de términos desconocidos,
    # pero no el stemming español: el propio engine real resalta memorias.
    if 'memoria' in allowed_marks:
        allowed_marks.add('memorias')
    if 'videojuego' in allowed_marks:
        allowed_marks.add('videojuegos')
    if 'videojuegos' in allowed_marks:
        allowed_marks.add('videojuego')
    # El motor real resalta muPong al consultar Pong (nombre con camelCase).
    # Admitir sólo este nombre conocido, no prefijos o sufijos arbitrarios.
    # El oráculo del corpus sigue exigiendo también la palabra Pong completa.
    if 'pong' in allowed_marks:
        allowed_marks.add('mupong')
    for card in cards:
        target = urlsplit(card['href'])
        require((target.scheme, target.netloc) == (urlsplit(base).scheme, urlsplit(base).netloc),
                f'Resultado fuera del origen local: {card["href"]}')
        path = target.path
        require(path in corpus, f'Resultado ajeno a los capítulos indexables: {path}')
        require(path not in actual, f'Capítulo duplicado: {path}')
        actual.add(path)
        require(all(contains(corpus[path], term) for term in terms),
                f'{query!r} ignora un término o frase en {path}: se requieren {terms!r}')
        require(bool(card['sections']), f'Sin fragmentos .search-section en {path}')
        require(bool(card['marks']), f'Sin <mark> en los fragmentos de {path}')
        for mark in card['marks']:
            # Pagefind incluye a veces el delimitador: <mark>vida.</mark>.
            # Quitar sólo puntuación exterior conserva la distinción vida/video.
            marked_term = re.sub(r'^\W+|\W+$', '', fold(mark))
            # El tokenizador también puede resaltar una URL entera al buscar
            # una palabra de su hostname. Exigir URL absoluta y límites exactos:
            # pong sí aparece en https://pong.computo.org/, vida no es video.
            marked_url = urlsplit(mark.strip())
            exact_url = (marked_url.scheme in {'http', 'https'} and bool(marked_url.netloc)
                         and any(contains(fold(mark), term) for term in allowed_marks))
            require(marked_term in allowed_marks or exact_url,
                    f'{query!r}: resaltado no exacto {mark!r} en {path}; '
                    f'se admiten {sorted(allowed_marks)!r}')
        for phrase in (term for term in terms if ' ' in term):
            require(any(contains(fold(section), phrase) for section in card['sections']),
                    f'La frase {phrase!r} no se conserva en los fragmentos de {path}.')
    # El contrato de C es encontrar texto C real y su capítulo, no reconstruir
    # el tokenizador de Pagefind para identificadores como c[i] en código.
    if query != 'C':
        require(actual == expected,
                f'{query!r}: capítulos que faltan={sorted(expected - actual)}; '
                f'capítulos sobrantes={sorted(actual - expected)}')
    if known_key:
        require(paths[known_key] in actual,
                f'{query!r} perdió su capítulo conocido {paths[known_key]}')
    require(page.locator('#search-results').get_attribute('aria-busy') == 'false',
            'La interfaz permanece ocupada al terminar.')
    require(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
            f'Desbordamiento horizontal con {query!r}.')
    return actual


def inspect_export(page):
    """Instancias reales, con y sin worker: no fabricar respuestas ni motores."""
    return page.evaluate(r"""async () => {
        const {searchExactTerms} = await import('/assets/js/busqueda.mjs?test=coincidencias-ui');
        const pagefind = await import('/pagefind/pagefind.js');
        if (typeof searchExactTerms !== 'function') throw new Error('Falta export searchExactTerms');
        const check = (ok, message) => { if (!ok) throw new Error(message); };
        const marks = html => [...new DOMParser().parseFromString(html || '', 'text/html')
            .querySelectorAll('mark')].map(node => node.textContent.normalize('NFKD')
                .replace(/\p{M}/gu, '').toLowerCase().replace(/^\W+|\W+$/g, ''));
        const fingerprint = data => JSON.stringify({excerpt: data.excerpt,
            sections: data.sub_results?.map(part => part.excerpt)});
        const summaries = [];
        for (const noWorker of [false, true]) {
            const engine = pagefind.createInstance({noWorker});
            try {
                await engine.init();
                const mode = noWorker ? 'noWorker:true' : 'worker por defecto';
                for (let repeat = 0; repeat < 6; repeat++) {
                    const [first, second] = await Promise.all([
                        searchExactTerms(engine, 'DRAM'), searchExactTerms(engine, 'refresco')
                    ]);
                    const other = new Map(second.results.map(result => [result.id, result]));
                    const common = first.results.find(result => other.has(result.id));
                    check(common, `${mode}: DRAM y refresco no comparten ningún ID real`);
                    const left = common, right = other.get(common.id);
                    // Alternar el orden para no probar sólo al primer/último consumidor.
                    const pair = repeat % 2 ? [right, left] : [left, right];
                    const data = await Promise.all(pair.map(result => result.data()));
                    const [dram, refresh] = repeat % 2 ? [data[1], data[0]] : data;
                    const dm = marks(dram.excerpt), rm = marks(refresh.excerpt);
                    check(dm.length && dm.every(mark => mark === 'dram'),
                        `${mode}, repetición ${repeat}: excerpt DRAM contaminado: ${dram.excerpt}`);
                    check(rm.length && rm.every(mark => /^refresc\p{L}*$/u.test(mark)),
                        `${mode}, repetición ${repeat}: excerpt refresco contaminado: ${refresh.excerpt}`);
                    const dSections = (dram.sub_results || []).flatMap(part => marks(part.excerpt));
                    const rSections = (refresh.sub_results || []).flatMap(part => marks(part.excerpt));
                    check(dSections.every(mark => mark === 'dram') &&
                          rSections.every(mark => /^refresc\p{L}*$/u.test(mark)),
                        `${mode}, repetición ${repeat}: sub_results mezclados en ${common.id}`);
                    const before = [fingerprint(dram), fingerprint(refresh)];
                    await Promise.all([right.data(), left.data()]);
                    check(before[0] === fingerprint(dram) && before[1] === fingerprint(refresh),
                        `${mode}, repetición ${repeat}: una lectura posterior mutó datos entregados`);
                }
                // Observación de stopwords: asesoría, sin fijar una política nueva al sitio.
                const counts = {};
                for (const query of ['de', 'memoria', 'memoria de', 'de memoria', 'video', 'videoxyzq']) {
                    counts[query] = (await searchExactTerms(engine, query)).results.length;
                }
                check(counts.video > 0, `${mode}: el export directo no encontró video en el corpus`);
                check(counts.videoxyzq === 0, `${mode}: el export directo aceptó videoxyzq`);
                check(counts['memoria de'] === counts['de memoria'],
                    `${mode}: el orden de memoria/de cambió el conjunto AND`);
                summaries.push({modo: mode, repeticiones: 6, consultas: counts});
            } finally {
                await engine.destroy();
            }
        }
        return summaries;
    }""")


def diagnostics(page):
    try:
        return json.dumps({
            'url': page.url,
            'consulta': page.locator('#search-query').input_value(),
            'estado': page.locator('#search-status').inner_text(),
            'busy': page.locator('#search-results').get_attribute('aria-busy'),
            'resultados': snapshot(page),
        }, ensure_ascii=False)
    except Exception as error:
        return f'No se pudo inspeccionar el DOM tras el fallo: {error}'


def run(base='http://localhost:3000'):
    base = base.rstrip('/')
    parsed = urlsplit(base)
    require(parsed.scheme in {'http', 'https'} and bool(parsed.netloc)
            and parsed.path in {'', '/'} and not parsed.query and not parsed.fragment,
            'La base debe ser un origen HTTP(S), por ejemplo http://localhost:3000.')
    catalog = json.loads((ROOT / 'contenidos/catalogo.json').read_text(encoding='utf-8'))
    paths = {item['key']: '/historia/articulos/' + Path(item['file']).stem + '.html'
             for item in catalog}
    failures = []
    passed = 0
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
        try:
            for width, height in VIEWPORTS:
                size = f'{width}×{height}'
                context = browser.new_context(viewport={'width': width, 'height': height})
                page = context.new_page()
                page.set_default_timeout(TIMEOUT)
                errors = []
                page.on('pageerror', lambda error, bucket=errors: bucket.append(str(error)))
                try:
                    response = page.goto(base + '/buscar/', wait_until='networkidle')
                    require(response is not None and response.ok,
                            'No se pudo abrir /buscar/ por HTTP.')
                    page.locator('#search-query').wait_for(state='visible')
                    corpus = load_corpus(page, paths)
                    observed = {}
                    cases = list(CASES) + [
                            ('cambio rápido memoria → videoxyzq', 'videoxyzq', ('videoxyzq',), None)]
                    for index, (label, query, terms, known_key) in enumerate(cases):
                        try:
                            cards = search_ui(page, query, rapid=index == len(CASES))
                            actual = validate(page, query, terms, known_key, cards,
                                              corpus, paths, base)
                            if query == 'DRAM memoria':
                                require('memoria DRAM' in observed,
                                        'No fue posible validar previamente memoria DRAM.')
                                require(actual == observed['memoria DRAM'],
                                        'Cambiar el orden de los términos cambió los capítulos AND.')
                            if query == '"Alan Turing" inteligencia':
                                require('"Alan Turing"' in observed,
                                        'No fue posible validar previamente la frase sola.')
                                require(actual <= observed['"Alan Turing"'],
                                        'Añadir inteligencia amplió los resultados de la frase.')
                            observed[query] = actual
                            passed += 1
                            print(f'OK {size}: {label} ({len(cards)} capítulos)', flush=True)
                        except Exception as error:
                            message = f'{size}: {label}: {error}'
                            failures.append(message)
                            print(f'FALLO {message}\n  DOM: {diagnostics(page)}',
                                  file=sys.stderr, flush=True)
                    if width == VIEWPORTS[0][0]:
                        # Fuera de /buscar/: importar el módulo no vuelve a montar el UI.
                        probe = context.new_page()
                        try:
                            probe.goto(base + '/', wait_until='networkidle')
                            for summary in inspect_export(probe):
                                passed += 1
                                print('OK export real: ' + json.dumps(summary, ensure_ascii=False), flush=True)
                        except Exception as error:
                            message = f'Export real/concurrencia: {error}'
                            failures.append(message)
                            print(f'FALLO {message}', file=sys.stderr, flush=True)
                        finally:
                            probe.close()
                    if errors:
                        raise AssertionError(f'Errores JavaScript no controlados: {errors}')
                except Exception as error:
                    message = f'{size}: preparación o ejecución del navegador: {error}'
                    failures.append(message)
                    print(f'FALLO {message}\n  DOM: {diagnostics(page)}',
                          file=sys.stderr, flush=True)
                finally:
                    context.close()
        finally:
            browser.close()
    print(f'Coincidencias UI: {passed} casos correctos; {len(failures)} fallos.', flush=True)
    return 1 if failures else 0


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('base', nargs='?', default='http://localhost:3000',
                        help='Origen del sitio ya iniciado (por defecto: http://localhost:3000).')
    arguments = parser.parse_args()
    try:
        return run(arguments.base)
    except Exception as error:
        print(f'FALLO al iniciar la prueba: {error}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
