"""Verifica la actualización visual; sólo individual en público, vestíbulo opcional local."""
import os, json, hashlib
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('VISUAL_BASE', 'http://127.0.0.1:3000/prototipos/laberinto/')
OUTPUT = Path(os.environ.get('VISUAL_REPORT', '/tmp/laberinto-visual.json'))
FOLDER = OUTPUT.parent
FOLDER.mkdir(parents=True, exist_ok=True)
LOCAL_LOBBY = os.environ.get('VISUAL_LOCAL_LOBBY') == '1'
if LOCAL_LOBBY and urlparse(BASE).hostname not in ('127.0.0.1', 'localhost'):
    raise RuntimeError('El vestíbulo de esta prueba sólo está permitido en el namespace local.')
steps, errors, network = [], [], []

def check(name, condition):
    assert condition, name
    steps.append(name)

INSTRUMENT = """() => {
  window.__mouthAngles = [];
  const original = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function(x,y,r,start,end,...rest) {
    if (this.canvas.id === 'game' && this.fillStyle === '#ffd84a' && x === 0 && y === 0 && r === 9) {
      if (window.__mouthAngles.length < 10000) window.__mouthAngles.push(start);
    }
    return original.call(this,x,y,r,start,end,...rest);
  };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1280,'height':720})
    context.add_init_script('(' + INSTRUMENT + ')()')
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: network.append(req.url) if '/api/' in req.url else None)
    page.on('websocket', lambda ws: network.append(ws.url))
    page.goto(BASE)
    expect(page.locator('#play-button')).to_be_visible()
    check('cinco símbolos del menú sin letras sobre el cuerpo', page.locator('.hero-cast .cast-symbol').count() == 5 and all(not value.strip() for value in page.locator('.hero-cast .cast-symbol').all_text_contents()))
    dimensions = page.locator('.hero-cast .miga').evaluate('(el)=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height,color:getComputedStyle(el).backgroundColor,clip:getComputedStyle(el).clipPath})')
    check('Miga circular amarillo en menú', abs(dimensions['w']-dimensions['h']) < 0.1 and dimensions['color'] == 'rgb(255, 216, 74)' and dimensions['clip'] != 'none')
    page.locator('#play-button').click()
    page.wait_for_timeout(3200)
    page.locator('#game').focus()
    page.evaluate('window.__mouthAngles = []')
    page.keyboard.down('ArrowRight')
    page.wait_for_timeout(700)
    page.keyboard.up('ArrowRight')
    angles = page.evaluate('window.__mouthAngles')
    check('boca animada en el Canvas real', len(set(round(value, 4) for value in angles)) > 3)
    check('individual sigue sin API ni WebSocket', not network)
    page.locator('#pause-button').click()
    expect(page.locator('#pause-panel')).to_be_visible()
    page.wait_for_timeout(800)
    first = page.locator('#game').evaluate('(el)=>el.toDataURL()')
    page.wait_for_timeout(500)
    second = page.locator('#game').evaluate('(el)=>el.toDataURL()')
    check('Canvas estable durante pausa una vez terminan partículas', first == second)
    page.screenshot(path=str(FOLDER / 'individual-clasico.png'))
    page.locator('#resume-button').click()
    expect(page.locator('#pause-panel')).to_be_hidden()
    steps.append('pausa y reanudación operables')
    page.reload()
    if LOCAL_LOBBY:
        page.locator('#create-room-button').click()
        page.locator('#nickname').fill('Visual local')
        page.locator('#online-create').click()
        expect(page.locator('#online-lobby')).to_be_visible(timeout=15000)
        check('cinco roles originales en vestíbulo real', page.locator('[data-character]').count() == 5)
        check('símbolos del vestíbulo sin letras', all(not value.strip() for value in page.locator('[data-character] .cast-symbol').all_text_contents()))
        page.screenshot(path=str(FOLDER / 'vestibulo-clasico.png'))
        page.locator('#leave-room').evaluate('(el)=>el.click()')
        expect(page.locator('#menu')).to_be_visible(timeout=10000)
        steps.append('salida explícita del vestíbulo local')
    check('sin excepciones JavaScript', not errors)
    context.close()
    reduced = browser.new_context(viewport={'width':1280,'height':720}, reduced_motion='reduce')
    reduced.add_init_script('(' + INSTRUMENT + ')()')
    reduced_page = reduced.new_page()
    reduced_page.on('pageerror', lambda error: errors.append(str(error)))
    reduced_page.goto(BASE)
    reduced_page.locator('#play-button').click()
    reduced_page.wait_for_timeout(3200)
    reduced_page.locator('#game').focus()
    reduced_page.evaluate('window.__mouthAngles = []')
    reduced_page.keyboard.down('ArrowRight')
    reduced_page.wait_for_timeout(700)
    reduced_page.keyboard.up('ArrowRight')
    angles = reduced_page.evaluate('window.__mouthAngles')
    check('movimiento reducido mantiene boca estable al desplazarse', bool(angles) and len(set(round(value, 4) for value in angles)) == 1)
    check('sin errores JavaScript también con movimiento reducido', not errors)
    reduced.close()
    browser.close()

OUTPUT.write_text(json.dumps({'base':BASE,'steps':steps,'javascript_errors':errors,'public_rooms_created':0,'local_lobby_tested':LOCAL_LOBBY,'physical_computers_tested':False,'audio_heard':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(steps),'report':str(OUTPUT)},ensure_ascii=False))
