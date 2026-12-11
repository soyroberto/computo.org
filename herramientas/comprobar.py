"""Pruebas de la entrega estática. No usa navegador ni servicios externos."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import re
import unittest
import markdown
from bs4 import BeautifulSoup
from herramientas.componentes import ROOT, SITE, PAGES
from herramientas.generar import CHAPTERS


def normalize(value):
    value = re.sub(r'\[(\d+)\]', r'CITANUM\1', value)
    return re.sub(r'\s+', ' ', value).strip()


class StaticSiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {p: BeautifulSoup(p.read_text(encoding='utf-8'), 'html.parser') for p in SITE.rglob('*.html')}

    def test_six_pages_and_manifest(self):
        self.assertEqual(len(self.pages), 6)
        manifest = json.loads((SITE / 'manus-routes.json').read_text())
        self.assertEqual(len(manifest['routes']), 6)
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
                    if parts.scheme or parts.netloc:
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
        for info in CHAPTERS:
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
                    self.assertTrue((path.parent / target).resolve().is_file(), target)

    def test_two_chapters_integrated_in_full(self):
        for info in CHAPTERS:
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
        self.assertEqual(len(soup.select('.topic-card .status-pending')), 6)
        self.assertEqual(len(soup.select('.topic-card a')), 2)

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
