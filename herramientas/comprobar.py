"""Pruebas de la entrega estática. No usa navegador ni servicios externos."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import hashlib
import json
import re
import unittest
import markdown
from bs4 import BeautifulSoup
from herramientas.componentes import ROOT, SITE, PAGES
from herramientas.generar import CHAPTERS, TOPICS
from herramientas.contenido import REF_RE, load_chapter
from .bibliografia import collect_sources, metadata_for
from herramientas.comprobar_c import check_examples
from herramientas.comprobar_sql import check_examples as check_sql_examples


def prose_citations(raw):
    """Los índices de arreglos y otros literales de código no son citas."""
    body = REF_RE.sub('', raw)
    body = re.sub(r'```.*?```', '', body, flags=re.DOTALL)
    body = re.sub(r'`[^`\n]*`', '', body)
    return re.findall(r'(?<!!)\[(\d+)\](?![(:])', body)


def normalize(value):
    value = re.sub(r'\[(\d+)\]', r'CITANUM\1', value)
    return re.sub(r'\s+', ' ', value).strip()


def matches_illustration(src, item):
    """Las rutas gestionadas se identifican completas, no por su basename."""
    if src.startswith('/manus-storage/'):
        return src == item['managed_url']
    return Path(src).name == item['local_filename']


class StaticSiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {p: BeautifulSoup(p.read_text(encoding='utf-8'), 'html.parser') for p in SITE.rglob('*.html')}
        cls.catalog = [info for info in CHAPTERS if (ROOT / 'contenidos' / info['file']).is_file()]

    def test_pages_and_manifest(self):
        self.assertEqual(len(self.pages), len(PAGES))
        manifest = json.loads((SITE / 'manus-routes.json').read_text())
        self.assertEqual(len(manifest['routes']), len(PAGES))
        self.assertEqual(len({item['path'] for item in manifest['routes']}), len(manifest['routes']))
        for item in manifest['routes']:
            path = item['path'].lstrip('/') or 'index.html'
            self.assertTrue((SITE / path).is_file(), path)

    def test_games_catalog_has_three_independent_exact_destinations(self):
        soup = self.pages[SITE / PAGES['juegos']]
        expected = [
            ('Catmine', 'https://catmine-kvkjcu.manus.space/'),
            ('Pong clásico', 'https://sgqstfcb.manus.space/'),
            ('muPong', 'https://pong-invite-multiplayer.roberto-9c5.workers.dev/'),
        ]
        cards = soup.select('main article.game-card')
        self.assertEqual(len(cards), 3)
        for card, (title, url) in zip(cards, expected):
            heading = card.h2
            self.assertIsNotNone(heading)
            if heading is not None:
                self.assertEqual(heading.get_text(strip=True), title)
            buttons = card.select('a.button')
            self.assertEqual(len(buttons), 1)
            self.assertEqual(buttons[0].get('href'), url)
            self.assertEqual(buttons[0].get('aria-label'), 'Jugar a ' + title)
            self.assertNotIn('target', buttons[0].attrs)
            self.assertIn(url, card.get_text())
            self.assertEqual([item.get_text(strip=True) for item in card.select('dt')],
                             ['Controles', 'Compatibilidad'])
        self.assertIn('clic derecho', cards[0].get_text().lower())
        self.assertIn('no está verificado', cards[0].get_text())
        self.assertIn('↑ / ↓', cards[1].get_text())
        for phrase in ('K para subir', 'J para bajar', 'P para pausar', 'Escritorio por ahora'):
            self.assertIn(phrase, cards[2].get_text())
        self.assertIsNone(soup.find(['script', 'iframe', 'form', 'canvas']))
        self.assertFalse(soup.select('[data-pagefind-body]'))
        routes = json.loads((SITE / 'manus-routes.json').read_text())['routes']
        self.assertEqual(sum(item['path'] == '/juegos/index.html' for item in routes), 1)

    def test_games_catalog_is_linked_from_navigation_home_and_chapter(self):
        target = SITE / PAGES['juegos']
        for path, soup in self.pages.items():
            matches = [a for a in soup.select('.main-nav a[href]')
                       if (path.parent / str(a['href'])).resolve() == target]
            self.assertEqual(len(matches), 1, str(path))
            self.assertEqual(matches[0].get_text(strip=True), 'Juegos')
            if path == target:
                self.assertEqual(matches[0].get('aria-current'), 'page')
        home = SITE / PAGES['inicio']
        links = self.pages[home].select('main #juegos a[href]')
        self.assertTrue(any((home.parent / str(a['href'])).resolve() == target for a in links))
        chapter = self.pages[SITE / PAGES['videojuegos']]
        self.assertIsNotNone(chapter.select_one('.article-prose a[href="https://computo.org/juegos/"]'))
        self.assertIsNotNone(chapter.select_one('.article-prose a[href="https://sgqstfcb.manus.space/"]'))
        download = (SITE / 'descargas/videojuegos-historia-tecnologia.md').read_text()
        self.assertIn('https://computo.org/juegos/', download)

    def test_unconnected_pong_hostname_is_not_published(self):
        for path, soup in self.pages.items():
            for element in soup.select('[href], [src]'):
                value = str(element.get('href') or element.get('src') or '')
                self.assertNotIn('pong.computo.org', value, str(path))
                self.assertNotIn('juegos.computo.org', value, str(path))
        self.assertNotIn('pong.computo.org', (SITE / 'descargas/videojuegos-historia-tecnologia.md').read_text())

    def test_semantics_and_unique_ids(self):
        for path, soup in self.pages.items():
            with self.subTest(page=str(path)):
                html = soup.find('html')
                self.assertIsNotNone(html)
                if html:
                    self.assertEqual(html.get('lang'), 'es')
                self.assertEqual(len(soup.find_all('h1')), 1)
                self.assertEqual(len(soup.find_all('main')), 1)
                self.assertIsNotNone(soup.find('title'))
                self.assertIsNotNone(soup.find('a', attrs={'class': 'skip-link', 'href': '#contenido'}))
                identities = [str(e['id']) for e in soup.find_all(id=True)]
                self.assertEqual(len(identities), len(set(identities)))
                if path == SITE / PAGES['juego_cripto']:
                    scripts = soup.find_all('script')
                    self.assertEqual(len(scripts), 1)
                    self.assertEqual(scripts[0].get('type'), 'module')
                    self.assertEqual(scripts[0].get('src'), '../../assets/js/cripto-juego.mjs')
                    self.assertFalse(scripts[0].get_text(strip=True))
                elif path == SITE / PAGES['buscar']:
                    scripts = soup.find_all('script')
                    self.assertEqual(len(scripts), 1)
                    self.assertEqual(scripts[0].get('type'), 'module')
                    version = hashlib.sha256((SITE / 'assets/js/busqueda.mjs').read_bytes()).hexdigest()[:12]
                    self.assertEqual(scripts[0].get('src'), '../assets/js/busqueda.mjs?v=' + version)
                    self.assertFalse(scripts[0].get_text(strip=True))
                else:
                    self.assertIsNone(soup.find('script'))

    def test_all_local_links_and_fragments(self):
        for path, soup in self.pages.items():
            for tag, attribute in [('a', 'href'), ('img', 'src'), ('link', 'href'), ('script', 'src')]:
                for element in soup.find_all(tag, attrs={attribute: True}):
                    url = str(element[attribute])
                    parts = urlsplit(url)
                    if parts.scheme or parts.netloc or url.startswith('/manus-storage/public/'):
                        continue
                    target = (path.parent / unquote(parts.path)).resolve() if parts.path else path
                    if target.is_dir():
                        target /= 'index.html'
                    with self.subTest(page=str(path.relative_to(SITE)), url=url):
                        self.assertTrue(target.is_file(), f'Falta {target}')
                        if parts.fragment and target.suffix == '.html':
                            target_soup = self.pages.get(target) or BeautifulSoup(target.read_text(), 'html.parser')
                            self.assertIsNotNone(target_soup.find(id=unquote(parts.fragment)), f'Ancla ausente: {url}')

    def test_images_and_tables_have_accessible_metadata(self):
        for path, soup in self.pages.items():
            for image in soup.find_all('img'):
                with self.subTest(page=str(path), image=str(image.get('src'))):
                    self.assertIn('alt', image.attrs)
                    self.assertIn('width', image.attrs)
                    self.assertIn('height', image.attrs)
            for table in soup.find_all('table'):
                self.assertTrue(table.find_all('th'))
                self.assertTrue(all(th.get('scope') == 'col' for th in table.find_all('th')))
                parent = table.parent
                self.assertIsNotNone(parent)
                if parent:
                    self.assertEqual(parent.get('tabindex'), '0')

    def test_citations_preserved_independently_of_markdown_parser(self):
        for info in self.catalog:
            raw = (ROOT / 'contenidos' / info['file']).read_text(encoding='utf-8')
            expected = prose_citations(raw)
            output = self.pages[SITE / PAGES[info['key']]]
            citations = output.select('.article-prose a.citation')
            actual = [a.get_text(strip=True).strip('[]') for a in citations]
            self.assertEqual(actual, expected, info['key'])
            for number, citation in zip(expected, citations):
                self.assertEqual(citation.get('href'), '#fuente-' + number)
                self.assertNotIn('title', citation.attrs)

    def test_markdown_images_are_portable(self):
        for folder in [ROOT / 'contenidos', SITE / 'descargas']:
            for path in folder.glob('*.md'):
                for target in re.findall(r'!\[[^\]]*\]\(([^)]+)\)', path.read_text()):
                    self.assertFalse(target.startswith('/home/ubuntu/'))
                    if not target.startswith('/manus-storage/public/'):
                        self.assertTrue((path.parent / target).resolve().is_file(), target)

    def test_downloaded_markdown_article_links_are_portable(self):
        for path in (SITE / 'descargas').glob('*.md'):
            for url in re.findall(r'(?<!!)\[[^\]]+\]\(([^)]+)\)', path.read_text()):
                parts = urlsplit(url)
                if parts.scheme or parts.netloc or url.startswith('/manus-storage/public/'):
                    continue
                target = (path.parent / unquote(parts.path)).resolve() if parts.path else path
                self.assertTrue(target.is_file(), (path.name, url))
                if parts.fragment and target.suffix == '.html':
                    soup = self.pages[target]
                    self.assertIsNotNone(soup.find(id=unquote(parts.fragment)), url)

    def test_all_chapters_integrated_in_full(self):
        for info in self.catalog:
            source = ROOT / 'contenidos' / info['file']
            self.assertTrue(source.is_file(), source)
            raw = source.read_text(encoding='utf-8')
            independent = re.sub(r'(?<!!)\[(\d+)\](?!:)', r'CITANUM\1', raw)
            baseline = BeautifulSoup(markdown.markdown(independent, extensions=['tables', 'fenced_code', 'sane_lists']), 'html.parser')
            output = self.pages[SITE / PAGES[info['key']]]
            prose = output.select_one('.article-prose')
            self.assertIsNotNone(prose)
            self.assertIsNotNone(baseline.h1)
            self.assertIsNotNone(output.h1)
            if prose is None or baseline.h1 is None or output.h1 is None:
                continue
            combined = normalize(prose.get_text(' ', strip=True))
            self.assertEqual(output.h1.get_text(' ', strip=True), baseline.h1.get_text(' ', strip=True))
            for block in baseline.find_all(['p', 'h2', 'h3', 'pre', 'td', 'th']):
                text = normalize(block.get_text(' ', strip=True))
                if text:
                    with self.subTest(chapter=info['key'], block=text[:100]):
                        self.assertIn(text, combined)
            refs = re.findall(r'^\[(\d+)\]:', raw, flags=re.MULTILINE)
            self.assertEqual(len(prose.select('.references-list li')), len(refs))
            for citation in prose.select('a.citation'):
                href = str(citation.get('href', ''))
                self.assertIsNotNone(output.find(id=href.removeprefix('#')))

    def test_eight_topics_with_honest_status(self):
        soup = self.pages[SITE / PAGES['temas']]
        self.assertEqual(len(soup.select('.topic-card')), 8)
        available = sum(any(title in info['themes'] for info in self.catalog) for title, _, _ in TOPICS)
        self.assertEqual(len(soup.select('.topic-card .status-pending')), 8 - available)
        self.assertEqual(len(soup.select('.topic-card a')), available)

    def test_bibliographic_catalog_and_backlinks(self):
        chapters = {info['key']: load_chapter(ROOT / 'contenidos' / info['file'], PAGES[info['key']]) for info in self.catalog}
        expected = collect_sources(chapters, self.catalog)
        actual = json.loads((SITE / 'descargas/referencias.json').read_text())
        self.assertEqual(actual, expected)
        self.assertEqual(len({item['url'] for item in actual}), len(actual))
        soup = self.pages[SITE / PAGES['referencias']]
        self.assertEqual(len(soup.select('.source-card')), len(actual))
        self.assertEqual(len(soup.select('.reference-article-list li')), len(self.catalog))
        self.assertEqual(len(soup.select('.source-usages li')), sum(len(chapter['refs']) for chapter in chapters.values()))

    def test_references_metadata_and_citation_integrity(self):
        for info in self.catalog:
            raw = (ROOT / 'contenidos' / info['file']).read_text()
            refs = REF_RE.findall(raw)
            ids = {row[0] for row in refs}
            self.assertEqual(len(refs), len(ids), info['key'])
            cited = set(prose_citations(raw))
            self.assertTrue(cited <= ids, f'Citas sin definición: {info["key"]} {cited - ids}')
            metadata = metadata_for(info, refs)
            downloaded = json.loads((SITE / 'descargas' / (Path(info['file']).stem + '-referencias.json')).read_text())
            self.assertEqual(downloaded, metadata)
            if info['key'] not in ('mecanica', 'valvulas'):
                self.assertGreaterEqual(len(refs), 8, info['key'])
                self.assertEqual(cited, ids, f'Fuentes sin utilizar: {info["key"]}')
                for item in metadata:
                    for field in ('url', 'title', 'institution', 'language', 'accessed', 'source_type', 'supports', 'rights'):
                        self.assertTrue(item.get(field), (info['key'], field))
                    self.assertEqual(item['accessed'], info['date'])

    def test_laboratory_links_and_limitations(self):
        for key in ('inicio', 'laboratorios'):
            soup = self.pages[SITE / PAGES[key]]
            for url in ('https://lab.computo.org/', 'https://lab.computo.org/linux/'):
                self.assertIsNotNone(soup.select_one('main a[href="' + url + '"]'))
        text = self.pages[SITE / PAGES['laboratorios']].get_text(' ', strip=True)
        for term in ('RAM', 'apagada por defecto', 'Neptun', 'Luminary099', 'cuatro hosts'):
            self.assertIn(term, text)

    def test_linux_short_entry_redirects_without_scripts(self):
        target = SITE / PAGES['linux']
        soup = self.pages[target]
        refresh = soup.find('meta', attrs={'http-equiv': 'refresh'})
        self.assertIsNotNone(refresh)
        if refresh is not None:
            self.assertEqual(refresh.get('content'), '0; url=https://lab.computo.org/linux/')
        self.assertIsNotNone(soup.select_one('main a[href="https://lab.computo.org/linux/"]'))
        self.assertIsNone(soup.find('script'))
        self.assertIsNone(soup.find('iframe'))
        for path, page in self.pages.items():
            links = page.select('.main-nav a[href]')
            self.assertTrue(any((path.parent / str(a['href'])).resolve() == target.parent for a in links), str(path))
        for key in ('inicio', 'laboratorios'):
            path = SITE / PAGES[key]
            links = self.pages[path].select('main a[href]')
            self.assertTrue(any((path.parent / str(a['href'])).resolve() == target.parent for a in links), key)

    def test_original_editorial_sources_are_unchanged(self):
        expected = {
            'origenes-computacion-mecanica.md': 'b6ef86f90611ad5222b34520ff361eadbb41cbd26dfc2abc217913068e21f9ca',
            'era-electromecanica-valvulas.md': '4d64359a045f48f2f359cdd7ea8c580e7566d5f6e42ffa71e009b068e3231c7b',
        }
        for filename, digest in expected.items():
            self.assertEqual(hashlib.sha256((ROOT / 'contenidos' / filename).read_bytes()).hexdigest(), digest)

    def test_conceptual_illustrations_have_context(self):
        manifest = json.loads((ROOT / 'investigacion/ilustraciones.json').read_text())
        for item in manifest:
            page = self.pages[SITE / PAGES[item['article_key']]]
            images = [image for image in page.select('.article-prose figure img')
                      if matches_illustration(str(image.get('src', '')), item)]
            self.assertEqual(len(images), 1, item['local_filename'])
            self.assertGreater(len(str(images[0].get('alt', ''))), 30)
            figure = images[0].find_parent('figure')
            self.assertIsNotNone(figure)
            if figure is not None:
                self.assertIsNotNone(figure.find('figcaption'))
                self.assertTrue(figure.select('figcaption a.citation'))

    def test_illustration_matching_distinguishes_managed_storage_folders(self):
        item = {'managed_url': '/manus-storage/public/async-images/original/image-1.webp',
                'local_filename': 'comic.webp'}
        self.assertTrue(matches_illustration(item['managed_url'], item))
        self.assertFalse(matches_illustration('/manus-storage/public/async-images/other/image-1.webp', item))
        self.assertTrue(matches_illustration('../../assets/img/comic.webp', item))
        self.assertFalse(matches_illustration('../../assets/img/other.webp', item))

    def test_c_array_indexes_are_not_bibliographic_citations(self):
        raw = 'Texto [1]. `datos[0]`\n```c\nint datos[3];\n```\n[1]: https://example.org "Fuente"\n'
        self.assertEqual(prose_citations(raw), ['1'])
        soup = self.pages[SITE / PAGES['c']]
        for code in soup.select('.article-prose code'):
            self.assertFalse(code.select('a.citation'))
        self.assertIn('datos[3]', soup.get_text())

    def test_c_examples_compile_and_run(self):
        result = check_examples()
        self.assertEqual(result['source_blocks'], 13)
        self.assertEqual(result['programs'], 11)
        self.assertEqual(result['execution_cases'], 23)
        self.assertEqual(result['warnings'], 0)

    def test_sql_examples_run_in_memory_with_real_constraints(self):
        result = check_sql_examples()
        self.assertEqual(result['source_blocks'], 11)
        self.assertGreaterEqual(result['execution_cases'], 25)
        self.assertEqual(result['storage'], ':memory:')
        self.assertIn('prestamo abierto duplicado', result['cases'])
        self.assertIn('ROLLBACK conserva abiertos', result['cases'])
        self.assertIn('COMMIT libera ejemplar', result['cases'])

    def test_ram_hdd_design_downloads_are_complete_and_portable(self):
        source = ROOT / 'diseno/animacion-memoria'
        target = SITE / 'descargas/animacion-memoria'
        raw = (source / 'guion-tecnico.md').read_text()
        scenes = re.findall(r'^### ([RH]\d)\.', raw, flags=re.MULTILINE)
        self.assertEqual(scenes, ['R1', 'R2', 'R3', 'R4', 'R5', 'R6',
                                  'H1', 'H2', 'H3', 'H4', 'H5', 'H6'])
        self.assertEqual(len(REF_RE.findall(raw)), 5)
        images = re.findall(r'!\[[^\]]*\]\(([^)]+)\)', raw)
        self.assertEqual(images, ['vinetas-ram.webp', 'vinetas-hdd.webp'])
        for filename in ['guion-tecnico.md', 'manifiesto.json', *images]:
            self.assertEqual((source / filename).read_bytes(), (target / filename).read_bytes())
        items = json.loads((source / 'manifiesto.json').read_text())
        self.assertEqual(len(items), 2)
        for item in items:
            self.assertEqual(item['status'], 'complete')
            self.assertEqual(item['visual_verification'], 'approved')
            digest = hashlib.sha256((source / item['local_filename']).read_bytes()).hexdigest()
            self.assertEqual(digest, item['sha256'])
            self.assertTrue(item['sources'])
        soup = self.pages[SITE / PAGES['c']]
        self.assertIsNotNone(soup.select_one('a[href="../../descargas/animacion-memoria/guion-tecnico.md"]'))
        download = (SITE / 'descargas/lenguaje-c-historia-practica.md').read_text()
        self.assertIn('](animacion-memoria/guion-tecnico.md)', download)
        self.assertIn('no animación funcional', raw)

    def test_no_remote_runtime_dependencies(self):
        for path, soup in self.pages.items():
            for element in soup.find_all(['img', 'script', 'iframe']):
                self.assertFalse(str(element.get('src', '')).startswith(('http:', 'https:', '//')))
            for style in soup.find_all('link', rel='stylesheet'):
                self.assertFalse(str(style.get('href', '')).startswith(('http:', 'https:', '//')))
        for path in (SITE / 'assets/css').glob('*.css'):
            self.assertNotRegex(path.read_text(), r'https?://')

    def test_crypto_game_is_optional_local_and_linked(self):
        game = SITE / PAGES['juego_cripto']
        for key in ('inicio', 'laboratorios', 'criptografia'):
            links = self.pages[SITE / PAGES[key]].select('main a[href]')
            self.assertTrue(any((SITE / PAGES[key]).parent.joinpath(str(a['href'])).resolve() == game for a in links), key)
        soup = self.pages[game]
        self.assertIsNotNone(soup.find('noscript'))
        setup = soup.select_one('#setup-controls')
        self.assertIsNotNone(setup)
        if setup is not None:
            self.assertTrue(setup.has_attr('disabled'))
        self.assertIsNotNone(soup.select_one('[name="pace"][value="practice"][checked]'))
        for identity in ('start-game', 'verify-answer', 'get-hint', 'reveal-answer', 'pause-game', 'reset-game', 'play-again'):
            self.assertIsNotNone(soup.find('button', id=identity))
        for filename in ('cripto-juego.mjs', 'cripto-motor.mjs'):
            raw = (SITE / 'assets/js' / filename).read_text()
            self.assertNotRegex(raw, r'\b(?:fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB)\b')
            self.assertNotIn('innerHTML', raw)
        for target in re.findall(r"from ['\"]([^'\"]+)['\"]", (SITE / 'assets/js/cripto-juego.mjs').read_text()):
            self.assertTrue((SITE / 'assets/js' / target).resolve().is_file())

    def test_search_is_optional_accessible_and_linked_from_every_page(self):
        target = SITE / PAGES['buscar']
        soup = self.pages[target]
        self.assertIsNotNone(soup.find('noscript'))
        self.assertIsNotNone(soup.select_one('form[role="search"] label[for="search-query"]'))
        self.assertIsNotNone(soup.select_one('input[type="search"][name="q"][maxlength="160"]'))
        self.assertIsNotNone(soup.select_one('#search-status[role="status"][aria-live="polite"]'))
        self.assertIsNotNone(soup.select_one('#search-results[aria-busy="false"]'))
        self.assertIsNotNone(soup.select_one('#search-more[hidden]'))
        for path, page in self.pages.items():
            links = page.select('.main-nav a[href]')
            matches = [a for a in links if (path.parent / str(a['href'])).resolve() == target]
            self.assertEqual(len(matches), 1, str(path))
            self.assertEqual(matches[0].get_text(strip=True), 'Buscar')
            if path == target:
                self.assertEqual(matches[0].get('aria-current'), 'page')
        raw = (SITE / 'assets/js/busqueda.mjs').read_text()
        self.assertNotRegex(raw, r'\b(?:XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB)\b')
        self.assertNotIn('innerHTML', raw)

    def test_search_indexes_only_chapters_without_duplicate_bibliography(self):
        expected = {SITE / PAGES[info['key']] for info in self.catalog}
        actual = {path for path, soup in self.pages.items() if soup.select('[data-pagefind-body]')}
        self.assertEqual(actual, expected)
        for path in expected:
            soup = self.pages[path]
            self.assertIsNotNone(soup.select_one('h1[data-pagefind-body][data-pagefind-meta="title"]'))
            self.assertIsNotNone(soup.select_one('article.article-prose[data-pagefind-body]'))
            self.assertIsNotNone(soup.select_one('.references-list[data-pagefind-ignore="all"]'))
            self.assertTrue(all(a.get('data-pagefind-ignore') == 'all' for a in soup.select('a.citation')))
        bundle = SITE / 'pagefind'
        for filename in ('pagefind.js', 'pagefind-entry.json'):
            self.assertTrue((bundle / filename).is_file(), filename)
        self.assertTrue((bundle / 'wasm.es.pagefind').is_file())
        entry = json.loads((bundle / 'pagefind-entry.json').read_text())
        self.assertEqual(set(entry['languages']), {'es'})
        self.assertEqual(entry['languages']['es']['page_count'], len(self.catalog))

    def test_draft_not_indexable(self):
        for soup in self.pages.values():
            robots = soup.find('meta', attrs={'name': 'robots'})
            self.assertIsNotNone(robots)
            if robots:
                self.assertIn('noindex', str(robots.get('content', '')))
        self.assertIn('Disallow: /', (SITE / 'robots.txt').read_text())


if __name__ == '__main__':
    unittest.main(verbosity=2)
