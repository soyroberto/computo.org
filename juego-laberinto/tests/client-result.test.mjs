import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../.build/shared/engine.js';
import { PROTOCOL_VERSION } from '../.build/shared/protocol.js';

class Events {
  handlers = new Map();
  addEventListener(type, fn) { const handlers = this.handlers.get(type) ?? []; handlers.push(fn); this.handlers.set(type, handlers); }
  fire(type, event = {}) { for (const fn of this.handlers.get(type) ?? []) fn({ preventDefault() {}, repeat: false, ...event }); }
}
const context = new Proxy({}, { get: (_target, name) => /create.*Gradient/.test(String(name)) ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
class Element extends Events {
  _textContent = ''; disabled = false; value = ''; dataset = {}; style = {}; children = []; attributes = new Map(); open = false; classes = new Set();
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
  click() { if (!this.disabled && !this.classes.has('hidden')) this.fire('click', { target: this }); }
  showModal() { this.open = true; }
  close() { this.open = false; }
  getContext() { return context; }
  set innerHTML(_value) { throw Error('No se permite HTML de participantes'); }
}
const BASE = 'https://preview.example/prototipos/laberinto/';
const invitation = `${BASE}#sala=${'a'.repeat(32)}.${'x'.repeat(43)}`;
function game(phase = 'playing') {
  const state = createGame({ mode: 'online', seed: 912 });
  state.phase = phase; state.phaseMs = 0; state.score = phase === 'playing' ? 120 : 2120;
  state.lives = phase === 'game_over' ? 0 : 2;
  return state;
}
function snapshot(revision, state = game(), matchId = 1) {
  const players = [
    { playerId: 'p1', nickname: 'Bruma', character: 'bruma', ready: true, connected: true, present: true, absentSince: null, controller: 'human', disconnectedAt: null, reservationExpiresAt: null, reservationExpired: false },
    { playerId: 'p2', nickname: 'Miga', character: 'miga', ready: true, connected: true, present: true, absentSince: null, controller: 'human', disconnectedAt: null, reservationExpiresAt: null, reservationExpired: false },
  ];
  return { version: PROTOCOL_VERSION, revision, epoch: 'epoch1', serverTime: 1000, game: state, matchId, ack: { p1: 0, p2: 0 }, events: [], restored: false,
    room: { phase: state ? 'playing' : 'lobby', createdAt: 0, startedAt: state ? 1000 : null, lastActivityAt: 1000, emptySince: null, expiresAt: 3601000, expiryReason: 'room_expired', hostPlayerId: 'p1', players, roles: ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'].map(character => ({ character, playerId: character === 'miga' ? 'p2' : character === 'bruma' ? 'p1' : null, controller: character === 'miga' || character === 'bruma' ? 'human' : 'ai' })), pauseReasons: [], activeMs: 0, closure: null, winner: null },
    pause: { votes: [], used: 0, until: null }, usage: { messages: 1, messageLimit: 27000, activeMs: 0, activeLimitMs: 1200000, closesAt: 3601000 } };
}
let serial = 0;
async function client(initial) {
  const originals = new Map();
  const install = (name, value) => { originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name)); Object.defineProperty(globalThis, name, { configurable: true, writable: true, value }); };
  let clock = 1000, timerId = 0;
  const timers = new Map();
  const setTimer = (fn, delay = 0) => { const id = ++timerId; timers.set(id, { fn, at: clock + Math.max(0, delay) }); return id; };
  const advance = duration => {
    const until = clock + duration;
    for (let steps = 0; steps < 10000; steps++) {
      const next = [...timers].filter(([, timer]) => timer.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) { clock = until; return; }
      clock = next[1].at; timers.delete(next[0]); next[1].fn();
    }
    throw Error('Demasiados temporizadores en la prueba');
  };
  const document = new Events(); document.hidden = false; document.activeElement = null; document.fullscreenEnabled = false;
  document.hasFocus = () => { throw Error('La presencia online nunca debe consultar hasFocus'); };
  const elements = new Map();
  const el = id => { if (!elements.has(id)) elements.set(id, new Element(id, document)); return elements.get(id); };
  document.getElementById = el; document.createElement = tag => { const node = new Element('', document); node.tag = tag; return node; };
  for (const id of ['nickname', 'invite-link', 'volume']) el(id).tag = 'input';
  el('difficulty').value = 'normal'; el('volume').value = '45';
  for (const character of ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']) { const node = new Element(character, document); node.dataset.character = character; el('character-choices').append(node); }
  const window = new Events(); window.matchMedia = () => ({ matches: true, addEventListener() {} }); window.devicePixelRatio = 1;
  const storage = new Map(); window.sessionStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const location = { href: BASE, get hash() { return new URL(this.href).hash; } };
  const sockets = [];
  class Socket {
    readyState = 0; bufferedAmount = 0; sent = [];
    constructor(url) { this.url = url; sockets.push(this); }
    open() { this.readyState = 1; this.onopen?.({}); }
    server(data) { this.onmessage?.({ data: JSON.stringify(data) }); }
    send(data) { this.sent.push(data === 'ping' ? 'ping' : JSON.parse(data)); if (data === 'ping') setTimer(() => this.onmessage?.({ data: 'pong' }), 1); }
    close() { this.readyState = 3; this.onclose?.({}); }
  }
  const frames = [];
  const NativeDate = Date;
  class ClockDate extends NativeDate { static now() { return clock; } }
  for (const [name, value] of Object.entries({ document, window, location, history: { replaceState(_s, _t, url) { location.href = String(url); } }, navigator: {}, WebSocket: Socket, Date: ClockDate, performance: { now: () => clock }, setTimeout: setTimer, clearTimeout: id => timers.delete(id), requestAnimationFrame: fn => frames.push(fn), fetch: () => { throw Error('La prueba no debe usar red ni producción'); } })) install(name, value);
  try {
    await import(`../.build/src/main.js?result-test=${++serial}`);
    el('join-room-button').click(); el('nickname').value = 'Bruma'; el('invite-link').value = invitation; el('online-join').click();
    const socket = sockets[0]; socket.open(); socket.server({ type: 'welcome', playerId: 'p1', resumeSecret: 's'.repeat(43), snapshot: initial });
    const publish = next => sockets.at(-1).server({ type: 'snapshot', snapshot: next });
    const readResult = () => ({ title: el('result-title').textContent, copy: el('result-copy').textContent, score: el('result-score').textContent, lives: el('lives').textContent });
    const dispose = () => {
      el('menu-button').fire('click');
      assert.equal(timers.size, 0, 'Salir elimina los temporizadores reales de OnlineClient');
      for (const [name, descriptor] of originals) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; }
    };
    return { el, document, window, socket, sockets, advance, publish, readResult, dispose, location, frame() { frames.shift()?.(clock); } };
  } catch (error) {
    for (const [name, descriptor] of originals) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; }
    throw error;
  }
}
function soleMenuExit(ui) {
  assert.equal(ui.el('again-button').textContent, 'Volver al menú');
  assert.equal(ui.el('again-button').disabled, false);
  assert.equal(ui.el('menu-button').classList.contains('hidden'), true);
  assert.equal(ui.el('menu-button').attributes.get('aria-hidden'), 'true');
  const before = ui.socket.sent.filter(message => message.type === 'rematch').length;
  ui.el('again-button').click();
  assert.equal(ui.el('menu').classList.contains('hidden'), false);
  assert.equal(ui.location.hash, '');
  assert.equal(ui.socket.sent.filter(message => message.type === 'rematch').length, before);
}

for (const phase of ['won', 'game_over']) for (const failure of ['error', 'closed', 'snapshotclosed']) {
  test(`resultado ${phase} conservado tras ${failure}; aviso aparte y una sola salida`, async () => {
    const ui = await client(snapshot(1, game(phase)));
    try {
      const before = ui.readResult();
      assert.equal(before.title, phase === 'game_over' ? '¡Tu equipo gana!' : 'Una buena partida. ¿Revancha?');
      assert.equal(ui.el('result-panel').classList.contains('hidden'), false);
      if (failure === 'error') ui.socket.server({ type: 'error', code: 'RESUME_EXPIRED', message: 'La plaza venció.', fatal: true });
      else if (failure === 'closed') ui.socket.server({ type: 'closed', code: 'HOST_CLOSED', message: 'El anfitrión cerró la sala.' });
      else {
        // Closure can discard or regress game data. Neither is a new match.
        const closed = snapshot(2, phase === 'won' ? null : game('playing'));
        closed.room.phase = 'closed'; closed.room.closure = { reason: 'host_closed', at: 2000 };
        ui.publish(closed);
      }
      ui.frame();
      assert.deepEqual(ui.readResult(), before, 'Título, ganador, explicación, puntos y vidas confirmados no cambian');
      assert.match(ui.el('result-notice').textContent, /revancha ya no está disponible/);
      assert.doesNotMatch(ui.el('result-title').textContent, /sin vencedor|cerrada/);
      assert.equal(ui.el('connection-status').dataset.failureScope, failure === 'error' ? 'player' : 'room');
      soleMenuExit(ui);
    } finally { ui.dispose(); }
  });
}

test('error de plaza en sala que sigue jugando no anuncia cierre global ni inventa resultado', async () => {
  const ui = await client(snapshot(1));
  try {
    ui.socket.server({ type: 'error', code: 'PLAYER_REMOVED', message: 'Tu plaza ya no está disponible.', fatal: true });
    assert.match(ui.el('result-title').textContent, /^Tu plaza/);
    assert.match(ui.el('result-copy').textContent, /No hay un resultado confirmado/);
    assert.doesNotMatch(ui.el('result-title').textContent, /Sala cerrada|gana|sin vencedor/);
    assert.equal(ui.el('connection-status').dataset.failureCode, 'PLAYER_REMOVED');
    soleMenuExit(ui);
  } finally { ui.dispose(); }
});

test('error terminal local muestra conexión interrumpida, no cierre ni victoria', async () => {
  const ui = await client(snapshot(1));
  try {
    ui.socket.onmessage({ data: '{mensaje inválido' });
    assert.equal(ui.el('result-title').textContent, 'Conexión interrumpida');
    assert.match(ui.el('result-copy').textContent, /No hay un resultado confirmado/);
    assert.doesNotMatch(ui.el('result-title').textContent, /cerrada|gana|sin vencedor/);
    soleMenuExit(ui);
  } finally { ui.dispose(); }
});

for (const phase of ['playing', 'game_over']) {
  test(`reconexión temporal durante ${phase} no inventa cierre y conserva el estado confirmado`, async () => {
    const ui = await client(snapshot(1, game(phase)));
    try {
      const before = ui.readResult();
      ui.socket.close();
      assert.match(ui.el('connection-status').textContent, /conexión|Recuperando/i);
      if (phase === 'playing') assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
      else {
        assert.deepEqual(ui.readResult(), before);
        assert.equal(ui.el('again-button').disabled, true);
        assert.match(ui.el('result-notice').textContent, /revancha no está disponible/);
      }
      ui.advance(700);
      const resumed = ui.sockets.at(-1); assert.notEqual(resumed, ui.socket); resumed.open();
      assert.equal(resumed.sent[0].type, 'resume');
      resumed.server({ type: 'welcome', playerId: 'p1', snapshot: snapshot(2, game(phase)) });
      if (phase === 'playing') assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
      else {
        assert.deepEqual(ui.readResult(), before);
        assert.equal(ui.el('again-button').disabled, false);
        assert.equal(ui.el('result-notice').classList.contains('hidden'), true);
      }
      assert.doesNotMatch(ui.el('result-title').textContent, /Sala cerrada/);
    } finally { ui.dispose(); }
  });
}

test('sólo una partida nueva autoritativa reinicia el resultado; épocas y revisiones viejas no lo sustituyen', async () => {
  const ui = await client(snapshot(1, game('game_over')));
  try {
    const before = ui.readResult();
    const rollback = snapshot(2, game('playing')); rollback.restored = true; rollback.epoch = 'epoch2';
    ui.publish(rollback);
    ui.publish(snapshot(999, game('won'))); // Epoch retired by the real SnapshotGate.
    ui.publish({ ...rollback, revision: 1, game: game('won') });
    const noGame = snapshot(3, null, 0); noGame.epoch = 'epoch2'; ui.publish(noGame);
    assert.deepEqual(ui.readResult(), before);
    assert.equal(ui.el('result-panel').classList.contains('hidden'), false);
    const rematch = snapshot(4, game(), 2); rematch.epoch = 'epoch2'; ui.publish(rematch);
    assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
    assert.equal(ui.el('score').textContent, '000120'); assert.equal(ui.el('lives').textContent, '2 ◆');
    ui.socket.server({ type: 'closed', code: 'HOST_CLOSED', message: 'Cierre durante otra partida.' });
    assert.equal(ui.el('result-title').textContent, 'Sala cerrada · sin vencedor');
    assert.equal(ui.el('result-score').textContent, '120');
    soleMenuExit(ui);
  } finally { ui.dispose(); }
});

test('blur visible conserva presencia más de un minuto; hidden cambia control, no transporte', async () => {
  const ui = await client(snapshot(1));
  try {
    const presence = () => ui.socket.sent.filter(message => message.type === 'presence').map(message => message.visible);
    assert.deepEqual(presence(), [true]);
    ui.window.fire('blur'); ui.advance(125000); ui.window.fire('focus'); ui.window.fire('blur');
    assert.deepEqual(presence(), [true]); assert.equal(ui.sockets.length, 1);
    ui.document.hidden = true; ui.document.fire('visibilitychange'); ui.advance(1000);
    assert.deepEqual(presence(), [true, false]);
    const absent = snapshot(2); absent.room.players[0].present = false; absent.room.players[0].absentSince = 1000; ui.publish(absent);
    assert.match(ui.el('connection-status').textContent, /2\/2 personas conectadas · 1 ausentes de control/);
    assert.match(ui.el('room-players').textContent, /Bruma.*conectado · ausente de control/);
    ui.advance(65000); assert.equal(ui.sockets.length, 1);
    ui.document.hidden = false; ui.document.fire('visibilitychange'); ui.advance(1000);
    assert.deepEqual(presence(), [true, false, true]);
    ui.window.fire('blur'); assert.deepEqual(presence(), [true, false, true]);
    assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
  } finally { ui.dispose(); }
});

test('después de resultado natural ocultar no inicia ausencia; terminar ya oculto recupera presencia', async () => {
  const ui = await client(snapshot(1));
  try {
    ui.document.hidden = true; ui.document.fire('visibilitychange'); ui.advance(1000);
    const presence = () => ui.socket.sent.filter(message => message.type === 'presence').map(message => message.visible);
    assert.deepEqual(presence(), [true, false]);
    ui.publish(snapshot(2, game('won'))); ui.advance(1000);
    assert.deepEqual(presence(), [true, false, true]);
    ui.document.fire('visibilitychange'); ui.window.fire('blur'); ui.advance(65000);
    assert.deepEqual(presence(), [true, false, true]); assert.equal(ui.sockets.length, 1);
    assert.equal(ui.el('result-panel').classList.contains('hidden'), false);
  } finally { ui.dispose(); }
});

test('el propio snapshot cerrado puede confirmar un resultado natural antes de cerrar el transporte', async () => {
  const ui = await client(snapshot(1));
  try {
    const closed = snapshot(2, game('won')); closed.room.phase = 'closed'; closed.room.closure = { reason: 'room_expired', at: 2000 };
    ui.publish(closed);
    assert.equal(ui.el('result-title').textContent, 'Una buena partida. ¿Revancha?');
    assert.equal(ui.el('result-score').textContent, '2120');
    assert.match(ui.el('result-notice').textContent, /revancha ya no está disponible/);
    soleMenuExit(ui);
  } finally { ui.dispose(); }
});

for (const closed of [false, true]) {
  test(`reconexión con época nueva y match anterior ${closed ? 'cerrado' : 'jugando'} conserva el resultado de la partida actual`, async () => {
    const ui = await client(snapshot(1, game('game_over'), 2));
    try {
      const before = ui.readResult(); ui.socket.close(); ui.advance(700);
      const resumed = ui.sockets.at(-1); resumed.open();
      const rollback = snapshot(1, game('playing'), 1); rollback.epoch = 'epoch2'; rollback.restored = true;
      if (closed) { rollback.room.phase = 'closed'; rollback.room.closure = { reason: 'room_expired', at: 2000 }; }
      resumed.server({ type: 'welcome', playerId: 'p1', snapshot: rollback });
      ui.frame();
      assert.deepEqual(ui.readResult(), before, 'Un matchId inferior no es una partida nueva y no revoca puntos, vidas ni vencedor');
      assert.equal(ui.el('result-panel').classList.contains('hidden'), false);
      assert.equal(ui.el('score').textContent, '002120'); assert.equal(ui.el('lives').textContent, '0 ◆');
      if (closed) {
        assert.match(ui.el('result-notice').textContent, /revancha ya no está disponible/);
        assert.doesNotMatch(ui.el('result-title').textContent, /sin vencedor/); soleMenuExit(ui);
      } else {
        assert.equal(ui.el('again-button').disabled, true);
        assert.match(ui.el('result-notice').textContent, /estado anterior/);
        const current = snapshot(2, game('game_over'), 2); current.epoch = 'epoch2'; ui.publish(current);
        assert.deepEqual(ui.readResult(), before); assert.equal(ui.el('again-button').disabled, false);
        const rematch = snapshot(3, game('playing'), 3); rematch.epoch = 'epoch2'; ui.publish(rematch);
        assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
        assert.equal(ui.el('score').textContent, '000120');
      }
    } finally { ui.dispose(); }
  });
}

test('una partida anterior restaurada con resultado no adjudica victoria a la partida actual todavía en curso', async () => {
  const current = game('playing'); current.score = 430; current.lives = 1;
  const ui = await client(snapshot(1, current, 3));
  try {
    ui.socket.close(); ui.advance(700); const resumed = ui.sockets.at(-1); resumed.open();
    const rollback = snapshot(1, game('won'), 2); rollback.epoch = 'epoch2'; rollback.restored = true;
    resumed.server({ type: 'welcome', playerId: 'p1', snapshot: rollback }); ui.frame();
    assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
    assert.equal(ui.el('score').textContent, '000430'); assert.equal(ui.el('lives').textContent, '1 ◆');
    const recovered = snapshot(2, current, 3); recovered.epoch = 'epoch2'; ui.publish(recovered);
    assert.equal(ui.el('result-panel').classList.contains('hidden'), true);
    assert.equal(ui.el('score').textContent, '000430');
  } finally { ui.dispose(); }
});
