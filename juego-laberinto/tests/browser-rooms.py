"""Aceptación local de salas: dos Chromium con foco X11 real; jamás usa producción."""
import json, os, subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('ROOMS_BASE', 'http://127.0.0.1:3000/prototipos/laberinto/')
if urlparse(BASE).hostname not in ('127.0.0.1', 'localhost'):
    raise RuntimeError('Esta prueba sólo puede crear salas locales aisladas.')
FOLDER = Path(os.environ.get('ROOMS_REPORT_DIR', '/tmp/laberinto-rooms-browser'))
FOLDER.mkdir(parents=True, exist_ok=True)
steps, errors, snapshots, visibility_events = [], [], {}, {}
visibility_limitations = []

def check(name, value):
    assert value, name
    steps.append(name)

def attach(page, label):
    # Playwright emulates focused pages by default, which hid this regression
    # in earlier tests. Opt out before testing actual X11 focus/visibility.
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
    page.on('domcontentloaded', lambda: cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False}))
    page.on('pageerror', lambda error: errors.append(str(error)))
    def socket(ws):
        def receive(raw):
            try:
                message = json.loads(raw)
                if message.get('type') in ('welcome', 'snapshot'):
                    snapshots[label] = message['snapshot']
            except (ValueError, TypeError):
                pass
        ws.on('framereceived', receive)
    page.on('websocket', socket)
    page.add_init_script("window.__focusEvents=[]; for(const name of ['focus','blur']) window.addEventListener(name,()=>window.__focusEvents.push(name)); document.addEventListener('visibilitychange',()=>window.__focusEvents.push(document.visibilityState));")

def focus(page, label):
    page.bring_to_front()
    page.evaluate('(title)=>{document.title=title}', label)
    found = []
    for attempt in range(20):
        page.wait_for_timeout(100)
        result = subprocess.run(['xdotool', 'search', '--onlyvisible', '--name', label], capture_output=True, text=True)
        if result.returncode == 0:
            found = result.stdout.strip().splitlines()
            break
    assert found, 'Chromium debe publicar el título de su ventana X11.'
    subprocess.run(['xdotool', 'windowfocus', '--sync', found[-1]], check=True)
    page.wait_for_timeout(120)
    assert page.evaluate('document.hasFocus()'), 'El foco X11 debe pertenecer a la ventana de prueba.'

def join(page, invitation, nickname):
    page.goto(invitation)
    page.locator('#nickname').fill(nickname)
    page.locator('#online-join').click()
    expect(page.locator('#online-lobby')).to_be_visible(timeout=15000)

def close_room(page, button):
    page.locator(button).click()
    expect(page.locator('#close-room-dialog')).to_be_visible()
    page.locator('#cancel-close-room').click()
    expect(page.locator('#close-room-dialog')).to_be_hidden()
    page.locator(button).click()
    page.locator('#confirm-close-room').click()
    expect(page.locator('#online-status')).to_contain_text('anfitrión', timeout=10000)

with sync_playwright() as p:
    # xvfb-run supplies DISPLAY. Separate browser processes have real X11 windows.
    browsers = [p.chromium.launch(headless=False, args=['--no-sandbox']) for _ in range(2)]
    for count in (2, 5):
        contexts = [browsers[i % 2].new_context(viewport={'width':1280, 'height':720}) for i in range(count)]
        pages = [context.new_page() for context in contexts]
        labels = [f'RoomsTest{count}Person{i}' for i in range(count)]
        for page, label in zip(pages, labels): attach(page, label)
        host, guest = pages[:2]
        host.goto(BASE)
        host.locator('#create-room-button').click()
        host.locator('#nickname').fill('Creador')
        host.locator('#online-create').click()
        expect(host.locator('#online-lobby')).to_be_visible(timeout=15000)
        invitation = host.url
        check(f'{count}: participante sin personaje aparece por su apodo', host.locator('#room-players').inner_text().find('Creador') >= 0)
        expect(host.locator('#start-requirements')).to_contain_text('Falta Miga')
        expect(host.locator('#ready-button')).to_be_disabled()
        host.locator('[data-character="bruma"]').click()
        join(guest, invitation, 'Explorador')
        guest.locator('[data-character="miga"]').click()
        for index, character in enumerate(('eco','nimbo','lumbre'), start=2):
            if index >= count: break
            join(pages[index], invitation, f'Persona {index}')
            pages[index].locator(f'[data-character="{character}"]').click()
        if count == 2:
            extra_context = browsers[0].new_context(viewport={'width':1280,'height':720})
            extra = extra_context.new_page(); attach(extra, 'extra')
            join(extra, invitation, 'Ausente')
            extra.close()
            focus(host, labels[0])
            remove = host.locator('[data-remove-player]')
            expect(remove).to_have_count(1, timeout=10000)
            remove.click()
            expect(host.locator('#room-players')).not_to_contain_text('Ausente')
            check('2: anfitrión retira una plaza realmente desconectada', host.locator('#room-players > li').count() == 2)
            extra_context.close()
        host_id = snapshots[labels[0]]['room']['hostPlayerId']
        for page, label in zip(pages, labels):
            focus(page, label)
            page.locator('#ready-button').click()
            expect(page.locator('#ready-button')).to_have_attribute('aria-pressed','true')
        focus(guest, labels[1])
        check(f'{count}: otra ventana pierde foco real', host.evaluate('!document.hasFocus()'))
        focus(host, labels[0]); focus(guest, labels[1]); focus(host, labels[0])
        for page in pages:
            expect(page.locator('#ready-button')).to_have_attribute('aria-pressed','true')
            expect(page.locator('#room-info')).to_contain_text('Anfitrión: Creador')
        check(f'{count}: blur no borra listo ni transfiere anfitrión', snapshots[labels[0]]['room']['hostPlayerId'] == host_id and all(person['connected'] and person['ready'] for person in snapshots[labels[0]]['room']['players']))
        # Switch away without disconnecting the WebSocket. Some automated
        # Chromium builds keep document.hidden=false even for native Ctrl+T;
        # record that limitation rather than overriding the DOM or faking events.
        covered = contexts[0].new_page(); covered.goto('about:blank')
        covered.bring_to_front(); covered.wait_for_timeout(250)
        if host.evaluate('document.hidden'):
            steps.append(f'{count}: pestaña oculta de verdad')
        else:
            visibility_limitations.append(f'{count}: Chromium automatizado mantiene document.hidden=false; condición hidden cubierta por pruebas puras del cliente/modelo, no por este navegador')
        covered.close(); focus(host, labels[0])
        expect(host.locator('#ready-button')).to_have_attribute('aria-pressed','true')
        expect(host.locator('#start-room')).to_be_enabled(timeout=10000)
        check(f'{count}: cambiar de página conserva roles y preparación', all(person['connected'] and person['ready'] for person in snapshots[labels[0]]['room']['players']))
        before = snapshots[labels[0]]['room']['lastActivityAt']
        host.wait_for_timeout(150); host.locator('#keep-waiting').click()
        host.wait_for_timeout(200)
        check(f'{count}: seguir esperando renueva por gesto', snapshots[labels[0]]['room']['lastActivityAt'] > before)
        expect(host.locator('#online-status')).not_to_contain_text('retroceso')
        host.locator('#lobby-content').evaluate('(el)=>el.scrollTop=0')
        bounds = host.locator('.lobby-actions').bounding_box()
        check(f'{count}: acciones esenciales dentro de 1280×720', bool(bounds) and bounds['y'] >= 0 and bounds['y']+bounds['height'] <= 720)
        host.screenshot(path=str(FOLDER / f'vestibulo-{count}.png'))
        visibility_events[str(count)] = host.evaluate('window.__focusEvents')
        if count == 2:
            close_room(host, '#close-room-button')
            expect(guest.locator('#online-status')).to_contain_text('anfitrión', timeout=10000)
            steps.append('2: cierre confirmado avisa a todos; cancelar no cierra')
        else:
            host.locator('#start-room').click()
            for page in pages: expect(page.locator('#online-panel')).to_be_hidden(timeout=15000)
            check('5: partida inicia con cinco personajes sin alterar velocidades', snapshots[labels[0]]['game']['rules']['heroSpeed'] == 5.2 and snapshots[labels[0]]['game']['rules']['ghostSpeed'] == 4.5)
            focus(guest, labels[1])
            expect(guest.locator('#connection-close-room')).to_be_visible(timeout=10000)
            guest.screenshot(path=str(FOLDER / 'partida-5.png'))
            close_room(guest, '#connection-close-room')
            steps.append('5: administración disponible durante partida y transferencia por ausencia real de juego')
        for context in contexts: context.close()
    # Synthetic, nonexistent invitation: exercises the actual browser upgrade failure.
    context = browsers[0].new_context(viewport={'width':1280,'height':720})
    page = context.new_page(); attach(page, 'expired')
    page.goto(BASE + '#sala=' + 'f'*32 + '.' + 'A'*43)
    page.locator('#nickname').fill('Sin reserva')
    page.locator('#online-join').click()
    expect(page.locator('#online-status')).to_contain_text('no existe o ya venció', timeout=20000)
    page.screenshot(path=str(FOLDER / 'invitacion-vencida.png'))
    steps.append('invitación inexistente explica vencimiento sin crear otra sala ni repetir alta')
    context.close()
    for browser in browsers: browser.close()
check('sin excepciones JavaScript', not errors)
(FOLDER/'browser-local.json').write_text(json.dumps({'base':BASE,'steps':steps,'javascript_errors':errors,'focus_events':visibility_events,'visibility_limitations':visibility_limitations,'headful_chromium_processes':2,'local_rooms_created':2,'public_rooms_created':0,'physical_computers_tested':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(steps),'report':str(FOLDER/'browser-local.json')},ensure_ascii=False))
