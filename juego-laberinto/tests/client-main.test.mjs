import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../.build/shared/engine.js';
import { PROTOCOL_VERSION } from '../.build/shared/protocol.js';
import { canAdministerRoom, canRemovePlayer, lobbyReadiness, ownLobbyState, playerConnection, roomExpiry, roomPresence } from '../.build/src/lobby.js';

class Events {
  handlers = new Map();
  addEventListener(type, fn) { const list = this.handlers.get(type) ?? []; list.push(fn); this.handlers.set(type, list); }
  fire(type, event = {}) { for (const fn of this.handlers.get(type) ?? []) fn({ preventDefault() {}, repeat: false, ...event }); }
}
class Element extends Events {
  _textContent = ''; disabled = false; value = ''; required = false; dataset = {}; style = {}; children = []; attributes = new Map(); open = false;
  classes = new Set();
  classList = { toggle: (name, force) => { const active = force ?? !this.classes.has(name); if (active) this.classes.add(name); else this.classes.delete(name); return active; }, contains: name => this.classes.has(name) };
  constructor(id, document) { super(); this.id = id; this.document = document; }
  get textContent() { return this._textContent + this.children.map(child => child.textContent).join(''); }
  set textContent(value) { this._textContent = value; this.children = []; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  focus() { this.document.activeElement = this; }
  matches(selector) { return this.tag === 'input' && selector.includes('input'); }
  querySelectorAll(selector) {
    const key = { '[data-character]': 'character', '[data-remove-player]': 'removePlayer', '[data-invitation-copy]': 'invitationCopy' }[selector];
    return this.children.flatMap(child => [...(key && child.dataset[key] !== undefined ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  append(...children) { for (const child of children) { this.children.push(child); child.parent = this; } }
  replaceChildren(...children) { this._textContent = ''; this.children = []; this.append(...children); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
  select() { this.selected = true; }
  click() { if (!this.disabled) this.fire('click', { target: this }); }
  showModal() { this.open = true; }
  close() { this.open = false; }
  getContext() { return context; }
  set innerHTML(_value) { throw Error('The client must not render nicknames with innerHTML'); }
}
const context = new Proxy({}, { get: (_target, name) => name === 'createLinearGradient' || name === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
class Socket {
  static instances = [];
  readyState = 0; bufferedAmount = 0; sent = []; onopen = null; onmessage = null; onclose = null; onerror = null;
  constructor(url) { this.url = url; Socket.instances.push(this); }
  open() { this.readyState = 1; this.onopen?.({}); }
  server(message) { this.onmessage?.({ data: JSON.stringify(message) }); }
  send(data) { this.sent.push(data === 'ping' ? 'ping' : JSON.parse(data)); }
  close() { this.readyState = 3; this.onclose?.({}); }
}
const BASE = 'https://preview.example/prototipos/laberinto/';
const roomId = '0123456789abcdef0123456789abcdef';
const invitation = 'x'.repeat(43);
function snap(revision, game = null, ready = false) {
  const players = [{ playerId: 'p1', nickname: '<img src=x>', character: 'bruma', ready, connected: true, controller: 'human', disconnectedAt: null, reservationExpiresAt: null, reservationExpired: false }, { playerId: 'p2', nickname: 'Miga', character: 'miga', ready: true, connected: true, controller: 'human', disconnectedAt: null, reservationExpiresAt: null, reservationExpired: false }];
  return { version: PROTOCOL_VERSION, revision, epoch: 'e1', serverTime: 1000, game, matchId: game ? 1 : 0, ack: { p1: 0, p2: 0 }, events: [], restored: false,
    room: { phase: game ? 'playing' : 'lobby', createdAt: 0, startedAt: game ? 1000 : null, lastActivityAt: 1000, emptySince: null, expiresAt: 301000, expiryReason: 'lobby_inactive', hostPlayerId: 'p1', players, roles: ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'].map(character => ({ character, playerId: character === 'miga' ? 'p2' : character === 'bruma' ? 'p1' : null, controller: character === 'miga' || character === 'bruma' ? 'human' : 'ai' })), pauseReasons: [], activeMs: 0, closure: null, winner: null },
    pause: { votes: [], used: 0, until: null }, usage: { messages: 1, messageLimit: 27000, activeMs: 0, activeLimitMs: 1200000, closesAt: 3600000 } };
}
async function eventually(check) {
  for (let i = 0; i < 100; i++) { if (check()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
  assert.ok(check(), 'La acción debe atravesar la cola real del cliente');
}

test('vestíbulo siempre presente; en partida sólo cuenta la visibilidad, nunca el foco', () => {
  assert.equal(roomPresence(null, true), null);
  for (const hidden of [false, true]) {
    assert.equal(roomPresence(snap(1).room, hidden), true);
    assert.equal(roomPresence(snap(1, createGame()).room, hidden), !hidden);
  }
  assert.equal(roomPresence({ phase: 'closed', startedAt: null }, false), null);
  assert.equal(playerConnection({ connected: true }), 'conectado');
  assert.equal(playerConnection({ connected: true, present: false }), 'conectado · ausente de control');
  assert.equal(playerConnection({ connected: false, present: true }), 'ausente · sin conexión');
});

test('vestíbulo: causas independientes e indicadores propios, con o sin personaje', () => {
  const room = snap(1).room;
  room.players = [{ ...room.players[0], character: null, ready: false }];
  const blocked = lobbyReadiness(room, 'p1');
  assert.equal(blocked.canStart, false);
  assert.ok(blocked.blockers.some(text => text.includes('al menos 2')));
  assert.ok(blocked.blockers.some(text => text.includes('Falta Miga')));
  assert.ok(blocked.blockers.some(text => text.includes('fantasma humano')));
  assert.ok(blocked.blockers.some(text => text.includes('Sin personaje') && text.includes('(tú)')));
  assert.ok(blocked.blockers.some(text => text.includes('Sin preparar') && text.includes('(tú)')));
  assert.match(ownLobbyState(room, 'p1'), /sin personaje.*conectado.*sin preparar.*anfitrión/);
  assert.equal(lobbyReadiness(snap(2, null, true).room, 'p1').canStart, true);
  const absent = snap(3, null, true).room; absent.players[1].connected = false;
  assert.equal(lobbyReadiness(absent, 'p1').canStart, false);
  assert.ok(lobbyReadiness(absent, 'p1').blockers.some(text => text.includes('Personas ausentes: Miga')));
  absent.players[0].connected = false;
  assert.ok(lobbyReadiness(absent, 'p1').blockers.some(text => text.includes('anfitrión conectado')));
  assert.match(lobbyReadiness(snap(4).room, 'p2').hostMessage, /Sólo <img src=x> puede iniciar/);
});

test('vestíbulo: administración sólo por anfitrión conectado; retiro sólo de otra persona ausente antes de iniciar', () => {
  const room = snap(1).room; const target = room.players[1];
  assert.equal(canAdministerRoom(room, 'p1', true), true);
  assert.equal(canAdministerRoom(room, 'p2', true), false);
  assert.equal(canAdministerRoom(room, 'p1', false), false);
  assert.equal(canRemovePlayer(room, 'p1', target, true), false);
  target.connected = false;
  assert.equal(canRemovePlayer(room, 'p1', target, true), true);
  assert.equal(canRemovePlayer(room, 'p2', room.players[0], true), false);
  assert.equal(canRemovePlayer(room, 'p1', room.players[0], true), false);
  room.players[0].connected = false;
  assert.equal(canAdministerRoom(room, 'p1', true), false);
  room.players[0].connected = true; room.startedAt = 1;
  assert.equal(canRemovePlayer(room, 'p1', target, true), false);
  room.phase = 'playing';
  assert.equal(canAdministerRoom(room, 'p1', true), true);
  assert.equal(canRemovePlayer(room, 'p1', target, true), false);
});

test('vestíbulo: reloj de servidor más tiempo monótono, aviso final, razones y cero sin cierre local', () => {
  const expiry = { expiresAt: 301000, expiryReason: 'lobby_inactive' };
  assert.deepEqual(roomExpiry(expiry, 1000, 100, 100), { text: 'Inactividad del vestíbulo (5 min) · 5:00', warning: '', urgent: false, seconds: 300 });
  assert.equal(roomExpiry(expiry, 1000, 100, 240099).urgent, false);
  assert.equal(roomExpiry(expiry, 1000, 100, 240100).urgent, true);
  assert.equal(roomExpiry(expiry, 1000, 100, 241100).seconds, 59);
  assert.equal(roomExpiry(expiry, 1000, 100, 999999).seconds, 0);
  assert.match(roomExpiry(expiry, 1000, 100, 999999).warning, /confirmación del servidor/);
  assert.equal(roomExpiry(expiry, 1000, 100, 0).seconds, 300);
  assert.match(roomExpiry({ expiresAt: 121000, expiryReason: 'room_empty' }, 1000, 0, 0).text, /sin personas conectadas \(2 min\).*2:00/);
  assert.match(roomExpiry({ expiresAt: 901000, expiryReason: 'lobby_expired' }, 1000, 0, 0).text, /Máximo del vestíbulo \(15 min\).*15:00/);
  assert.equal(roomExpiry({}, 1000, 0, 0), null);
});

test('main: individual sin red y UI real de presencia, personas, espera explícita, administración y cierre confirmado', async () => {
  const old = new Map(); Socket.instances = [];
  const install = (name, value) => { old.set(name, Object.getOwnPropertyDescriptor(globalThis, name)); Object.defineProperty(globalThis, name, { configurable: true, writable: true, value }); };
  const document = new Events(); document.hidden = false; document.focused = true; document.activeElement = null; document.hasFocus = () => document.focused; document.fullscreenEnabled = false;
  const elements = new Map(); const el = id => { if (!elements.has(id)) elements.set(id, new Element(id, document)); return elements.get(id); };
  document.getElementById = el; document.createElement = tag => { const node = new Element('', document); node.tag = tag; return node; };
  for (const id of ['nickname', 'invite-link', 'volume']) el(id).tag = 'input';
  el('difficulty').value = 'normal'; el('volume').value = '45';
  for (const character of ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']) { const button = new Element(character, document); button.dataset.character = character; el('character-choices').append(button); }
  const window = new Events(); window.matchMedia = () => ({ matches: true, addEventListener() {} }); window.devicePixelRatio = 1;
  const storage = new Map(); window.sessionStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const location = { href: BASE, get hash() { return new URL(this.href).hash; } };
  const frames = []; let fetches = 0; let clock = 1000;
  install('document', document); install('window', window); install('location', location); install('history', { replaceState(_state, _title, url) { location.href = String(url); } });
  install('navigator', {}); install('requestAnimationFrame', fn => frames.push(fn)); install('WebSocket', Socket); install('performance', { now: () => clock });
  install('fetch', async () => { fetches++; throw Error('Individual must not use fetch'); });
  try {
    await import(`../.build/src/main.js?client-test=${Date.now()}`);
    assert.equal(fetches, 0); assert.equal(Socket.instances.length, 0);
    el('play-button').click();
    for (let i = 0; i < 35; i++) { clock += 100; frames.shift()(clock); }
    assert.equal(el('connection-status').textContent, 'Individual · sin red');
    assert.equal(fetches, 0); assert.equal(Socket.instances.length, 0);
    window.fire('blur'); assert.ok(!el('pause-panel').classList.contains('hidden'));
    el('resume-button').click(); assert.ok(el('pause-panel').classList.contains('hidden'));
    el('menu-button').click(); el('join-room-button').click();
    assert.ok(!el('online-panel').classList.contains('hidden')); assert.equal(Socket.instances.length, 0);
    el('nickname').value = '<img src=x>'; el('invite-link').value = `${BASE}#sala=${roomId}.${invitation}`;
    el('online-join').click(); assert.equal(fetches, 0); assert.equal(Socket.instances.length, 1); assert.equal(el('nickname').disabled, true);
    const socket = Socket.instances[0]; socket.open();
    // Identity arrives before snapshot in the actual OnlineClient. Being hidden here must never send false.
    document.hidden = true; document.focused = false;
    socket.server({ type: 'welcome', playerId: 'p1', resumeSecret: 's'.repeat(43), snapshot: snap(1) });
    assert.deepEqual(socket.sent[0], { type: 'join', version: PROTOCOL_VERSION, invitation, nickname: '<img src=x>' });
    assert.deepEqual(socket.sent.filter(message => message.type === 'presence').map(message => message.visible), [true]);
    assert.ok(!el('online-lobby').classList.contains('hidden'));
    assert.equal(el('character-choices').children[0].disabled, true);
    assert.equal(el('character-choices').children[1].attributes.get('aria-pressed'), 'true');
    assert.equal(el('room-players').children.length, 2);
    assert.match(el('room-players').textContent, /<img src=x> \(tú\).*anfitrión.*Bruma.*conectado.*sin preparar/);
    assert.match(el('room-info').textContent, /2\/5 plazas registradas · 2 conectadas · 1 preparadas/);
    assert.equal(el('start-room').disabled, true); assert.equal(el('ready-button').disabled, false);
    const presenceCount = socket.sent.length;
    window.fire('blur'); document.fire('visibilitychange'); window.fire('focus');
    assert.equal(socket.sent.length, presenceCount);
    el('ready-button').click(); assert.equal(socket.sent.at(-1).type, 'ready'); assert.equal(el('ready-button').disabled, true);
    let revision = 1;
    const publish = (options = {}) => {
      const next = snap(++revision, options.game ?? null, true); next.epoch = options.epoch ?? 'e2'; next.restored = options.restored ?? false;
      if (options.modify) options.modify(next);
      socket.server({ type: 'snapshot', snapshot: next }); return next;
    };
    publish({ restored: true });
    assert.doesNotMatch(el('online-status').textContent, /retroceso/);
    assert.doesNotMatch(el('connection-status').textContent, /retroceso/);
    assert.equal(el('ready-button').attributes.get('aria-pressed'), 'true'); assert.equal(el('start-room').disabled, false);
    assert.match(el('own-lobby-state').textContent, /Bruma.*conectado.*preparado.*anfitrión/);
    const absent = next => next.room.players.push({ ...next.room.players[0], playerId: 'p3', nickname: 'Sin rol', character: null, connected: false, ready: false });
    publish({ restored: true, modify: absent });
    assert.equal(el('room-players').children.length, 3);
    assert.match(el('room-players').textContent, /Sin rol.*sin personaje.*ausente.*sin preparar/);
    assert.match(el('start-requirements').textContent, /Sin personaje: Sin rol/);
    assert.match(el('start-requirements').textContent, /Sin preparar: Sin rol/);
    assert.match(el('start-requirements').textContent, /Personas ausentes: Sin rol/);
    let remove = el('room-players').querySelector('[data-remove-player]'); assert.equal(remove.dataset.removePlayer, 'p3');
    el('copy-invite').click();
    const copied = el('lobby-content').querySelector('[data-invitation-copy]'); assert.ok(copied); assert.equal(copied.value, `${BASE}#sala=${roomId}.${invitation}`);
    publish({ modify: absent }); assert.equal(el('lobby-content').querySelector('[data-invitation-copy]'), copied);
    el('close-room-button').click(); assert.equal(el('close-room-dialog').open, true); assert.equal(document.activeElement, el('cancel-close-room'));
    el('cancel-close-room').click(); assert.equal(el('close-room-dialog').open, false); assert.equal(socket.sent.some(message => message.type === 'close_room'), false);
    assert.equal(socket.sent.some(message => message.type === 'keep_waiting'), false);
    el('keep-waiting').click(); await eventually(() => socket.sent.at(-1).type === 'keep_waiting');
    assert.equal(el('keep-waiting').disabled, true);
    publish({ modify: absent }); assert.equal(el('keep-waiting').disabled, false);
    assert.match(el('room-countdown').textContent, /Inactividad.*5:00/);
    const beforeTimer = socket.sent.length;
    clock += 241000; frames.shift()(clock);
    assert.match(el('room-countdown').textContent, /0:59/); assert.match(el('room-expiry-warning').textContent, /Último minuto/);
    assert.ok(el('room-expiry').classList.contains('urgent'));
    clock += 60000; frames.shift()(clock);
    assert.match(el('room-countdown').textContent, /0:00/); assert.match(el('room-expiry-warning').textContent, /confirmación del servidor/);
    assert.equal(socket.sent.length, beforeTimer); assert.ok(!el('online-lobby').classList.contains('hidden'));
    // A detached old button must re-check the latest authoritative target, not remove a returned participant.
    publish({ modify: next => { absent(next); next.room.players[2].connected = true; } });
    assert.equal(el('room-players').querySelector('[data-remove-player]'), null);
    const beforeStale = socket.sent.length; remove.click(); assert.equal(socket.sent.length, beforeStale);
    publish({ modify: absent }); remove = el('room-players').querySelector('[data-remove-player]'); remove.click();
    await eventually(() => socket.sent.at(-1).type === 'remove_player'); assert.equal(socket.sent.at(-1).playerId, 'p3');
    publish({ modify: next => { absent(next); next.room.hostPlayerId = 'p2'; } });
    assert.ok(el('close-room-button').classList.contains('hidden')); assert.equal(el('room-players').querySelector('[data-remove-player]'), null);
    assert.match(el('host-instruction').textContent, /Sólo Miga puede iniciar/);
    el('close-room-button').fire('click'); assert.equal(el('close-room-dialog').open, false);
    publish(); assert.equal(el('start-room').disabled, false);
    document.hidden = false; document.focused = true; window.fire('focus');
    el('start-room').click(); await eventually(() => socket.sent.at(-1).type === 'start');
    const game = createGame({ mode: 'online', seed: 912 }); game.phase = 'playing'; game.phaseMs = 0;
    publish({ game });
    assert.equal(el('own-character').textContent, 'Bruma'); assert.equal(document.activeElement, el('game'));
    assert.ok(el('keep-waiting').classList.contains('hidden')); assert.ok(!el('connection-close-room').classList.contains('hidden'));
    document.fire('keydown', { key: 'ArrowLeft', target: el('game') }); await eventually(() => socket.sent.at(-1).type === 'input'); assert.equal(socket.sent.at(-1).direction, 'left');
    clock += 100; frames.shift()(clock); assert.equal(el('score').textContent, '000000'); assert.equal(game.score, 0);
    el('pause-button').click(); await eventually(() => socket.sent.at(-1).type === 'pause_request'); assert.ok(el('pause-panel').classList.contains('hidden')); assert.equal(game.phase, 'playing');
    el('help-button').click(); assert.equal(el('help-dialog').open, true); assert.ok(el('pause-panel').classList.contains('hidden')); el('help-done').click();
    const beforeBlur = socket.sent.length;
    document.focused = false; window.fire('blur'); assert.equal(socket.sent.length, beforeBlur);
    assert.ok(el('pause-panel').classList.contains('hidden'));
    document.hidden = true; document.fire('visibilitychange');
    await eventually(() => socket.sent.at(-1).type === 'presence' && socket.sent.at(-1).visible === false);
    const absence = socket.sent.filter(message => message.type === 'presence' && message.visible === false).length; assert.equal(absence, 1);
    document.hidden = false; document.focused = true; window.fire('focus');
    await eventually(() => socket.sent.at(-1).type === 'presence' && socket.sent.at(-1).visible === true);
    publish({ game, restored: true, epoch: 'e3' });
    assert.match(el('connection-status').textContent, /retroceso de la partida/);
    el('connection-close-room').click(); assert.equal(el('close-room-dialog').open, true);
    const beforeDialogInput = socket.sent.length; document.fire('keydown', { key: 'ArrowRight', target: el('game') }); assert.equal(socket.sent.length, beforeDialogInput);
    el('cancel-close-room').click(); assert.equal(socket.sent.some(message => message.type === 'close_room'), false);
    el('connection-close-room').click(); el('confirm-close-room').click();
    await eventually(() => socket.sent.at(-1).type === 'close_room'); assert.equal(el('close-room-dialog').open, false);
    socket.server({ type: 'closed', code: 'HOST_CLOSED', message: 'El anfitrión cerró la sala para todos.' });
    assert.equal(el('result-title').textContent, 'Sala cerrada · sin vencedor'); assert.equal(el('again-button').disabled, false);
    assert.match(el('result-copy').textContent, /El anfitrión cerró/);
    assert.equal(el('menu-button').classList.contains('hidden'), true);
    assert.match(el('result-notice').textContent, /revancha ya no está disponible/);
    el('again-button').click(); assert.ok(!el('menu').classList.contains('hidden')); assert.equal(location.hash, '');
    assert.equal(Socket.instances.length, 1); assert.equal(storage.size, 0); assert.equal(fetches, 0);
  } finally {
    el('menu-button').click();
    for (const [name, descriptor] of old) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; }
  }
});
