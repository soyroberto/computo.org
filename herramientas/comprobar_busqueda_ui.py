"""Pruebas reales de Pagefind; requiere el servidor estático ya iniciado.

Uso: python3 -m herramientas.comprobar_busqueda_ui [http://localhost:3000]
No accede a los laboratorios ni usa una API remota.
"""
import json
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright, expect

from herramientas.componentes import ROOT, SITE


def run(base='http://localhost:3000'):
    checks = []
    catalog = json.loads((ROOT / 'contenidos/catalogo.json').read_text())
    paths = {item['key']: '/historia/articulos/' + Path(item['file']).stem + '.html' for item in catalog}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
        for width, height in [(1280, 900), (390, 844)]:
            context = browser.new_context(viewport={'width': width, 'height': height})
            page = context.new_page()
            errors, requests = [], []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda request: requests.append(request.url))
            page.goto(base + '/')
            page.get_by_role('navigation', name='Navegación principal').get_by_role('link', name='Buscar', exact=True).click()
            expect(page.locator('#search-examples')).to_be_visible()
            query = page.get_by_label('¿Qué quieres encontrar?')
            expect(page.locator('#search-list')).to_be_empty()
            assert not any('/pagefind/' in url for url in requests), 'Se cargó el índice antes de buscar.'
            for term, key in [('DRAM', 'memoria'), ('Luminary', 'espacio'), ('criptografía', 'criptografia'), ('criptografia', 'criptografia'), ('Turing', 'ia'), ('C', 'c')]:
                query.fill(term)
                query.press('Enter')
                expect(page.locator('#search-status')).to_contain_text('capítulo', timeout=20000)
                expect(page.locator('#search-results')).to_have_attribute('aria-busy', 'false')
                assert page.locator('.search-result').count() > 0, term
                assert page.locator('.search-result mark').count() > 0, term
                # Los nombres cortos pueden coincidir en otros capítulos; cargar todos los lotes.
                while page.locator('#search-more').is_visible():
                    page.locator('#search-more').click()
                    expect(page.locator('#search-results')).to_have_attribute('aria-busy', 'false')
                hrefs = page.locator('.search-result h3 a').evaluate_all('(links) => links.map(a => new URL(a.href).pathname)')
                assert paths[key] in hrefs, (term, key, hrefs)
                assert len(hrefs) == len(set(hrefs)), 'Capítulos duplicados.'
            query.fill('computación')
            query.press('Enter')
            expect(page.locator('.search-result')).to_have_count(5)
            expect(page.locator('#search-more')).to_be_visible()
            page.locator('#search-more').focus()
            page.keyboard.press('Enter')
            expect(page.locator('.search-result')).to_have_count(10)
            assert page.locator('.search-result h3 a').nth(5).evaluate('(a) => a === document.activeElement')
            for link in page.locator('.search-section a[href*="#"]').all():
                parsed = urlsplit(str(link.get_attribute('href')))
                html = (SITE / parsed.path.lstrip('/')).read_text()
                from bs4 import BeautifulSoup
                assert BeautifulSoup(html, 'html.parser').find(id=unquote(parsed.fragment)), parsed
            deep_link = page.locator('.search-section a[href*="#"]').first
            expect(deep_link).to_be_visible()
            target = deep_link.get_attribute('href')
            deep_link.focus()
            page.keyboard.press('Enter')
            assert target is not None
            page.wait_for_url(base + target)
            assert urlsplit(page.url).fragment
            expect(page.locator('article.article-prose')).to_be_visible()
            page.goto(base + '/buscar/?q=DRAM')
            expect(query).to_have_value('DRAM')
            expect(page.locator('.search-result').first).to_be_visible()
            query.fill('"xyzsincoincidenciasqv782934"')
            query.press('Enter')
            expect(page.locator('#search-status')).to_contain_text('No hay coincidencias')
            expect(page.locator('#search-list')).to_be_empty()
            expect(page.locator('#search-more')).to_be_hidden()
            # Cambios rápidos y un borrado no pueden dejar resultados viejos en pantalla.
            query.fill('memoria')
            query.fill('Turing')
            query.fill('DRAM')
            query.press('Enter')
            expect(page.locator('#search-status')).to_contain_text('«DRAM»')
            expect(page.locator('.search-result').first).to_be_visible()
            page.locator('#search-clear').click()
            expect(query).to_be_focused()
            expect(page.locator('#search-list')).to_be_empty()
            expect(page.locator('#search-status')).to_have_text('Escribe una palabra para empezar.')
            expect(page).not_to_have_url(__import__('re').compile(r'[?&]q='))
            # Texto parecido a HTML permanece como texto, nunca crea nodos ejecutables.
            query.fill('<img src=x onerror=alert(1)>')
            query.press('Enter')
            expect(page.locator('#search-results')).to_have_attribute('aria-busy', 'false')
            assert page.locator('#search-list img, #search-list script, #search-status img').count() == 0
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            assert not errors, errors
            assert all(url.startswith(base + '/') for url in requests), requests
            page.screenshot(path=f'/tmp/computo-busqueda-{width}.png', full_page=True)
            checks.append(f'{width}×{height}: seis consultas reales, tildes, término C, paginación, teclado, anclas, URL, vacío y recursos locales')
            context.close()
        context = browser.new_context(java_script_enabled=False)
        page = context.new_page()
        page.goto(base + '/buscar/')
        expect(page.locator('noscript')).to_be_visible()
        page.locator('noscript').get_by_role('link', name='recorrer los capítulos').click()
        expect(page.locator('.chapter-card')).to_have_count(len(catalog))
        page.goto(base + paths['memoria'])
        expect(page.locator('.article-prose')).to_be_visible()
        assert page.locator('script').count() == 0
        checks.append('Sin JavaScript: aviso, acceso a capítulos y lectura íntegra')
        context.close()
        # Fallos HTTP reales, sin sustituir la API de búsqueda por un stub.
        for pattern in ('**/pagefind/index/*.pf_index', '**/pagefind/wasm.es.pagefind', '**/pagefind/pagefind.js*'):
            context = browser.new_context()
            page = context.new_page()
            page.route(pattern, lambda route: route.abort())
            page.goto(base + '/buscar/')
            page.locator('#search-query').fill('memoria')
            page.locator('#search-query').press('Enter')
            expect(page.locator('#search-status')).to_contain_text('No se pudo cargar el buscador')
            expect(page.locator('#search-results')).to_have_attribute('aria-busy', 'false')
            assert 'No hay coincidencias' not in page.locator('#search-status').inner_text()
            page.unroute(pattern)
            page.locator('#search-query').press('Enter')
            expect(page.locator('.search-result').first).to_be_visible(timeout=20000)
            expect(page.locator('#search-results')).to_have_attribute('aria-busy', 'false')
            context.close()
        checks.append('Bloques, WASM y módulo interrumpidos: error distinguible de vacío y recuperación al reintentar')
        browser.close()
    return checks


if __name__ == '__main__':
    for check in run(sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'):
        print(check)
