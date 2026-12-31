import test from 'node:test';
import assert from 'node:assert/strict';
import { PROTOCOL_VERSION } from '../.build/shared/protocol.js';
import { OnlineClient, RecoveryStore, SnapshotGate, gameEndpoint, invitationText, parseInvitation, recoveryKey } from '../.build/src/online.js';

const BASE = 'https://preview.example/prototipos/laberinto/';
const INVITE = { roomId: 'sala_123456', invitation: 'invite_abcdef' };
const SECRET = 'recovery_very_private_123';
class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
  removeItem(key) { this.data.delete(key); }
}
class Clock {
  time = 0; next = 1; tasks = new Map();
  now = () => this.time;
  set = (fn, delay) => { const id = this.next++; this.tasks.set(id, { fn, at: this.time + delay }); return id; };
  clear = id => { this.tasks.delete(id); };
  advance(ms) {
    const end = this.time + ms;
    let guard = 0;
    for (;;) {
      const entries = [...this.tasks].filter(([, task]) => task.at <= end).sort((a, b) => a[1].at - b[1].at);
      if (!entries.length) break;
      assert.ok(++guard < 10000, 'timer loop must stay bounded');
      const [id, task] = entries[0]; this.tasks.delete(id); this.time = task.at; task.fn();
    }
    this.time = end;
  }
}
class FakeSocket {
  readyState = 0; bufferedAmount = 0; sent = []; closed = false;
  onopen = null; onmessage = null; onclose = null; onerror = null;
  constructor(url) { this.url = url; }
  open() { this.readyState = 1; this.onopen?.({}); }
  server(data) { this.onmessage?.({ data: typeof data === 'string' ? data : JSON.stringify(data) }); }
  send(data) { if (this.readyState !== 1) throw new Error('closed'); this.sent.push(data === 'ping' ? data : JSON.parse(data)); }
  close() { this.closed = true; this.readyState = 3; this.onclose?.({}); }
  drop() { this.close(); }
}
function snapshot(options = {}) {
  const { revision = 1, epoch = 'epoch-a', matchId = 0, events = [], ack = 0, expires = null, playerId = 'p1', serverTime = 0, connected = true } = options;
  return { version: PROTOCOL_VERSION, revision, epoch, matchId, serverTime, game: null, ack: { [playerId]: ack }, events, restored: false,
    room: { phase: 'lobby', createdAt: 0, startedAt: null, hostPlayerId: playerId, players: [{ playerId, nickname: 'Persona', character: 'bruma', ready: false, connected, controller: 'human', disconnectedAt: expires === null ? null : expires - 60000, reservationExpiresAt: expires, reservationExpired: false }], roles: [], pauseReasons: [], activeMs: 0, closure: null, winner: null },
    pause: { votes: [], used: 0, until: null }, usage: { messages: 1, messageLimit: 27000, activeMs: 0, activeLimitMs: 1200000, closesAt: 3600000 } };
}
function harness(options = {}) {
  const clock = new Clock(); const sockets = []; const statuses = []; const received = []; const errors = []; const warnings = [];
  const storage = options.storage ?? new MemoryStorage(); let resets = 0; let requests = 0;
  const fetcher = options.fetcher ?? (async () => { requests++; throw new Error('Unexpected fetch'); });
  const client = new OnlineClient({ status: (s, text) => statuses.push([s, text]), snapshot: (s, e) => received.push([s, e]), identity: () => {}, warning: m => warnings.push(m), error: (m, fatal, failure) => errors.push([m, fatal, failure]), reset: () => resets++ },
    { locationHref: BASE, storage, fetcher, now: clock.now, setTimer: clock.set, clearTimer: clock.clear, random: () => .5, socketFactory: url => { const socket = new FakeSocket(url); sockets.push(socket); return socket; } });
  return { client, clock, sockets, storage, statuses, received, errors, warnings, get resets() { return resets; }, get requests() { return requests; } };
}
function welcome(h, { recovery = false, ...options } = {}) {
  const socket = h.sockets.at(-1); socket.open(); socket.server({ type: 'welcome', playerId: options.playerId ?? 'p1', ...(recovery ? {} : { resumeSecret: SECRET }), snapshot: snapshot(options) }); return socket;
}

for (const base of [BASE, 'https://laberinto.example/']) {
  test(`endpoints de raíz del juego e invitación en ${base}`, () => {
    assert.equal(gameEndpoint('./api/rooms', base).href, `${base}api/rooms`);
    assert.equal(gameEndpoint('./ws', base).href, `${base}ws`);
    const text = invitationText(INVITE, base);
    assert.equal(text, `${base}#sala=sala_123456.invite_abcdef`);
    assert.deepEqual(parseInvitation(text, base), INVITE);
    assert.deepEqual(parseInvitation('#sala=sala_123456.invite_abcdef', base), INVITE);
    assert.ok(!text.includes(SECRET));
  });
}
test('invitaciones no adoptan otro endpoint, ubicación, esquema, usuario, query o campo de recuperación', () => {
  for (const text of ['https://evil.example/#sala=a.b', 'https://preview.example/otro/#sala=a.b', 'http://preview.example/prototipos/laberinto/#sala=a.b', 'javascript:alert(1)', 'https://user:pass@preview.example/prototipos/laberinto/#sala=a.b', `${BASE}?redirect=evil#sala=a.b`, `${BASE}#sala=a.b&resumeSecret=${SECRET}`, `${BASE}#sala=a.b.extra`, '']) {
    assert.throws(() => parseInvitation(text, BASE), /invitación/i);
  }
});
test('sessionStorage recupera sólo la sala solicitada, conserva secuencia y plazo sin exponer secreto en invitación', () => {
  const storage = new MemoryStorage(); const store = new RecoveryStore(storage);
  const recovery = { version: PROTOCOL_VERSION, roomId: INVITE.roomId, playerId: 'p1', resumeSecret: SECRET, seq: 17, deadline: 61000 };
  store.save(recovery); assert.deepEqual(store.load(INVITE.roomId), recovery); assert.equal(store.load('otra_sala'), null);
  assert.deepEqual([...storage.data.keys()], [recoveryKey(INVITE.roomId)]);
  assert.ok(!invitationText(INVITE, BASE).includes(SECRET));
  storage.data.set(recoveryKey('otra_sala'), JSON.stringify(recovery)); assert.equal(store.load('otra_sala'), null);
});
test('pérdida, bloqueo o corrupción del storage se muestra, no sustituye por otro almacén', () => {
  const warnings = []; const store = new RecoveryStore({ getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } }, text => warnings.push(text));
  assert.equal(store.load(INVITE.roomId), null);
  store.save({ roomId: INVITE.roomId }); assert.equal(warnings.length, 1);
  const storage = new MemoryStorage(); const loss = []; const second = new RecoveryStore(storage, text => loss.push(text));
  const identity = { version: PROTOCOL_VERSION, roomId: INVITE.roomId, playerId: 'p1', resumeSecret: SECRET, seq: 0, deadline: null };
  second.save(identity); storage.data.clear(); second.check(identity); assert.equal(loss.length, 1);
  storage.data.set(recoveryKey(INVITE.roomId), '{broken'); assert.equal(second.load(INVITE.roomId), null);
});
test('construir cliente o volver a individual no hace fetch ni WebSocket', () => {
  const h = harness(); assert.equal(h.requests, 0); assert.equal(h.sockets.length, 0);
  h.client.leave(); h.clock.advance(120000); assert.equal(h.requests, 0); assert.equal(h.sockets.length, 0);
});
test('crear verifica admisión y envía contrato exacto a rutas relativas', async () => {
  const calls = [];
  const h = harness({ fetcher: async (url, init) => {
    calls.push([String(url), init]);
    return { ok: true, json: async () => calls.length === 1 ? { version: PROTOCOL_VERSION, available: true, dailyRemaining: 2 } : { version: PROTOCOL_VERSION, ...INVITE } };
  } });
  await h.client.create('hard', 'Bruma');
  assert.deepEqual(calls.map(([url]) => url), [`${BASE}api/status`, `${BASE}api/rooms`]);
  assert.deepEqual(JSON.parse(calls[1][1].body), { version: PROTOCOL_VERSION, difficulty: 'hard' });
  const socket = welcome(h);
  assert.equal(socket.url, 'wss://preview.example/prototipos/laberinto/ws?room=sala_123456');
  assert.deepEqual(socket.sent[0], { type: 'join', version: PROTOCOL_VERSION, invitation: INVITE.invitation, nickname: 'Bruma' });
  h.client.leave();
});
test('cancelar HTTP pendiente aborta y una respuesta tardía no abre ningún socket', async () => {
  let resolve; let signal;
  const h = harness({ fetcher: (_url, init) => { signal = init.signal; return new Promise(r => { resolve = r; }); } });
  const creating = h.client.create('normal', 'Persona'); h.client.leave();
  assert.equal(signal.aborted, true);
  resolve({ ok: true, json: async () => ({ version: PROTOCOL_VERSION, available: true }) }); await creating;
  assert.equal(h.sockets.length, 0); assert.equal(h.errors.length, 0);
});
test('todas las acciones comparten secuencia creciente; leave cancela callbacks y autoreintentos', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  assert.equal(h.client.action({ type: 'select', character: 'eco' }), 1);
  assert.equal(h.client.action({ type: 'ready', ready: true }), 2);
  assert.equal(h.client.action({ type: 'input', direction: 'left' }), 3);
  assert.equal(h.client.action({ type: 'presence', visible: false }), 4);
  assert.equal(h.client.action({ type: 'pause_request' }), 5);
  const lateHandler = socket.onmessage;
  h.client.leave(); lateHandler({ data: JSON.stringify({ type: 'welcome', playerId: 'p1', resumeSecret: SECRET, snapshot: snapshot() }) });
  h.clock.advance(120000);
  assert.deepEqual(socket.sent.slice(1).map(m => m.seq), [1, 2, 3, 4, 5, 6]);
  assert.equal(socket.sent.at(-1).type, 'leave'); assert.equal(h.sockets.length, 1); assert.equal(h.client.connected, false);
  assert.equal(h.storage.getItem(recoveryKey(INVITE.roomId)), null);
});
test('resume usa sólo credencial propia en primer mensaje y rechaza otra plaza', () => {
  const h = harness();
  h.storage.setItem(recoveryKey(INVITE.roomId), JSON.stringify({ version: PROTOCOL_VERSION, ...INVITE, playerId: 'p1', resumeSecret: SECRET, seq: 8, deadline: null }));
  h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = h.sockets[0]; socket.open();
  assert.deepEqual(socket.sent[0], { type: 'resume', version: PROTOCOL_VERSION, playerId: 'p1', resumeSecret: SECRET });
  assert.ok(!socket.url.includes(SECRET));
  socket.server({ type: 'welcome', playerId: 'p2', snapshot: snapshot({ playerId: 'p2' }) });
  assert.equal(h.client.connected, false); assert.equal(h.errors.at(-1)[1], true); h.clock.advance(120000); assert.equal(h.sockets.length, 1);
});
test('heartbeat cada 10 s requiere pong y ausencia del pong provoca recuperación, no otra plaza', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  h.clock.advance(10000); assert.equal(socket.sent.at(-1), 'ping'); socket.server('pong');
  h.clock.advance(10000); assert.equal(socket.sent.filter(m => m === 'ping').length, 2);
  h.clock.advance(8500); assert.equal(h.sockets.length, 2);
  const resumed = h.sockets[1]; resumed.open(); assert.equal(resumed.sent[0].type, 'resume'); assert.equal(resumed.sent[0].playerId, 'p1');
  h.client.leave();
});
test('cada corte real tiene 60 s nuevos sólo tras recuperación exitosa; la misma caída no se renueva', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  h.clock.advance(1000); socket.drop(); h.clock.advance(500);
  const resumed = welcome(h, { recovery: true, expires: 61000, revision: 2, ack: 12 });
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, null, 'la bienvenida válida cancela el plazo de la caída resuelta, incluso frente a metadatos antiguos');
  assert.equal(h.client.action({ type: 'ready', ready: true }), 13);
  h.clock.advance(1000); resumed.drop();
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 62500);
  h.clock.advance(59999);
  assert.equal(h.errors.length, 0, 'el plazo del primer corte no afecta al segundo');
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 62500, 'backoff/handshake no extiende la misma caída');
  h.clock.advance(1);
  assert.equal(h.client.connected, false); assert.equal(h.errors.at(-1)[1], true); assert.ok(h.sockets.length < 20);
  assert.deepEqual(h.errors.at(-1)[2], { scope: 'connection', code: 'RECOVERY_TIMEOUT' });
  const count = h.sockets.length; h.clock.advance(120000); assert.equal(h.sockets.length, count);
});
test('fatal y closed son terminales y no intentan rejoin', () => {
  for (const message of [{ type: 'error', code: 'RESUME_EXPIRED', message: 'Terminó el plazo', fatal: true }, { type: 'closed', code: 'LIMIT', message: 'Límite alcanzado' }]) {
    const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h); socket.server(message);
    h.clock.advance(120000); assert.equal(h.sockets.length, 1); assert.equal(h.client.connected, false); assert.equal(h.errors.at(-1)[1], true);
  }
});
test('sin welcome no repite join ambiguo para evitar crear otra plaza', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); h.sockets[0].open(); h.sockets[0].drop(); h.clock.advance(120000);
  assert.equal(h.sockets.length, 1); assert.equal(h.errors.at(-1)[1], true);
});
test('dedup epoch:match:id, revisiones antiguas y épocas retiradas', () => {
  const gate = new SnapshotGate(); const event = { id: 1, type: 'power' };
  assert.deepEqual(gate.accept(snapshot({ revision: 1, events: [event] })), [event]);
  assert.deepEqual(gate.accept(snapshot({ revision: 2, events: [event] })), []);
  assert.equal(gate.accept(snapshot({ revision: 1, events: [{ id: 2, type: 'dot' }] })), null);
  assert.deepEqual(gate.accept(snapshot({ revision: 3, matchId: 1, events: [event] })), [event]);
  assert.deepEqual(gate.accept(snapshot({ revision: 0, epoch: 'epoch-b', events: [event] })), [event]);
  assert.equal(gate.accept(snapshot({ revision: 500, epoch: 'epoch-a', events: [event] })), null);
  gate.reset(); assert.deepEqual(gate.accept(snapshot({ events: [event] }), true), []);
  assert.deepEqual(gate.accept(snapshot({ revision: 2, events: [event, { id: 2, type: 'fruit' }] })), [{ id: 2, type: 'fruit' }]);
});
test('reconexión resetea gate pero no reproduce eventos históricos del welcome', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const event = { id: 1, type: 'power' };
  const socket = welcome(h, { events: [event] }); assert.deepEqual(h.received.at(-1)[1], [event]);
  socket.server({ type: 'snapshot', snapshot: snapshot({ revision: 2, events: [event] }) }); assert.deepEqual(h.received.at(-1)[1], []);
  socket.server({ type: 'snapshot', snapshot: snapshot({ revision: 1, events: [{ id: 8, type: 'dot' }] }) }); assert.equal(h.received.length, 2);
  socket.drop(); h.clock.advance(500); const resumed = welcome(h, { recovery: true, events: [event] }); assert.deepEqual(h.received.at(-1)[1], []);
  resumed.server({ type: 'snapshot', snapshot: snapshot({ revision: 2, events: [event, { id: 2, type: 'fruit' }] }) }); assert.deepEqual(h.received.at(-1)[1], [{ id: 2, type: 'fruit' }]);
  assert.ok(h.resets >= 3); h.client.leave();
});

test('resume no extiende un plazo guardado mientras espera welcome y rechazos de acceso son terminales', () => {
  for (const deadline of [1000, null]) {
    const h = harness();
    h.storage.setItem(recoveryKey(INVITE.roomId), JSON.stringify({ version: PROTOCOL_VERSION, roomId: INVITE.roomId, playerId: 'p1', resumeSecret: SECRET, seq: 1, deadline }));
    h.client.join(invitationText(INVITE, BASE), 'Persona');
    const expected = deadline ?? 60000;
    assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, expected);
    h.clock.advance(expected + 1); assert.equal(h.client.connected, false); assert.equal(h.errors.at(-1)[1], true);
    const count = h.sockets.length; h.clock.advance(120000); assert.equal(h.sockets.length, count);
  }
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); h.sockets[0].open();
  h.sockets[0].server({ type: 'error', code: 'INVALID_NICKNAME', message: 'Apodo rechazado', fatal: false });
  h.clock.advance(120000); assert.equal(h.sockets.length, 1); assert.equal(h.errors.at(-1)[1], true);
});

test('coalescencia de direcciones no rompe secuencia ni supera el ritmo de acciones', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  for (let i = 1; i <= 20; i++) h.client.action({ type: 'input', direction: i % 2 ? 'left' : 'right' });
  assert.equal(socket.sent.filter(message => message.type === 'input').length, 6);
  h.clock.advance(300);
  const sent = socket.sent.filter(message => message.type === 'input');
  assert.deepEqual(sent.map(message => message.seq), [1, 2, 3, 4, 5, 6, 20]);
  assert.equal(sent.at(-1).direction, 'right'); h.client.leave();
});

test('GET de disponibilidad rechazado por Origin no sustituye la admisión del POST explícito', async () => {
  const calls = [];
  const h = harness({ fetcher: async (url, init) => {
    calls.push([String(url), init.method]);
    return calls.length === 1 ? { ok: false, status: 403, json: async () => ({ message: 'Origen requerido' }) } : { ok: true, status: 201, json: async () => ({ version: PROTOCOL_VERSION, ...INVITE }) };
  } });
  await h.client.create('normal', 'Persona');
  assert.deepEqual(calls, [[`${BASE}api/status`, 'GET'], [`${BASE}api/rooms`, 'POST']]);
  assert.equal(h.warnings.length, 1); assert.equal(h.sockets.length, 1); h.client.leave();
  let requests = 0;
  const unavailable = harness({ fetcher: async () => { requests++; return { ok: true, status: 200, json: async () => ({ version: PROTOCOL_VERSION, available: false, dailyRemaining: 0 }) }; } });
  await unavailable.client.create('normal', 'Persona');
  assert.equal(requests, 1); assert.equal(unavailable.sockets.length, 0); assert.equal(unavailable.errors.at(-1)[1], true);
});

test('upgrade rechazado consulta sólo la invitación y muestra sala caducada sin repetir acceso', async () => {
  const calls = [];
  const h = harness({ fetcher: async (url, init) => {
    calls.push([String(url), init]);
    return { ok: false, status: 404, json: async () => ({ message: 'La sala no existe o ya venció. Pide una invitación vigente.' }) };
  } });
  h.client.join(invitationText(INVITE, BASE), 'Persona'); h.sockets[0].drop();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, 1); assert.equal(calls[0][0], `${BASE}api/rooms/check`);
  assert.deepEqual(JSON.parse(calls[0][1].body), { version: PROTOCOL_VERSION, roomId: INVITE.roomId, invitation: INVITE.invitation });
  assert.match(h.errors.at(-1)[0], /venció/); assert.equal(h.errors.at(-1)[1], true);
  h.clock.advance(120000); assert.equal(h.sockets.length, 1);
});

test('cancelar un diagnóstico pendiente impide mensajes tardíos y no crea otra plaza', async () => {
  let resolve;
  const h = harness({ fetcher: () => new Promise(r => { resolve = r; }) });
  h.client.join(invitationText(INVITE, BASE), 'Persona'); h.sockets[0].drop();
  h.client.leave(); resolve({ ok: false, status: 404, json: async () => ({ message: 'Vieja sala vencida' }) });
  await new Promise(r => setImmediate(r)); h.clock.advance(120000);
  assert.equal(h.errors.length, 0); assert.equal(h.sockets.length, 1); assert.equal(h.client.connected, false);
});

test('snapshot de cierre conserva motivo del anfitrión o de inactividad, no lo sustituye por error genérico', () => {
  for (const reason of ['host_closed', 'lobby_inactive', 'room_empty', 'lobby_expired']) {
    const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
    const closed = snapshot({ revision: 2 }); closed.room.phase = 'closed'; closed.room.closure = { kind: 'technical', reason, at: 10, winner: null };
    socket.server({ type: 'snapshot', snapshot: closed });
    assert.doesNotMatch(h.errors.at(-1)[0], /problema técnico/); assert.equal(h.client.connected, false);
    assert.deepEqual(h.errors.at(-1)[2], { scope: 'room', code: reason });
    h.clock.advance(120000); assert.equal(h.sockets.length, 1);
  }
});

test('pasar más de un minuto conectado tras recuperar permite volver a recuperar otro corte', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  h.clock.advance(1000); socket.drop(); h.clock.advance(500);
  const resumed = welcome(h, { recovery: true, ack: 20 });
  for (let i = 0; i < 16; i++) { h.clock.advance(5000); resumed.server('pong'); assert.equal(h.client.connected, true); }
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, null);
  h.client.action({ type: 'presence', visible: false }); h.client.action({ type: 'presence', visible: true });
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, null, 'la atención no inicia recuperación');
  resumed.drop(); const secondDeadline = h.clock.time + 60000;
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, secondDeadline);
  h.clock.advance(500); const again = welcome(h, { recovery: true, ack: 25 });
  assert.equal(again.sent[0].type, 'resume'); assert.equal(again.sent[0].playerId, 'p1');
  assert.equal(h.client.connected, true); assert.equal(h.errors.length, 0);
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, null);
  assert.equal(h.client.action({ type: 'input', direction: 'left' }), 26); h.client.leave();
});

test('resume que abre socket o recibe una bienvenida inválida no confirma recuperación', () => {
  const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
  h.clock.advance(1000); socket.drop(); h.clock.advance(500); const retry = h.sockets.at(-1); retry.open();
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 61000, 'open no es autenticación');
  retry.server({ type: 'snapshot', snapshot: snapshot({ revision: 2 }) });
  assert.equal(h.client.connected, false); assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 61000, 'snapshot sin welcome no limpia la caída');
  const invalid = snapshot({ revision: 3, connected: false, expires: 61000 });
  retry.server({ type: 'welcome', playerId: 'p1', snapshot: invalid });
  assert.equal(h.client.connected, false); assert.equal(h.statuses.filter(([status]) => status === 'connected').length, 1);
  assert.deepEqual(h.errors.at(-1)[2], { scope: 'player', code: 'INVALID_WELCOME' });
});

test('deadline autoritativo se convierte a tiempo restante local sin exigir relojes sincronizados', () => {
  for (const serverTime of [1000000, -1000000]) {
    const h = harness(); h.clock.time = 5000; h.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(h);
    socket.server({ type: 'snapshot', snapshot: snapshot({ revision: 2, connected: false, serverTime, expires: serverTime + 30000 }) });
    assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 35000);
    h.clock.advance(1000);
    socket.server({ type: 'snapshot', snapshot: snapshot({ revision: 3, connected: false, serverTime: serverTime + 1000, expires: serverTime + 30000 }) });
    assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 35000, 'snapshots de la misma caída no renuevan');
    socket.server({ type: 'snapshot', snapshot: snapshot({ revision: 4, connected: true, serverTime: serverTime + 1000 }) });
    assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, null); h.client.leave();
  }
});

test('recargar durante una caída conserva su deadline y no obtiene otra ventana por reintento', () => {
  const first = harness(); first.client.join(invitationText(INVITE, BASE), 'Persona'); const socket = welcome(first);
  first.clock.advance(1000); socket.drop(); first.clock.advance(5000);
  const saved = first.storage.getItem(recoveryKey(INVITE.roomId)); first.client.leave();
  const h = harness(); h.clock.time = 6000; h.storage.setItem(recoveryKey(INVITE.roomId), saved);
  h.client.join(invitationText(INVITE, BASE), 'Persona'); h.sockets[0].open();
  assert.equal(h.sockets[0].sent[0].type, 'resume');
  assert.equal(JSON.parse(h.storage.getItem(recoveryKey(INVITE.roomId))).deadline, 61000);
  h.clock.advance(54999); assert.equal(h.errors.length, 0); h.clock.advance(1);
  assert.deepEqual(h.errors.at(-1)[2], { scope: 'connection', code: 'RECOVERY_TIMEOUT' });
  assert.equal(h.storage.getItem(recoveryKey(INVITE.roomId)), null);
});

test('código y ámbito distinguen pérdida individual, cierre global y fallo de conexión', () => {
  for (const [message, scope] of [
    [{ type: 'error', code: 'RESUME_EXPIRED', message: 'Plaza vencida', fatal: true }, 'player'],
    [{ type: 'error', code: 'INVALID_RESUME_SECRET', message: 'Credencial inválida', fatal: true }, 'player'],
    [{ type: 'error', code: 'SOCKET_REPLACED', message: 'Otra conexión', fatal: true }, 'player'],
    [{ type: 'error', code: 'PLAYER_REMOVED', message: 'Plaza retirada', fatal: true }, 'player'],
    [{ type: 'error', code: 'ROOM_CLOSED', message: 'Sala cerrada', fatal: true }, 'room'],
    [{ type: 'closed', code: 'LIMIT', message: 'Cierre global' }, 'room'],
    [{ type: 'error', code: 'VERSION_MISMATCH', message: 'Recarga', fatal: true }, 'connection'],
  ]) {
    const h = harness(); h.client.join(invitationText(INVITE, BASE), 'Persona'); welcome(h).server(message);
    assert.deepEqual(h.errors.at(-1), [message.message, true, { scope, code: message.code }]);
    assert.equal(h.client.connected, false); h.clock.advance(120000); assert.equal(h.sockets.length, 1);
  }
});
