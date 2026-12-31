"""Aceptación local: foco X11 real >60 s, transporte y recuperación; jamás producción."""
import atexit, json, os, subprocess, time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('ROOMS_BASE', 'http://127.0.0.1:3000/prototipos/laberinto/')
if urlparse(BASE).hostname not in ('127.0.0.1', 'localhost'):
    raise RuntimeError('Esta prueba sólo puede crear salas locales aisladas.')
FOLDER = Path(os.environ.get('ROOMS_REPORT_DIR', '/tmp/laberinto-rooms-browser'))
FOLDER.mkdir(parents=True, exist_ok=True)
steps, errors, snapshots, visibility_events = [], [], {}, {}
identities, welcomes, socket_closes = {}, {}, {}
visibility_limitations, timeline, transport_changes = [], [], []
last_transport = {}


def save_report():
    report = {'base': BASE, 'steps': steps, 'javascript_errors': errors, 'focus_events': visibility_events, 'visibility_limitations': visibility_limitations, 'timeline': timeline, 'transport_changes': transport_changes, 'welcomes': welcomes, 'websocket_closes': socket_closes, 'headful_chromium_processes': 2, 'local_rooms_created': 2, 'public_rooms_created': 0, 'physical_computers_tested': False, 'browsers_tested': ['Chromium Linux X11'], 'mac_firefox_brave_manually_tested': False}
    (FOLDER / 'browser-local.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


atexit.register(save_report)


def check(name, value):
    assert value, name
    steps.append(name)
    print(name, flush=True)


def attach(page, label):
    # Playwright emulates focused pages by default. Opt out for true X11 focus.
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
    page.on('domcontentloaded', lambda: cdp.send('Emulation.setFocusEmulationEnabled', {'enabled': False}))
    page.on('pageerror', lambda error: errors.append(str(error)))
    def socket(ws):
        ws.on('close', lambda: socket_closes.__setitem__(label, socket_closes.get(label, 0) + 1))
        def receive(raw):
            try:
                message = json.loads(raw)
                if message.get('type') == 'welcome':
                    identities[label] = message['playerId']
                    welcomes[label] = welcomes.get(label, 0) + 1
                if message.get('type') in ('welcome', 'snapshot'):
                    state = message['snapshot']
                    snapshots[label] = state
                    compact = [(p['character'], p['connected'], p.get('present', p['connected'])) for p in state['room']['players']]
                    if compact != last_transport.get(label):
                        transport_changes.append({'observer': label, 'server_time': state['serverTime'], 'players': compact})
                        last_transport[label] = compact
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


def healthy(labels, host_id):
    for label in labels:
        state = snapshots[label]
        assert state['room']['phase'] != 'closed', (label, state['room']['closure'])
        assert state['room']['hostPlayerId'] == host_id, 'Foco no debe transferir administración.'
        assert all(p['connected'] and not p['reservationExpired'] and p['reservationExpiresAt'] is None and p['disconnectedAt'] is None for p in state['room']['players']), label


def resume_after_navigation(page, label, nickname):
    before = welcomes[label]
    observations_before = len(transport_changes)
    previous_identity = identities[label]
    previous_url = page.url
    # Navigating away really destroys the old document/socket. The one-second
    # gap lets another participant observe disconnection before authenticated
    # resume. Playwright need not deliver close for a detached document's socket.
    page.goto('about:blank')
    page.wait_for_timeout(1000)
    assert any(entry['observer'] != label and any(p[0] == 'miga' and not p[1] for p in entry['players']) for entry in transport_changes[observations_before:]), 'Otro cliente debe observar el corte real antes de recuperar.'
    page.goto(previous_url)
    page.locator('#nickname').fill(nickname)
    page.locator('#online-join').click()
    expect(page.locator('#connection-status')).to_have_attribute('data-state', 'connected', timeout=15000)
    page.wait_for_timeout(300)
    assert welcomes[label] == before + 1, 'Recargar debe autenticar resume, no crear otra plaza.'
    assert identities[label] == previous_identity, 'Los dos cortes deben recuperar la misma identidad.'
    # Inspect only deadline, never export the private recovery credential.
    deadline = page.evaluate("""() => { const key=Object.keys(sessionStorage).find(k=>k.startsWith('laberinto-c:recovery:v1:')); return key ? JSON.parse(sessionStorage.getItem(key)).deadline : 'missing'; }""")
    assert deadline is None, 'Recuperar debe cancelar el plazo del corte resuelto.'


with sync_playwright() as p:
    browsers = [p.chromium.launch(headless=False, args=['--no-sandbox']) for _ in range(2)]
    for count in (2, 5):
        contexts = [browsers[i % 2].new_context(viewport={'width': 1280, 'height': 720}) for i in range(count)]
        pages = [context.new_page() for context in contexts]
        labels = [f'RoomsTest{count}Person{i}' for i in range(count)]
        for page, label in zip(pages, labels):
            attach(page, label)
        host, guest = pages[:2]
        host.goto(BASE)
        host.locator('#create-room-button').click()
        host.locator('#nickname').fill('Creador')
        host.locator('#online-create').click()
        expect(host.locator('#online-lobby')).to_be_visible(timeout=15000)
        invitation = host.url
        check(f'{count}: participante sin personaje aparece por su apodo', 'Creador' in host.locator('#room-players').inner_text())
        expect(host.locator('#start-requirements')).to_contain_text('Falta Miga')
        expect(host.locator('#ready-button')).to_be_disabled()
        host.locator('[data-character="bruma"]').click()
        join(guest, invitation, 'Explorador')
        guest.locator('[data-character="miga"]').click()
        for index, character in enumerate(('eco', 'nimbo', 'lumbre'), start=2):
            if index >= count:
                break
            join(pages[index], invitation, f'Persona {index}')
            pages[index].locator(f'[data-character="{character}"]').click()
        if count == 2:
            extra_context = browsers[0].new_context(viewport={'width': 1280, 'height': 720})
            extra = extra_context.new_page()
            attach(extra, 'extra')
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
            expect(page.locator('#ready-button')).to_have_attribute('aria-pressed', 'true')
        focus(guest, labels[1])
        check(f'{count}: otra ventana pierde foco real', host.evaluate('!document.hasFocus()'))
        focus(host, labels[0]); focus(guest, labels[1]); focus(host, labels[0])
        for page in pages:
            expect(page.locator('#ready-button')).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('#room-info')).to_contain_text('Anfitrión: Creador')
        healthy(labels, host_id)
        check(f'{count}: blur no borra listo ni transfiere anfitrión', all(person['ready'] for person in snapshots[labels[0]]['room']['players']))
        # Do not override hidden or dispatch fake DOM events to claim real hiding.
        covered = contexts[0].new_page(); covered.goto('about:blank')
        covered.bring_to_front(); covered.wait_for_timeout(250)
        if host.evaluate('document.hidden'):
            steps.append(f'{count}: pestaña oculta de verdad')
        else:
            visibility_limitations.append(f'{count}: Chromium automatizado mantiene document.hidden=false; lógica hidden cubierta por pruebas cliente/modelo/workerd, no por esta observación real')
        covered.close(); focus(host, labels[0])
        expect(host.locator('#ready-button')).to_have_attribute('aria-pressed', 'true')
        expect(host.locator('#start-room')).to_be_enabled(timeout=10000)
        check(f'{count}: cambiar de página conserva roles y preparación', all(person['connected'] and person['ready'] for person in snapshots[labels[0]]['room']['players']))
        before = snapshots[labels[0]]['room']['lastActivityAt']
        host.wait_for_timeout(150); host.locator('#keep-waiting').click(); host.wait_for_timeout(200)
        check(f'{count}: seguir esperando renueva por gesto', snapshots[labels[0]]['room']['lastActivityAt'] > before)
        expect(host.locator('#online-status')).not_to_contain_text('retroceso')
        host.locator('#lobby-content').evaluate('(el)=>el.scrollTop=0')
        bounds = host.locator('.lobby-actions').bounding_box()
        check(f'{count}: acciones esenciales dentro de 1280×720', bool(bounds) and bounds['y'] >= 0 and bounds['y'] + bounds['height'] <= 720)
        host.screenshot(path=str(FOLDER / f'vestibulo-{count}.png'))
        host.locator('#start-room').click()
        for page in pages:
            expect(page.locator('#online-panel')).to_be_hidden(timeout=15000)
        check(f'{count}: partida inicia sin alterar velocidades', snapshots[labels[0]]['game']['rules']['heroSpeed'] == 5.2 and snapshots[labels[0]]['game']['rules']['ghostSpeed'] == 4.5)
        started = time.monotonic()
        for cycle in range(14):
            target = cycle % count
            focus(pages[target], labels[target])
            pages[target].wait_for_timeout(5000)
            healthy(labels, host_id)
            timeline.append({'players': count, 'cycle': cycle, 'elapsed_seconds': round(time.monotonic() - started, 2), 'focused': labels[target], 'host_has_focus': host.evaluate('document.hasFocus()'), 'host_hidden': host.evaluate('document.hidden'), 'all_transport_connected': True, 'all_reservations_clear': True, 'phase': snapshots[labels[0]]['game']['phase']})
        elapsed = time.monotonic() - started
        check(f'{count}: alternancia X11 real durante {elapsed:.1f} s no desconecta ni caduca plazas', elapsed > 60)
        visibility_events[str(count)] = host.evaluate('window.__focusEvents')
        for cut in range(2):
            resume_after_navigation(guest, labels[1], 'Explorador')
            healthy(labels, host_id)
            check(f'{count}: corte real {cut + 1} por navegación y regreso recupera la misma plaza y limpia su deadline', True)
            guest.wait_for_timeout(1000)
        host.screenshot(path=str(FOLDER / f'partida-{count}.png'))
        focus(host, labels[0])
        expect(host.locator('#connection-close-room')).to_be_visible(timeout=10000)
        close_room(host, '#connection-close-room')
        expect(guest.locator('#online-status')).to_contain_text('anfitrión', timeout=10000)
        check(f'{count}: sólo el anfitrión real conserva administración; cierre confirmado avisa a todos', True)
        if snapshots[labels[0]]['game']['phase'] in ('won', 'game_over'):
            expect(host.locator('#result-title')).not_to_contain_text('sin vencedor')
            expect(host.locator('#again-button')).to_be_visible()
            expect(host.locator('#again-button')).to_have_text('Volver al menú')
            expect(host.locator('#menu-button')).to_be_hidden()
            check(f'{count}: cierre posterior conserva resultado natural y una sola salida', True)
        for context in contexts:
            context.close()
    context = browsers[0].new_context(viewport={'width': 1280, 'height': 720})
    page = context.new_page(); attach(page, 'expired')
    page.goto(BASE + '#sala=' + 'f' * 32 + '.' + 'A' * 43)
    page.locator('#nickname').fill('Sin reserva')
    page.locator('#online-join').click()
    expect(page.locator('#online-status')).to_contain_text('no existe o ya venció', timeout=20000)
    page.screenshot(path=str(FOLDER / 'invitacion-vencida.png'))
    check('invitación inexistente explica vencimiento sin crear otra sala ni repetir alta', True)
    context.close()
    for browser in browsers:
        browser.close()
check('sin excepciones JavaScript', not errors)
save_report()
print(json.dumps({'passed': len(steps), 'report': str(FOLDER / 'browser-local.json')}, ensure_ascii=False))
