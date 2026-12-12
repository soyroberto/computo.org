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
        self.assertEqual(len(self.pages), 7 + len(self.catalog))
        manifest = json.loads((SITE / 'manus-routes.json').read_text())
        self.assertEqual(len(manifest['routes']), 7 + len(self.catalog))
        self.assertEqual(len({item['path'] for item in manifest['routes']}), len(manifest['routes']))
        for item in manifest['routes']:
            path = item['path'].lstrip('/') or 'index.html'
            self.assertTrue((SITE / path).is_file(), path)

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
                self.assertIsNone(soup.find('script'))

    def test_all_local_links_and_fragments(self):
        for path, soup in self.pages.items():
            for tag, attribute in [('a', 'href'), ('img', 'src'), ('link', 'href')]:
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
            body = re.sub(r'^\[\d+\]:.*$', '', raw, flags=re.MULTILINE)
            expected = re.findall(r'(?<!!)\[(\d+)\](?![(:])', body)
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
            body = REF_RE.sub('', raw)
            cited = set(re.findall(r'(?<!!)\[(\d+)\](?![(:])', body))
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
                    self.assertEqual(item['accessed'], '2026-12-12')

    def test_laboratory_links_and_limitations(self):
        for key in ('inicio', 'laboratorios'):
            soup = self.pages[SITE / PAGES[key]]
            for url in ('https://lab.computo.org/', 'https://lab.computo.org/linux/'):
                self.assertIsNotNone(soup.select_one('main a[href="' + url + '"]'))
        text = self.pages[SITE / PAGES['laboratorios']].get_text(' ', strip=True)
        for term in ('RAM', 'apagada por defecto', 'Neptun', 'Luminary099', 'cuatro hosts'):
            self.assertIn(term, text)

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

    def test_no_remote_runtime_dependencies(self):
        for path, soup in self.pages.items():
            for element in soup.find_all(['img', 'script', 'iframe']):
                self.assertFalse(str(element.get('src', '')).startswith(('http:', 'https:', '//')))
            for style in soup.find_all('link', rel='stylesheet'):
                self.assertFalse(str(style.get('href', '')).startswith(('http:', 'https:', '//')))
        for path in (SITE / 'assets/css').glob('*.css'):
            self.assertNotRegex(path.read_text(), r'https?://')

    def test_draft_not_indexable(self):
        for soup in self.pages.values():
            robots = soup.find('meta', attrs={'name': 'robots'})
            self.assertIsNotNone(robots)
            if robots:
                self.assertIn('noindex', str(robots.get('content', '')))
        self.assertIn('Disallow: /', (SITE / 'robots.txt').read_text())


if __name__ == '__main__':
    unittest.main(verbosity=2)
