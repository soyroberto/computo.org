import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../.build/shared/engine.js';
import { PROTOCOL_VERSION } from '../.build/shared/protocol.js';

class Events {
  handlers = new Map();
  addEventListener(type, fn) { const list = this.handlers.get(type) ?? []; list.push(fn); this.handlers.set(type, list); }
  fire(type, event = {}) { for (const fn of this.handlers.get(type) ?? []) fn({ preventDefault() {}, repeat: false, ...event }); }
}
class Element extends Events {
  textContent = ''; disabled = false; value = ''; required = false; dataset = {}; style = {}; children = []; attributes = new Map(); open = false;
  classes = new Set();
  classList = { toggle: (name, force) => { const active = force ?? !this.classes.has(name); if (active) this.classes.add(name); else this.classes.delete(name); return active; }, contains: name => this.classes.has(name) };
  constructor(id, document) { super(); this.id = id; this.document = document; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  focus() { this.document.activeElement = this; }
  matches(selector) { return this.tag === 'input' && selector.includes('input'); }
  querySelectorAll(selector) { return selector === '[data-character]' ? this.children : []; }
  querySelector(selector) { return selector === '[data-invitation-copy]' ? this.children.find(child => child.dataset.invitationCopy) ?? null : null; }
  append(child) { this.children.push(child); child.parent = this; }
  replaceChildren(...children) { this.children = children; }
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
    room: { phase: 'playing', createdAt: 0, startedAt: game ? 1000 : null, hostPlayerId: 'p1', players, roles: ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'].map(character => ({ character, playerId: character === 'miga' ? 'p2' : character === 'bruma' ? 'p1' : null, controller: character === 'miga' || character === 'bruma' ? 'human' : 'ai' })), pauseReasons: [], activeMs: 0, closure: null, winner: null },
    pause: { votes: [], used: 0, until: null }, usage: { messages: 1, messageLimit: 27000, activeMs: 0, activeLimitMs: 1200000, closesAt: 3600000 } };
}

test('main: individual sin red, vestíbulo seguro, controles de servidor, presencia y cierre cancelable', async () => {
  const old = new Map();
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
  const frames = []; let fetches = 0;
  install('document', document); install('window', window); install('location', location); install('history', { replaceState(_state, _title, url) { location.href = String(url); } });
  install('navigator', {}); install('requestAnimationFrame', fn => frames.push(fn)); install('WebSocket', Socket);
  install('fetch', async () => { fetches++; throw Error('Individual must not use fetch'); });
  try {
    await import(`../.build/src/main.js?client-test=${Date.now()}`);
    assert.equal(fetches, 0); assert.equal(Socket.instances.length, 0);
    el('play-button').click();
    let time = 1; for (let i = 0; i < 35; i++) { frames.shift()(time); time += 100; }
    assert.equal(el('connection-status').textContent, 'Individual · sin red');
    assert.equal(fetches, 0); assert.equal(Socket.instances.length, 0);
    window.fire('blur'); assert.ok(!el('pause-panel').classList.contains('hidden'));
    el('resume-button').click(); assert.ok(el('pause-panel').classList.contains('hidden'));
    el('menu-button').click(); el('join-room-button').click();
    assert.ok(!el('online-panel').classList.contains('hidden')); assert.equal(Socket.instances.length, 0);
    el('nickname').value = '<img src=x>'; el('invite-link').value = `${BASE}#sala=${roomId}.${invitation}`;
    el('online-join').click(); assert.equal(fetches, 0); assert.equal(Socket.instances.length, 1); assert.equal(el('nickname').disabled, true);
    const socket = Socket.instances[0]; socket.open();
    const lobby = snap(1); lobby.room.phase = 'lobby';
    socket.server({ type: 'welcome', playerId: 'p1', resumeSecret: 's'.repeat(43), snapshot: lobby });
    assert.deepEqual(socket.sent[0], { type: 'join', version: PROTOCOL_VERSION, invitation, nickname: '<img src=x>' });
    assert.ok(!el('online-lobby').classList.contains('hidden'));
    assert.equal(el('character-choices').children[0].disabled, true);
    assert.equal(el('character-choices').children[1].attributes.get('aria-pressed'), 'true');
    assert.ok(el('room-players').children.some(child => child.textContent.includes('<img src=x>')));
    assert.equal(el('start-room').disabled, true); assert.equal(el('ready-button').disabled, false);
    el('ready-button').click(); assert.equal(socket.sent.at(-1).type, 'ready'); assert.equal(el('ready-button').disabled, true);
    const ready = snap(2, null, true); ready.room.phase = 'lobby'; socket.server({ type: 'snapshot', snapshot: ready });
    assert.equal(el('ready-button').disabled, false); assert.equal(el('start-room').disabled, false);
    el('start-room').click(); assert.equal(socket.sent.at(-1).type, 'start');
    const game = createGame({ mode: 'online', seed: 912 }); game.phase = 'playing'; game.phaseMs = 0;
    socket.server({ type: 'snapshot', snapshot: snap(3, game, true) });
    assert.equal(el('own-character').textContent, 'Bruma'); assert.equal(document.activeElement, el('game'));
    document.fire('keydown', { key: 'ArrowLeft', target: el('game') }); assert.equal(socket.sent.at(-1).type, 'input'); assert.equal(socket.sent.at(-1).direction, 'left');
    frames.shift()(performance.now() + 100); assert.equal(el('score').textContent, '000000'); assert.equal(game.score, 0);
    el('pause-button').click(); assert.equal(socket.sent.at(-1).type, 'pause_request'); assert.ok(el('pause-panel').classList.contains('hidden')); assert.equal(game.phase, 'playing');
    el('help-button').click(); assert.equal(el('help-dialog').open, true); assert.ok(el('pause-panel').classList.contains('hidden')); el('help-done').click();
    document.focused = false; window.fire('blur'); assert.deepEqual({ ...socket.sent.at(-1), seq: 0 }, { type: 'presence', visible: false, seq: 0 });
    assert.ok(el('pause-panel').classList.contains('hidden'));
    document.hidden = true; document.fire('visibilitychange'); const absence = socket.sent.filter(m => m.type === 'presence' && m.visible === false).length; assert.equal(absence, 1);
    document.hidden = false; document.focused = true; window.fire('focus');
    // Presence may be paced behind the input/vote burst; allow the real queue one slot.
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(socket.sent.at(-1).type, 'presence'); assert.equal(socket.sent.at(-1).visible, true);
    socket.server({ type: 'error', code: 'LIMIT', fatal: true, message: 'El piloto alcanzó su límite.' });
    assert.equal(el('result-title').textContent, 'Sala cerrada · sin vencedor'); assert.equal(el('again-button').disabled, false);
    el('again-button').click(); assert.ok(!el('menu').classList.contains('hidden')); assert.equal(location.hash, '');
    assert.equal(Socket.instances.length, 1); assert.equal(storage.size, 0);
  } finally {
    for (const [name, descriptor] of old) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; }
  }
});
