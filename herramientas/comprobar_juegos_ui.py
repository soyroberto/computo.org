"""Verifica catálogo y navegación con Chromium y JavaScript desactivado.

No inicia partidas, crea salas ni modifica aplicaciones externas.
Uso: python3 -m herramientas.comprobar_juegos_ui [origen] [--screenshots carpeta]
"""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

DESTINATIONS = (
    ('Catmine', 'https://catmine-kvkjcu.manus.space/'),
    ('Pong clásico', 'https://sgqstfcb.manus.space/'),
    ('muPong', 'https://pong-invite-multiplayer.roberto-9c5.workers.dev/'),
)
CHAPTER = '/historia/articulos/videojuegos-historia-tecnologia.html'


def require(value, message):
    if not value:
        raise AssertionError(message)


def run(base, screenshots=None):
    base = base.rstrip('/')
    parsed = urlsplit(base)
    require(parsed.scheme in {'http', 'https'} and parsed.netloc and parsed.path in {'', '/'},
            'Se requiere un origen HTTP(S).')
    if screenshots:
        screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path='/usr/bin/chromium',
                                             headless=True, args=['--no-sandbox'])
        try:
            for width, height in ((1280, 900), (390, 844), (320, 760)):
                context = browser.new_context(viewport={'width': width, 'height': height},
                                              java_script_enabled=False)
                page = context.new_page()
                page.set_default_timeout(30_000)
                try:
                    response = page.goto(base + '/', wait_until='domcontentloaded')
                    require(response is not None and response.ok, 'Portada no disponible.')
                    entry = page.locator('main #juegos a.button')
                    require(entry.is_visible(), 'Falta el acceso visible de portada.')
                    entry.click()
                    require(urlsplit(page.url).path in {'/juegos/', '/juegos/index.html'},
                            'El acceso no abre el catálogo.')
                    require(page.locator('main article.game-card').count() == 3, 'Deben existir tres fichas.')
                    require(page.locator('.main-nav a[aria-current="page"]').inner_text() == 'Juegos',
                            'Navegación activa incorrecta.')
                    require(page.locator('main script, main iframe, main canvas, main form').count() == 0,
                            'El catálogo no puede ejecutar o incrustar juegos.')
                    # Bounding boxes sin evaluate: JavaScript permanece desactivado.
                    for locator in (page.locator('main'), page.locator('.main-nav'),
                                    *[page.locator('main .game-card').nth(i) for i in range(3)]):
                        box = locator.bounding_box()
                        require(box and box['x'] >= -1 and box['x'] + box['width'] <= width + 1,
                                f'Desbordamiento a {width}px.')
                    for index, (title, url) in enumerate(DESTINATIONS):
                        card = page.locator('main .game-card').nth(index)
                        require(card.locator('h2').inner_text() == title, 'Título de ficha incorrecto.')
                        button = card.locator('a.button')
                        require(button.get_attribute('href') == url, 'Destino incorrecto.')
                        require(button.get_attribute('target') is None, 'Se espera navegación de página completa.')
                        box = button.bounding_box()
                        require(box and box['height'] >= 44, 'Objetivo de enlace demasiado pequeño.')
                    if screenshots:
                        page.screenshot(path=str(screenshots / f'juegos-{width}.png'), full_page=True)
                    # Recorrido inverso al capítulo, sin iniciar ninguna aplicación.
                    page.locator('main a.text-link').filter(has_text='Leer la historia').click()
                    require(urlsplit(page.url).path == CHAPTER, 'No llega al capítulo 21.')
                    page.locator('.main-nav a').filter(has_text='Juegos').click()
                    require(page.locator('main .game-card').count() == 3, 'El menú perdió el catálogo.')
                    # Teclado: saltar al contenido funciona sin JS.
                    page.goto(base + '/juegos/', wait_until='domcontentloaded')
                    page.keyboard.press('Tab')
                    page.keyboard.press('Enter')
                    require(urlsplit(page.url).fragment == 'contenido', 'No funciona el salto por teclado.')
                    print(f'OK {width}×{height}: catálogo, portada, capítulo, menú, tres destinos, teclado y lectura sin JS.', flush=True)
                finally:
                    context.close()
            # HTTP directo: evitar confundir la portada de fallback con el catálogo.
            for route in ('/juegos/', '/juegos/index.html'):
                response = browser.new_context().request.get(base + route)
                require(response.ok, f'HTTP fallido: {route}')
                require('class="game-card' in response.text(), f'Ruta devuelve otra página: {route}')
                print('OK ruta real ' + route, flush=True)
        finally:
            browser.close()


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('base', nargs='?', default='http://localhost:3000')
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    run(args.base, args.screenshots)


if __name__ == '__main__':
    main()
