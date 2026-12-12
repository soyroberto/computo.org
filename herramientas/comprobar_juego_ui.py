"""Pruebas de UI reales; ejecutar contra el servidor estático ya iniciado.

Uso: python3 -m herramientas.comprobar_juego_ui [http://localhost:3000]
No accede a los laboratorios externos ni guarda sesiones.
"""
import hashlib
import sys
from playwright.sync_api import sync_playwright, expect

PLAINS = ['EL ARCHIVO ABRE AL AMANECER', 'LA BIBLIOTECA GUARDA LA HISTORIA',
          'LAS IDEAS VIAJAN ENTRE PERSONAS']
ALPHABETS = ['QWERTYUIOPASDFGHJKLZXCVBNM', 'MNBVCXZLKJHGFDSAPOIUYTREWQ',
             'ZEBRASCDFGHIJKLMNOPQTUVWXY']
LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'


def run(base='http://localhost:3000'):
    checks = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True,
                                    args=['--no-sandbox'])
        for width, height in [(1280, 900), (390, 844)]:
            context = browser.new_context(viewport={'width': width, 'height': height})
            page = context.new_page()
            errors = []
            requests = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda request: requests.append(request.url))
            page.goto(base + '/laboratorios/criptografia/index.html')
            expect(page.locator('#start-game')).to_be_enabled()
            page.locator('#start-game').click()
            expect(page.locator('#mission-title')).to_have_text('La rueda de César')
            slider = page.locator('#shift-range')
            slider.focus()
            slider.press('Home')
            found = None
            for shift in range(26):
                decoded = page.locator('#decoded-text').inner_text()
                if decoded in PLAINS:
                    found = PLAINS.index(decoded)
                    break
                slider.press('ArrowRight')
            assert found is not None, 'El deslizador no actualizó el descifrado correcto.'
            page.locator('#pause-game').click()
            expect(slider).to_be_disabled()
            page.locator('#pause-game').click()
            expect(slider).to_be_enabled()
            page.locator('#verify-answer').click()
            expect(page.locator('#total-score')).to_have_text('100 / 300')
            expect(page.locator('#verify-answer')).to_be_disabled()
            page.locator('#next-mission').click()
            page.locator('#get-hint').click()
            page.locator('#verify-answer').click()  # Incompleto: un intento real incorrecto.
            inputs = page.locator('#letter-map input')
            inputs.nth(0).fill('A')
            inputs.nth(1).fill('A')
            expect(page.locator('#mapping-error')).to_contain_text('repetida')
            page.locator('#verify-answer').click()  # El mapa inválido no descuenta otro intento.
            expect(page.locator('#game-feedback')).to_contain_text('No se descuentan')
            alphabet = ALPHABETS[found]
            for item in inputs.all():
                cipher = item.get_attribute('data-cipher')
                assert cipher is not None
                item.fill(LETTERS[alphabet.index(cipher)])
            expect(page.locator('#mapping-error')).to_be_empty()
            page.locator('#verify-answer').click()
            expect(page.locator('#total-score')).to_have_text('175 / 300')
            page.locator('#next-mission').click()
            original = page.locator('#hash-original').inner_text()
            candidate = page.locator('#hash-candidate')
            candidate.fill(original)
            digest = hashlib.sha256(original.encode('utf-8')).hexdigest()
            expect(page.locator('#hash-candidate-digest')).to_have_text(digest)
            expect(page.locator('#hash-original-digest')).to_have_text(digest)
            candidate.fill(original + ' ')
            changed = hashlib.sha256((original + ' ').encode('utf-8')).hexdigest()
            expect(page.locator('#hash-candidate-digest')).to_have_text(changed)
            page.locator('[name="integrity-answer"][value="different"]').check()
            page.locator('#verify-answer').click()
            expect(page.locator('#total-score')).to_have_text('275 / 300')
            page.locator('#next-mission').click()
            expect(page.locator('#final-score')).to_contain_text('275 / 300')
            expect(page.locator('#final-score')).to_contain_text('3 de 3')
            page.locator('#play-again').click()
            page.locator('[name="pace"][value="timed"]').check()
            page.locator('#start-game').click()
            page.locator('#pause-game').click()
            clock = page.locator('#game-clock').inner_text()
            page.wait_for_timeout(1100)  # Observa que una pausa real detiene el reloj.
            expect(page.locator('#game-clock')).to_have_text(clock)
            page.locator('#pause-game').click()
            page.locator('#reveal-answer').click()
            expect(page.locator('#total-score')).to_have_text('0 / 300')
            expect(page.locator('#game-feedback')).to_contain_text('Solución:')
            page.locator('#reset-game').click()
            expect(page.locator('#game-setup')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            assert not errors, errors
            assert all(url.startswith(base + '/') for url in requests), requests
            checks.append(f'{width}×{height}: tres misiones, 275 puntos, pausa, solución, reinicio y recursos locales')
            context.close()
        context = browser.new_context(java_script_enabled=False)
        page = context.new_page()
        page.goto(base + '/historia/articulos/criptografia-historia-ia-poscuantica.html')
        expect(page.locator('article.article-prose')).to_be_visible()
        assert page.locator('article.article-prose .citation').count() > 8
        page.goto(base + '/laboratorios/criptografia/index.html')
        expect(page.locator('noscript')).to_be_visible()
        expect(page.locator('#start-game')).to_be_disabled()
        checks.append('Sin JavaScript: capítulo legible, tutorial y aviso funcionales')
        browser.close()
    return checks


if __name__ == '__main__':
    for result in run(sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'):
        print(result)
