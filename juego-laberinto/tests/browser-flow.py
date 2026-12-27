"""Prueba real de UI. Local por defecto; PUBLIC_BASE habilita una única reserva pública."""
import os, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
BASE = os.environ.get('PUBLIC_BASE', 'http://127.0.0.1:3000/prototipos/laberinto/')
OUTPUT = Path(os.environ.get('BROWSER_REPORT', '/tmp/laberinto-browser.json'))
PARTICIPANTS = 5 if os.environ.get('FIVE_PLAYERS') == '1' else 2
errors, calls, steps = [], [], []
def check(name, condition):
    assert condition, name
    steps.append(name)
def attach(page):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: calls.append(r.url) if '/api/' in r.url else None)
    page.on('websocket', lambda ws: calls.append(ws.url))
def visible_lobby(page):
    expect(page.locator('#online-lobby')).to_be_visible(timeout=15000)
def click_in_dom(page, selector):
    page.locator(selector).evaluate('(node) => node.click()')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
    contexts = [browser.new_context(viewport={'width':1280,'height':720}) for _ in range(PARTICIPANTS)]
    pages = [c.new_page() for c in contexts]
    host, guest = pages[:2]
    for page in pages: attach(page)
    host.goto(BASE)
    expect(host.locator('#play-button')).to_be_visible()
    check('sonido apagado inicialmente', host.locator('#sound-button').get_attribute('aria-pressed') == 'false')
    host.locator('#play-button').click()
    host.wait_for_timeout(3500)
    for key in ('ArrowRight','ArrowUp','ArrowLeft','ArrowDown'):
        host.locator('#game').focus()
        host.keyboard.down(key); host.wait_for_timeout(350); host.keyboard.up(key)
    check('individual sin API ni WebSocket', not calls)
    host.locator('#sound-button').click()
    expect(host.locator('#sound-button')).to_have_attribute('aria-pressed','true')
    host.locator('#volume').evaluate("el => {el.value=70;el.dispatchEvent(new Event('input',{bubbles:true}));}")
    expect(host.locator('#volume')).to_have_attribute('aria-valuetext','70%')
    host.keyboard.press('m')
    expect(host.locator('#sound-button')).to_have_attribute('aria-pressed','false')
    host.locator('#pause-button').click()
    expect(host.locator('#pause-panel')).to_be_visible()
    host.locator('#resume-button').click()
    expect(host.locator('#pause-panel')).to_be_hidden()
    steps.append('sonido, volumen y pausa individual operables')
    host.reload()
    host.locator('#create-room-button').click()
    host.locator('#nickname').fill('Anfitrión')
    host.locator('#online-create').click()
    visible_lobby(host)
    invitation = host.url
    check('invitación privada sólo en fragmento', '#sala=' in invitation and '?' not in invitation)
    host.locator('[data-character="bruma"]').click()
    expect(host.locator('[data-character="bruma"]')).to_have_attribute('aria-pressed','true')
    guest.goto(invitation)
    guest.locator('#nickname').fill('Explorador')
    guest.locator('#online-join').click()
    visible_lobby(guest)
    guest.locator('[data-character="miga"]').click()
    expect(guest.locator('[data-character="miga"]')).to_have_attribute('aria-pressed','true')
    check('plaza exclusiva reflejada en UI', guest.locator('[data-character="bruma"]').is_disabled())
    for page, character in zip(pages[2:], ('eco','nimbo','lumbre')):
        page.goto(invitation)
        page.locator('#nickname').fill('Persona ' + character)
        page.locator('#online-join').click()
        visible_lobby(page)
        page.locator('[data-character="' + character + '"]').click()
        expect(page.locator('[data-character="' + character + '"]')).to_have_attribute('aria-pressed','true')
        page.locator('#ready-button').click()
    host.locator('#ready-button').click(); guest.locator('#ready-button').click()
    expect(host.locator('#start-room')).to_be_enabled(timeout=15000)
    click_in_dom(host,'#start-room')
    expect(host.locator('#online-panel')).to_be_hidden(timeout=10000)
    expect(guest.locator('#online-panel')).to_be_hidden(timeout=10000)
    host.wait_for_timeout(3500)
    check('anfitrión fantasma e invitado Miga', 'Bruma' in host.locator('#own-character').inner_text() and 'Miga' in guest.locator('#own-character').inner_text())
    guest.locator('#game').focus(); guest.keyboard.press('ArrowRight'); guest.wait_for_timeout(800)
    guest.reload()
    # La recuperación exige gesto explícito; el apodo puede conservarse o volver a escribirse.
    guest.locator('#nickname').fill('Explorador')
    guest.locator('#online-join').click()
    expect(guest.locator('#online-panel')).to_be_hidden(timeout=45000)
    check('recuperación conserva Miga', 'Miga' in guest.locator('#own-character').inner_text())
    # No cambiar foco real entre ventanas para no convertir Miga en ausente.
    for page in pages: click_in_dom(page,'#pause-button')
    expect(host.locator('#pause-panel')).to_be_visible(timeout=10000)
    expect(guest.locator('#pause-panel')).to_be_visible(timeout=10000)
    check('puntuación común durante pausa', host.locator('#score').inner_text() == guest.locator('#score').inner_text())
    check('nivel y vidas autoritativos comunes', host.locator('#level').inner_text() == guest.locator('#level').inner_text() and host.locator('#lives').inner_text() == guest.locator('#lives').inner_text())
    for page in pages[2:]:
        expect(page.locator('#pause-panel')).to_be_visible(timeout=10000)
        check('estado común para participante adicional', page.locator('#score').inner_text() == host.locator('#score').inner_text())
    check('sin errores JavaScript', not errors)
    # Abandono explícito; no autorejoin y no dejar participantes de prueba conectados.
    for page in pages: click_in_dom(page,'#leave-room')
    host.wait_for_timeout(600)
    expect(host.locator('#menu')).to_be_visible()
    expect(guest.locator('#menu')).to_be_visible()
    steps.append('salida explícita de todos los participantes')
    for context in contexts: context.close()
    browser.close()
OUTPUT.write_text(json.dumps({'base':BASE,'participants':PARTICIPANTS,'steps':steps,'javascript_errors':errors,'network_calls':len(calls),'physical_computers_tested':False,'audio_heard':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(steps),'report':str(OUTPUT)},ensure_ascii=False))
