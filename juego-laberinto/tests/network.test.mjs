import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import WebSocket from 'ws';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const VERSION = 'laberinto-online-v1';
const ORIGIN = 'http://localhost:8787';
const built = await build({ entryPoints: ['server/worker.ts'], bundle: true, write: false, format: 'esm', platform: 'browser', target: 'es2022' });
const script = built.outputFiles[0].text;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function options(directory, key, workerScript = script) {
  return convertV4MiniflareOptions({ name: 'laberinto-network', modules: true, script: workerScript, compatibilityDate: '2026-12-27', port: 0, bindings: { ALLOWED_ORIGINS: ORIGIN },
    durableObjects: { ROOMS: { className: 'LaberintoRoom', useSQLite: true, unsafeUniqueKey: `${key}-rooms` }, QUOTA: { className: 'LaberintoQuota', useSQLite: true, unsafeUniqueKey: `${key}-quota` } },
    resourcePersistencePath: directory, serviceBindings: { ASSETS: async () => new Response('asset-test') } });
}
async function fixture(t, workerScript = script) {
  const directory = await mkdtemp(join(tmpdir(), 'laberinto-workerd-'));
  const opts = options(directory, randomUUID(), workerScript);
  let mf = new Miniflare(opts); await mf.ready;
  const clients = [];
  t.after(async () => { for (const c of clients) c.ws.terminate(); await mf.dispose(); await rm(directory, { recursive: true, force: true }); });
  return {
    get mf() { return mf; }, clients,
    async restart() { for (const c of clients) c.ws.terminate(); await mf.dispose(); mf = new Miniflare(opts); await mf.ready; },
    async request(path, body, extra = {}) { return mf.dispatchFetch(`http://localhost:8787${path}`, { headers: { origin: ORIGIN, ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...extra.headers }, ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }), ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'headers')) }); },
    async create() { const response = await this.request('/api/rooms', { version: VERSION, difficulty: 'normal' }); assert.equal(response.status, 201, await response.clone().text()); return response.json(); },
    async connect(ticket, message = { type: 'join', version: VERSION, invitation: ticket.invitation, nickname: 'Persona' }) {
      const base = await mf.ready; const url = new URL(`/ws?room=${ticket.roomId}`, base); url.protocol = 'ws:';
      const ws = new WebSocket(url, { headers: { Origin: ORIGIN } });
      const messages = []; const waiters = new Set(); let closed = false;
      ws.on('message', raw => { const text = raw.toString(); let msg; try { msg = JSON.parse(text); } catch { msg = text; } messages.push(msg); for (const notify of [...waiters]) notify(); });
      ws.on('close', () => { closed = true; for (const notify of [...waiters]) notify(); });
      const c = { ws, messages, seq: 0, get closed() { return closed; },
        send(type, fields = {}) { ws.send(JSON.stringify({ type, seq: ++c.seq, ...fields })); },
        async wait(predicate, timeout = 5000) {
          const existing = messages.find(predicate); if (existing) return existing;
          return new Promise((resolve, reject) => {
            const timer = setTimeout(() => { waiters.delete(notify); reject(new Error(`Tiempo de espera: ${messages.slice(-3).map(x => JSON.stringify(x).slice(0, 250)).join('\n')}`)); }, timeout);
            const notify = () => { const found = messages.find(predicate); if (found) { clearTimeout(timer); waiters.delete(notify); resolve(found); } };
            waiters.add(notify);
          });
        },
      };
      clients.push(c);
      await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
      if (message !== null) ws.send(JSON.stringify(message));
      return c;
    },
    async release(roomId) { const ns = await mf.getDurableObjectNamespace('QUOTA'); return ns.get(ns.idFromName('laberinto-private-pilot-v1')).fetch('https://internal/release', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ roomId }) }); },
  };
}
const snapshotWhere = predicate => msg => msg?.type === 'snapshot' && predicate(msg.snapshot);
async function joined(f, ticket, nickname) {
  const c = await f.connect(ticket, { type: 'join', version: VERSION, invitation: ticket.invitation, nickname });
  const welcome = await c.wait(m => m?.type === 'welcome'); c.welcome = welcome;
  assert.match(welcome.playerId, /^[a-f0-9]{32}$/); assert.match(welcome.resumeSecret, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(welcome.snapshot.version, VERSION); return c;
}
async function prepare(clients, characters) {
  for (let i = 0; i < clients.length; i++) {
    const c = clients[i]; c.send('select', { character: characters[i] });
    await c.wait(snapshotWhere(s => s.room.players.find(p => p.playerId === c.welcome.playerId)?.character === characters[i]));
    c.send('ready', { ready: true });
    await c.wait(snapshotWhere(s => s.room.players.find(p => p.playerId === c.welcome.playerId)?.ready === true));
  }
}

test('rutas, origen, versión y tamaños se validan antes de reservar; salud no consume admisión', async t => {
  const f = await fixture(t);
  assert.equal((await f.request('/api/health')).status, 200);
  assert.equal((await f.request('/api/status')).status, 200);
  assert.equal((await f.request('/api/unknown')).status, 404);
  assert.equal((await f.request('/api/rooms', { version: 'vieja', difficulty: 'normal' })).status, 400);
  assert.equal((await f.request('/api/rooms', { version: VERSION, difficulty: 'normal', score: 900 })).status, 400);
  assert.equal((await f.request('/api/rooms', { version: VERSION, difficulty: 'normal' }, { headers: { origin: 'https://intruso.invalid' } })).status, 403);
  assert.equal((await f.request('/api/rooms')).status, 405);
  assert.equal((await f.request('/api/rooms', { version: VERSION, difficulty: 'normal', huge: 'x'.repeat(2000) })).status, 413);
  assert.equal((await f.request('/ws?room=invalid', undefined, { headers: { upgrade: 'websocket' } })).status, 400);
  assert.equal((await f.request(`/ws?room=${'a'.repeat(32)}`, undefined, { headers: { upgrade: 'websocket' } })).status, 404);
  assert.equal((await (await f.request('/api/status')).json()).dailyRemaining, 3);
  const ticket = await f.create(); assert.match(ticket.roomId, /^[a-f0-9]{32}$/); assert.match(ticket.invitation, /^[A-Za-z0-9_-]{43}$/);
  const first = await joined(f, ticket, 'Anfitrión'); assert.equal(first.welcome.snapshot.room.players.length, 1);
  assert.equal(first.welcome.snapshot.room.hostPlayerId, first.welcome.playerId);
});

test('dos clientes: roles exclusivos, ready/start, autoridad y mismos snapshots con dirección retrasada', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const host = await joined(f, ticket, 'Anfitrión'); const hero = await joined(f, ticket, 'Miga humana');
  host.send('select', { character: 'bruma' }); await host.wait(snapshotWhere(s => s.room.roles[1].playerId === host.welcome.playerId));
  hero.send('select', { character: 'bruma' }); assert.equal((await hero.wait(m => m?.type === 'error')).code, 'CHARACTER_TAKEN');
  hero.send('select', { character: 'miga' }); await hero.wait(snapshotWhere(s => s.room.roles[0].playerId === hero.welcome.playerId));
  host.send('start'); assert.equal((await host.wait(m => m?.type === 'error')).code, 'NOT_ALL_READY');
  host.send('ready', { ready: true }); hero.send('ready', { ready: true });
  await host.wait(snapshotWhere(s => s.room.players.every(p => p.ready)));
  host.send('start'); const started = await host.wait(snapshotWhere(s => s.game !== null));
  assert.equal(started.snapshot.game.rules.heroSpeed, 5.2); assert.equal(started.snapshot.game.rules.ghostSpeed, 4.5);
  const peer = await hero.wait(m => m?.type === 'snapshot' && m.snapshot.revision === started.snapshot.revision);
  assert.deepEqual(peer.snapshot, started.snapshot);
  assert.equal(started.snapshot.room.roles.filter(r => r.controller === 'ai').length, 3);
  const sentScore = started.snapshot.game.score;
  hero.send('input', { direction: 'left', score: 999999 });
  assert.equal((await hero.wait(m => m?.type === 'error' && m.code === 'INVALID_MESSAGE')).code, 'INVALID_MESSAGE');
  await delay(300); hero.send('input', { direction: 'left' });
  const acknowledged = await hero.wait(snapshotWhere(s => s.ack[hero.welcome.playerId] === hero.seq));
  assert.notEqual(acknowledged.snapshot.game.score, 999999); assert.ok(acknowledged.snapshot.game.score >= sentScore);
  const text = JSON.stringify(acknowledged.snapshot);
  assert.ok(!text.includes(ticket.invitation)); assert.ok(!text.includes(hero.welcome.resumeSecret)); assert.ok(!text.includes(host.welcome.resumeSecret)); assert.ok(!text.includes('resumeSecretHash'));
  host.send('rematch'); assert.equal((await host.wait(m => m?.type === 'error' && m.code === 'RESULT_REQUIRED')).code, 'RESULT_REQUIRED');
});

test('cinco clientes ocupan los cinco personajes; sexta conexión rechazada y pausa exige unanimidad', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const clients = []; for (let i = 0; i < 5; i++) clients.push(await joined(f, ticket, `Persona ${i}`));
  await prepare(clients, ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']);
  const denied = await f.request(`/ws?room=${ticket.roomId}`, undefined, { headers: { upgrade: 'websocket' } }); assert.equal(denied.status, 429);
  clients[0].send('start'); const start = await clients[0].wait(snapshotWhere(s => s.game !== null));
  assert.equal(start.snapshot.room.roles.filter(r => r.controller === 'human').length, 5);
  clients[1].send('pause_request'); await clients[1].wait(snapshotWhere(s => s.pause.votes.length === 1));
  assert.equal(clients[1].messages.at(-1).snapshot.room.phase, 'playing');
  for (const i of [0, 2, 3, 4]) clients[i].send('pause_request');
  const paused = await clients[0].wait(snapshotWhere(s => s.pause.until !== null));
  assert.equal(paused.snapshot.room.phase, 'paused'); assert.equal(paused.snapshot.game.phase, 'paused'); assert.equal(paused.snapshot.pause.used, 1);
  const before = paused.snapshot.game.tick; await delay(200);
  for (const c of clients) { const p = await c.wait(m => m?.type === 'snapshot' && m.snapshot.revision === paused.snapshot.revision); assert.deepEqual(p.snapshot, paused.snapshot); }
  assert.equal(clients[0].messages.filter(m => m?.type === 'snapshot').at(-1).snapshot.game.tick, before);
  // Cinco plazas se recuperan tras cerrar la conexión anterior, sin aceptar una sexta viva.
  const original = clients[4];
  await new Promise(resolve => { original.ws.once('close', resolve); original.ws.close(); });
  await delay(80);
  const recovered = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: original.welcome.playerId, resumeSecret: original.welcome.resumeSecret });
  const recoveredWelcome = await recovered.wait(m => m?.type === 'welcome');
  assert.equal(recoveredWelcome.playerId, original.welcome.playerId);
  assert.equal(recoveredWelcome.snapshot.room.roles[4].playerId, original.welcome.playerId);
  assert.equal(recoveredWelcome.snapshot.room.players.length, 5);
});

test('invitación y versión inválidas; recuperación no usa invitación ni conserva autoridad del socket viejo', async t => {
  const f = await fixture(t); const ticket = await f.create(); const host = await joined(f, ticket, 'Original'); const peer = await joined(f, ticket, 'Segunda');
  let bad = await f.connect(ticket, { type: 'join', version: 'otra', invitation: ticket.invitation, nickname: 'Intruso' });
  assert.equal((await bad.wait(m => m?.type === 'error')).code, 'VERSION_MISMATCH'); await delay(80);
  bad = await f.connect(ticket, { type: 'join', version: VERSION, invitation: 'A'.repeat(43), nickname: 'Intruso' });
  assert.equal((await bad.wait(m => m?.type === 'error')).code, 'INVALID_INVITATION'); await delay(80);
  bad = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: host.welcome.playerId, resumeSecret: ticket.invitation });
  assert.equal((await bad.wait(m => m?.type === 'error')).code, 'INVALID_RESUME_SECRET'); await delay(80);
  host.send('select', { character: 'eco' }); await host.wait(snapshotWhere(s => s.room.roles[2].playerId === host.welcome.playerId));
  const resumed = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: host.welcome.playerId, resumeSecret: host.welcome.resumeSecret });
  const welcome = await resumed.wait(m => m?.type === 'welcome'); assert.equal(welcome.playerId, host.welcome.playerId); assert.equal(welcome.resumeSecret, undefined);
  assert.equal(welcome.snapshot.room.roles[2].playerId, host.welcome.playerId); await delay(100); assert.equal(host.closed, true);
  resumed.seq = host.seq; resumed.send('select', { character: 'nimbo' });
  const authoritative = await peer.wait(snapshotWhere(s => s.room.roles[3].playerId === host.welcome.playerId));
  assert.equal(authoritative.snapshot.room.players.length, 2);
  resumed.ws.send(JSON.stringify({ type: 'select', seq: resumed.seq, character: 'lumbre' }));
  assert.equal((await resumed.wait(m => m?.type === 'error' && m.code === 'STALE_SEQUENCE')).code, 'STALE_SEQUENCE');
});

test('presencia fantasma no pausa sola; Miga oculta pausa sin desconectar ni transferir administración', async t => {
  const f = await fixture(t); const ticket = await f.create(); const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Fantasma');
  await prepare([hero, ghost], ['miga', 'bruma']); hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  ghost.send('presence', { visible: false }); const waiting = await hero.wait(snapshotWhere(s => s.room.players.find(p => p.playerId === ghost.welcome.playerId)?.present === false));
  assert.equal(waiting.snapshot.room.phase, 'playing'); assert.equal(waiting.snapshot.room.roles[1].controller, 'waiting');
  assert.ok(waiting.snapshot.room.players.every(p => p.connected && p.reservationExpiresAt === null));
  ghost.send('presence', { visible: true }); await hero.wait(snapshotWhere(s => s.room.players.every(p => p.connected && p.present) && s.revision > waiting.snapshot.revision));
  hero.send('presence', { visible: false }); const paused = await ghost.wait(snapshotWhere(s => s.room.pauseReasons.includes('protagonist_offline')));
  assert.equal(paused.snapshot.game.phase, 'paused'); assert.equal(paused.snapshot.room.hostPlayerId, hero.welcome.playerId);
  assert.equal(paused.snapshot.room.emptySince, null);
  assert.ok(paused.snapshot.room.players.every(p => p.connected && p.reservationExpiresAt === null));
  hero.send('presence', { visible: true }); await ghost.wait(snapshotWhere(s => s.room.phase === 'playing' && s.revision > paused.snapshot.revision));
});

test('cuota persistente 3 UTC, una simultánea, sin reembolso y namespaces aislados', async t => {
  const f = await fixture(t); const g = await fixture(t);
  const ticket = await f.create();
  assert.equal((await f.request('/api/rooms', { version: VERSION, difficulty: 'easy' })).status, 429);
  assert.equal((await (await f.request('/api/status')).json()).concurrent, 1);
  const isolated = await g.create(); assert.notEqual(ticket.roomId, isolated.roomId);
  assert.equal((await f.request(`/ws?room=${isolated.roomId}`, undefined, { headers: { upgrade: 'websocket' } })).status, 404);
  await f.release(ticket.roomId); assert.equal((await (await f.request('/api/status')).json()).dailyRemaining, 2);
  const second = await f.create(); await f.release(second.roomId);
  const third = await f.create(); await f.release(third.roomId);
  assert.equal((await f.request('/api/rooms', { version: VERSION, difficulty: 'easy' })).status, 429);
  await f.restart(); const status = await (await f.request('/api/status')).json(); assert.equal(status.dailyRemaining, 0); assert.equal(status.available, false);
});

test('reinicio real restaura checkpoint privado con nueva época y aviso, conservando personaje y credencial', async t => {
  const f = await fixture(t); const ticket = await f.create(); const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']); hero.send('start'); const start = await hero.wait(snapshotWhere(s => s.game !== null));
  const oldEpoch = start.snapshot.epoch; const secret = hero.welcome.resumeSecret; const id = hero.welcome.playerId;
  await delay(100); await f.restart();
  const resumed = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: id, resumeSecret: secret }); const welcome = await resumed.wait(m => m?.type === 'welcome');
  assert.notEqual(welcome.snapshot.epoch, oldEpoch); assert.equal(welcome.snapshot.restored, true); assert.equal(welcome.snapshot.room.roles[0].playerId, id); assert.equal(welcome.snapshot.matchId, 1); assert.ok(welcome.snapshot.game.tick <= 10);
  assert.ok(!JSON.stringify(welcome.snapshot).includes(secret));
});

test('ping/pong textual automático y límites cerrados de mensajes y ráfaga', async t => {
  const f = await fixture(t); const ticket = await f.create(); const c = await joined(f, ticket, 'Persona');
  c.ws.send('ping'); assert.equal(await c.wait(m => m === 'pong'), 'pong');
  c.ws.send(JSON.stringify({ type: 'select', seq: 1, character: 'miga', data: 'x'.repeat(1200) }));
  assert.equal((await c.wait(m => m?.type === 'error')).code, 'MESSAGE_TOO_LARGE'); await delay(80);
  const resumed = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: c.welcome.playerId, resumeSecret: c.welcome.resumeSecret }); await resumed.wait(m => m?.type === 'welcome');
  for (let i = 0; i < 12; i++) resumed.send('select', { character: 'miga' });
  assert.equal((await resumed.wait(m => m?.type === 'error' && m.code === 'RATE_LIMIT')).code, 'RATE_LIMIT');
});

test('hibernación real en vestíbulo conserva sockets y attachments y despierta con nueva época', async t => {
  const f = await fixture(t); const ticket = await f.create(); const c = await joined(f, ticket, 'Persona');
  const originalEpoch = c.welcome.snapshot.epoch;
  c.send('select', { character: 'miga' }); await c.wait(snapshotWhere(s => s.room.roles[0].playerId === c.welcome.playerId));
  await delay(30);
  await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
  c.ws.send('ping'); assert.equal(await c.wait(m => m === 'pong'), 'pong'); assert.equal(c.closed, false);
  c.send('ready', { ready: true });
  const resumed = await c.wait(snapshotWhere(s => s.epoch !== originalEpoch && s.room.players[0].ready));
  assert.equal(resumed.snapshot.restored, false); assert.equal(resumed.snapshot.room.roles[0].playerId, c.welcome.playerId);
  assert.ok(!JSON.stringify(resumed.snapshot).includes(c.welcome.resumeSecret));
});

test('lease vencido libera concurrencia pero no devuelve reserva diaria', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const ns = await f.mf.getDurableObjectNamespace('QUOTA'); const stub = ns.get(ns.idFromName('laberinto-private-pilot-v1'));
  const renewed = await stub.fetch('https://internal/renew', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ roomId: ticket.roomId, expiresAt: Date.now() + 150 }) });
  assert.equal(renewed.status, 200); await delay(200);
  const status = await (await f.request('/api/status')).json(); assert.equal(status.concurrent, 0); assert.equal(status.dailyRemaining, 2);
  assert.equal((await f.request(`/ws?room=${ticket.roomId}`, undefined, { headers: { upgrade: 'websocket' } })).status, 404);
  await f.create();
});

test('plaza vencida en vestíbulo retira autoridad, deja de recibir snapshots y libera socket (ventana de prueba acelerada)', async t => {
  // Sólo este namespace local acorta el plazo; runtime.test verifica los 60 s completos.
  const accelerated = script.replace(/reservationMs: (?:6e4|60000|60_000)/, 'reservationMs: 200');
  assert.notEqual(accelerated, script, 'El reloj de esta prueba debe haberse acortado explícitamente');
  const f = await fixture(t, accelerated); const ticket = await f.create();
  const clients = []; for (let i = 0; i < 5; i++) clients.push(await joined(f, ticket, `Persona ${i}`));
  const expired = clients[4];
  await new Promise(resolve => { expired.ws.once('close', resolve); expired.ws.close(); });
  const offline = await clients[0].wait(snapshotWhere(s => s.room.players.find(p => p.playerId === expired.welcome.playerId)?.connected === false));
  await clients[0].wait(snapshotWhere(s => s.revision > offline.snapshot.revision && !s.room.players.some(p => p.playerId === expired.welcome.playerId)));
  assert.equal(expired.closed, true);
  const count = expired.messages.length;
  const replacement = await joined(f, ticket, 'Reemplazo');
  assert.equal(replacement.welcome.snapshot.room.players.length, 5);
  assert.ok(!replacement.welcome.snapshot.room.players.some(p => p.playerId === expired.welcome.playerId));
  await delay(80); assert.equal(expired.messages.length, count, 'Una plaza vencida no recibe nuevos snapshots');
});

// Regresiones del 29 de diciembre: sólo workerd local y cuotas aisladas.
test('perder foco en vestíbulo conserva preparación y anfitrión, incluso al hibernar', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const host = await joined(f, ticket, 'Creador'); const guest = await joined(f, ticket, 'Invitado');
  await prepare([host, guest], ['miga', 'bruma']);
  const before = host.messages.filter(m => m?.type === 'snapshot').at(-1).snapshot;
  host.send('presence', { visible: false });
  const hidden = await guest.wait(snapshotWhere(s => s.revision > before.revision && s.room.players.every(p => p.connected && p.ready)));
  assert.equal(hidden.snapshot.room.hostPlayerId, host.welcome.playerId);
  assert.equal(hidden.snapshot.room.lastActivityAt, before.room.lastActivityAt, 'Presencia no renueva actividad');
  await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
  guest.send('keep_waiting');
  const awake = await guest.wait(snapshotWhere(s => s.epoch !== before.epoch));
  assert.equal(awake.snapshot.restored, false, 'Hibernar un vestíbulo no implica retroceso de partida');
  assert.ok(awake.snapshot.room.players.every(p => p.connected && p.ready));
  assert.equal(awake.snapshot.room.hostPlayerId, host.welcome.playerId);
  host.send('presence', { visible: true }); host.send('start');
  const started = await guest.wait(snapshotWhere(s => s.game !== null));
  assert.equal(started.snapshot.game.rules.heroSpeed, 5.2);
  assert.equal(started.snapshot.game.rules.ghostSpeed, 4.5);
});

test('administración: sólo anfitrión cierra y retira ausentes antes de iniciar; libera cupo sin reembolso', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const host = await joined(f, ticket, 'Creador'); const guest = await joined(f, ticket, 'Invitado');
  guest.send('close_room'); assert.equal((await guest.wait(m => m?.type === 'error' && m.code === 'HOST_ONLY')).code, 'HOST_ONLY');
  host.send('remove_player', { playerId: guest.welcome.playerId });
  await host.wait(m => m?.type === 'error' && m.code !== 'HOST_ONLY');
  assert.equal((await (await f.request('/api/status')).json()).concurrent, 1);
  await new Promise(resolve => { guest.ws.once('close', resolve); guest.ws.close(); });
  const offline = await host.wait(snapshotWhere(s => s.room.players.some(p => p.playerId === guest.welcome.playerId && !p.connected)));
  host.send('remove_player', { playerId: guest.welcome.playerId });
  const removed = await host.wait(snapshotWhere(s => s.revision > offline.snapshot.revision && s.room.players.length === 1));
  assert.equal(removed.snapshot.room.players[0].playerId, host.welcome.playerId);
  const denied = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: guest.welcome.playerId, resumeSecret: guest.welcome.resumeSecret });
  await denied.wait(m => m?.type === 'error' && m.code === 'PLAYER_NOT_FOUND');
  await delay(80);
  host.send('close_room');
  const closed = await host.wait(m => m?.type === 'closed'); assert.equal(closed.code, 'HOST_CLOSED');
  assert.match(closed.message, /anfitrión/);
  const status = await (await f.request('/api/status')).json();
  assert.equal(status.concurrent, 0); assert.equal(status.dailyRemaining, 2); assert.equal(status.available, true);
  await f.create();
});

test('diagnóstico de invitación es de sólo lectura y distingue sala caducada sin reservar otra', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const body = { version: VERSION, roomId: ticket.roomId, invitation: ticket.invitation };
  const check = await f.request('/api/rooms/check', body); assert.equal(check.status, 200);
  assert.equal((await check.json()).phase, 'lobby');
  assert.equal((await f.request('/api/rooms/check', { ...body, invitation: 'A'.repeat(43) })).status, 403);
  assert.equal((await f.request('/api/rooms/check', { ...body, score: 10 })).status, 400);
  assert.equal((await f.request('/api/rooms/check', body, { headers: { origin: 'https://intruso.invalid' } })).status, 403);
  assert.equal((await f.request('/api/rooms/check', { ...body, roomId: 'a'.repeat(32) })).status, 404);
  const host = await joined(f, ticket, 'Creador'); assert.equal(host.welcome.snapshot.room.players.length, 1);
  host.send('close_room'); await host.wait(m => m?.type === 'closed');
  assert.equal((await f.request('/api/rooms/check', body)).status, 404);
  const status = await (await f.request('/api/status')).json(); assert.equal(status.dailyRemaining, 2); assert.equal(status.concurrent, 0);
});

function shortenLimits(replacements) {
  let accelerated = script;
  for (const [name, value] of Object.entries(replacements)) {
    const pattern = new RegExp(`${name}: [^,\\n]+`);
    const next = accelerated.replace(pattern, `${name}: ${value}`);
    assert.notEqual(next, accelerated, `${name} debe acortarse explícitamente sólo en este namespace de prueba`);
    accelerated = next;
  }
  return accelerated;
}

test('alarma de inactividad avisa y cierra aunque lleguen ping/pong; libera el único cupo', async t => {
  const f = await fixture(t, shortenLimits({ lobbyIdleMs: 800, warningMs: 300 }));
  const ticket = await f.create(); const host = await joined(f, ticket, 'Creador');
  const initial = host.welcome.snapshot;
  host.ws.send('ping'); assert.equal(await host.wait(m => m === 'pong'), 'pong');
  const warning = await host.wait(snapshotWhere(s => s.revision > initial.revision && s.serverTime >= s.room.expiresAt - 300));
  assert.equal(warning.snapshot.room.expiresAt, initial.room.expiresAt);
  assert.equal(warning.snapshot.room.lastActivityAt, initial.room.lastActivityAt);
  assert.equal(warning.snapshot.room.expiryReason, 'lobby_inactive');
  const closed = await host.wait(m => m?.type === 'closed'); assert.equal(closed.code, 'LOBBY_INACTIVE');
  const status = await (await f.request('/api/status')).json(); assert.equal(status.concurrent, 0); assert.equal(status.dailyRemaining, 2);
});

test('sala vacía cierra a los dos minutos lógicos sin esperar el techo de vestíbulo', async t => {
  const f = await fixture(t, shortenLimits({ emptyMs: 600 }));
  const ticket = await f.create(); const host = await joined(f, ticket, 'Creador');
  host.send('leave'); await new Promise(resolve => host.ws.once('close', resolve));
  // La exactitud de 120.000 ms se verifica con el reloj puro. Aquí esperamos
  // la entrega eventual de la alarma workerd, cuyo despacho puede retrasarse.
  let status;
  for (let attempts = 0; attempts < 50; attempts++) {
    await delay(100); status = await (await f.request('/api/status')).json();
    if (status.concurrent === 0) break;
  }
  assert.equal(status.concurrent, 0); assert.equal(status.dailyRemaining, 2);
});

// Fiabilidad del 31 de diciembre: todos los tickets y namespaces siguen siendo locales.
for (const count of [2, 5]) {
  test(`${count} sockets: hibernar partida con todos ocultos conserva transporte, atención, secreto y host`, async t => {
    const f = await fixture(t); const ticket = await f.create();
    const clients = [];
    for (let i = 0; i < count; i++) clients.push(await joined(f, ticket, `Persona ${i}`));
    await prepare(clients, ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']);
    clients[0].send('start'); await clients[0].wait(snapshotWhere(s => s.game !== null));
    for (const c of clients) c.send('presence', { visible: false });
    const hidden = await clients[0].wait(snapshotWhere(s => s.room.players.every(p => p.connected && p.present === false)));
    const absentSince = hidden.snapshot.room.players.map(p => p.absentSince);
    assert.deepEqual(hidden.snapshot.room.pauseReasons, ['protagonist_offline', 'all_offline']);
    assert.equal(hidden.snapshot.room.emptySince, null);
    assert.equal(hidden.snapshot.room.hostPlayerId, clients[0].welcome.playerId);
    await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
    clients[1].send('presence', { visible: false });
    const awake = await clients[0].wait(snapshotWhere(s => s.epoch !== hidden.snapshot.epoch));
    assert.equal(awake.snapshot.restored, true);
    assert.equal(awake.snapshot.room.phase, 'paused');
    assert.equal(awake.snapshot.game.phase, 'paused');
    assert.equal(awake.snapshot.room.emptySince, null);
    assert.equal(awake.snapshot.room.hostPlayerId, clients[0].welcome.playerId);
    assert.deepEqual(awake.snapshot.room.players.map(p => p.absentSince), absentSince);
    assert.ok(awake.snapshot.room.players.every(p => p.connected && p.present === false && p.reservationExpiresAt === null && !p.reservationExpired));
    assert.ok(clients.every(c => !c.closed));
    assert.equal((await (await f.request('/api/status')).json()).concurrent, 1);
    if (count === 5) assert.equal((await f.request(`/ws?room=${ticket.roomId}`, undefined, { headers: { upgrade: 'websocket' } })).status, 429);
    clients[1].send('input', { direction: 'left' });
    await clients[1].wait(m => m?.type === 'error' && m.code === 'PLAYER_OFFLINE');
    clients[0].send('presence', { visible: true });
    const visible = await clients[0].wait(snapshotWhere(s => s.revision > awake.snapshot.revision && s.room.phase === 'playing'));
    assert.equal(visible.snapshot.room.hostPlayerId, clients[0].welcome.playerId);
    assert.equal(visible.snapshot.room.roles[0].controller, 'human');
    clients[1].send('presence', { visible: true });
    await clients[0].wait(snapshotWhere(s => s.revision > visible.snapshot.revision && s.room.players[1].present));
    const output = JSON.stringify(visible.snapshot);
    for (const c of clients) assert.ok(!output.includes(c.welcome.resumeSecret));
  });
}

test('reinicio real estando hidden conserva personaje y abre recuperación sólo por el transporte perdido', async t => {
  const f = await fixture(t); const ticket = await f.create();
  const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']);
  hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  hero.send('presence', { visible: false }); ghost.send('presence', { visible: false });
  const hidden = await hero.wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
  assert.ok(hidden.snapshot.room.players.every(p => p.connected && p.reservationExpiresAt === null));
  await f.restart();
  const resumedHero = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: hero.welcome.playerId, resumeSecret: hero.welcome.resumeSecret });
  const own = await resumedHero.wait(m => m?.type === 'welcome');
  assert.notEqual(own.snapshot.epoch, hidden.snapshot.epoch);
  const self = own.snapshot.room.players.find(p => p.playerId === hero.welcome.playerId);
  const peer = own.snapshot.room.players.find(p => p.playerId === ghost.welcome.playerId);
  assert.equal(self.connected, true); assert.equal(self.present, true);
  assert.equal(self.character, 'miga'); assert.equal(self.reservationExpiresAt, null);
  assert.equal(peer.connected, false); assert.equal(peer.present, false);
  assert.equal(peer.reservationExpiresAt - peer.disconnectedAt, 60000);
  const resumedGhost = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: ghost.welcome.resumeSecret });
  const both = await resumedGhost.wait(m => m?.type === 'welcome');
  assert.ok(both.snapshot.room.players.every(p => p.connected && p.present && p.reservationExpiresAt === null && !p.reservationExpired));
  assert.equal(both.snapshot.room.players.length, 2);
});

test('cortes reales repetidos y credenciales falsas no arrastran ni renuevan deadlines en workerd', async t => {
  const f = await fixture(t, shortenLimits({ reservationMs: 1300, ghostTakeoverMs: 100 }));
  const ticket = await f.create(); const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']);
  hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  hero.send('presence', { visible: false }); await hero.wait(snapshotWhere(s => s.room.phase === 'paused'));
  ghost.ws.terminate();
  const first = await hero.wait(snapshotWhere(s => s.room.players[1]?.connected === false));
  const firstDeadline = first.snapshot.room.players[1].reservationExpiresAt;
  const bad = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: 'A'.repeat(43) });
  await bad.wait(m => m?.type === 'error' && m.code === 'INVALID_RESUME_SECRET'); bad.ws.terminate();
  await delay(150);
  const resumed = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: ghost.welcome.resumeSecret });
  const welcome = await resumed.wait(m => m?.type === 'welcome'); resumed.seq = ghost.seq;
  assert.equal(welcome.snapshot.room.players[1].reservationExpiresAt, null);
  assert.equal(welcome.snapshot.room.players[1].disconnectedAt, null);
  assert.equal(welcome.snapshot.room.players[1].reservationExpired, false);
  await delay(Math.max(0, firstDeadline - Date.now() + 100));
  resumed.send('presence', { visible: false });
  const hidden = await hero.wait(snapshotWhere(s => s.revision > welcome.snapshot.revision && s.room.players[1].present === false));
  assert.equal(hidden.snapshot.room.players[1].connected, true);
  assert.equal(hidden.snapshot.room.players[1].reservationExpiresAt, null);
  resumed.ws.terminate();
  const second = await hero.wait(snapshotWhere(s => s.revision > hidden.snapshot.revision && s.room.players[1].connected === false));
  const absent = second.snapshot.room.players[1];
  assert.equal(absent.reservationExpiresAt - absent.disconnectedAt, 1300);
  assert.ok(absent.reservationExpiresAt > firstDeadline);
  const invalid = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: 'B'.repeat(43) });
  await invalid.wait(m => m?.type === 'error' && m.code === 'INVALID_RESUME_SECRET'); invalid.ws.terminate();
  hero.send('presence', { visible: false });
  const unchanged = await hero.wait(snapshotWhere(s => s.revision > second.snapshot.revision));
  assert.equal(unchanged.snapshot.room.players[1].reservationExpiresAt, absent.reservationExpiresAt);
  await hero.wait(snapshotWhere(s => s.room.players[1]?.reservationExpired));
  const expired = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: ghost.welcome.resumeSecret });
  await expired.wait(m => m?.type === 'error' && m.code === 'RESUME_EXPIRED');
  assert.ok(!hero.messages.some(m => m?.type === 'closed'));
});

test('dos y cinco sockets reales permanecen ocultos más de sesenta segundos y admiten otra alternancia', { timeout: 80000 }, async t => {
  const fixtures = [];
  for (const count of [2, 5]) {
    const f = await fixture(t); const ticket = await f.create(); const clients = [];
    for (let i = 0; i < count; i++) clients.push(await joined(f, ticket, `Persona ${i}`));
    await prepare(clients, ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']);
    clients[0].send('start'); await clients[0].wait(snapshotWhere(s => s.game !== null));
    for (const c of clients) c.send('presence', { visible: false });
    const hidden = await clients[0].wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
    fixtures.push({ f, ticket, clients, hidden: hidden.snapshot });
  }
  // Tiempo real completo, sin acortar ROOM_LIMITS ni depender de reloj de pared del cliente.
  await delay(61050);
  for (const { f, clients, hidden } of fixtures) {
    clients[0].send('presence', { visible: true });
    const visible = await clients[0].wait(snapshotWhere(s => s.revision > hidden.revision && s.room.players[0].present));
    assert.ok(visible.snapshot.serverTime - hidden.serverTime > 60000);
    assert.ok(visible.snapshot.room.players.every(p => p.connected && p.reservationExpiresAt === null && !p.reservationExpired));
    assert.equal(visible.snapshot.room.emptySince, null);
    assert.equal(visible.snapshot.room.hostPlayerId, clients[0].welcome.playerId);
    clients[0].send('presence', { visible: false });
    const again = await clients[0].wait(snapshotWhere(s => s.revision > visible.snapshot.revision && s.room.players[0].present === false));
    assert.equal(again.snapshot.room.phase, 'paused');
    assert.equal(again.snapshot.room.closure, null);
    assert.ok(again.snapshot.room.players.every(p => p.connected && p.reservationExpiresAt === null));
    assert.ok(clients.every(c => !c.closed));
    const status = await (await f.request('/api/status')).json();
    assert.equal(status.concurrent, 1); assert.equal(status.dailyRemaining, 2);
  }
});

for (const count of [2, 5]) {
  test(`${count} sockets: resultado autoritativo seguido de ocultación y plaza vencida sólo cierra por techo global`, async t => {
    // Fixture local: partir de un resultado del motor permite ensayar el transporte
    // sin jugar tres niveles ni modificar el motor o los archivos de producción.
    const limited = shortenLimits({ reservationMs: 250, matchMs: 1500 });
    const completed = limited.replace(/this\.matchId\+\+;\s*this\.events = \[\];/, '$& this.game.phase = "won"; this.game.score = 3210; this.game.lives = 2; this.model.finishMatch(now);');
    assert.notEqual(completed, limited, 'El resultado sólo se prepara en este Worker de prueba');
    const f = await fixture(t, completed); const ticket = await f.create(); const clients = [];
    for (let i = 0; i < count; i++) clients.push(await joined(f, ticket, `Persona ${i}`));
    await prepare(clients, ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']);
    clients[0].send('start');
    const won = await clients[1].wait(snapshotWhere(s => s.game?.phase === 'won'));
    for (const c of clients) c.send('presence', { visible: false });
    const hidden = await clients[1].wait(snapshotWhere(s => s.revision > won.snapshot.revision));
    assert.equal(hidden.snapshot.game.phase, 'won');
    assert.ok(hidden.snapshot.room.players.every(p => p.connected && p.present && p.absentSince === null));
    clients[0].ws.terminate();
    const absent = await clients[1].wait(snapshotWhere(s => s.room.players[0].connected === false));
    assert.equal(absent.snapshot.room.closure, null);
    const expired = await clients[1].wait(snapshotWhere(s => s.room.players[0].reservationExpired));
    assert.equal(expired.snapshot.game.phase, 'won');
    assert.equal(expired.snapshot.game.score, 3210);
    assert.equal(expired.snapshot.game.lives, 2);
    assert.equal(expired.snapshot.room.closure, null);
    assert.deepEqual(expired.snapshot.room.pauseReasons, []);
    assert.equal(expired.snapshot.room.emptySince, null);
    assert.equal(expired.snapshot.room.expiryReason, 'match_expired');
    const closed = await clients[1].wait(m => m?.type === 'closed');
    assert.equal(closed.code, 'MATCH_EXPIRED');
    const final = clients[1].messages.filter(m => m?.type === 'snapshot').at(-1).snapshot;
    assert.equal(final.game.phase, 'won'); assert.equal(final.game.score, 3210); assert.equal(final.game.lives, 2);
    assert.equal(final.room.closure.reason, 'match_expired');
    assert.ok(!clients[1].messages.some(m => m?.type === 'closed' && m.code === 'PROTAGONIST_TIMEOUT'));
  });
}

test('hibernación de checkpoint legado conectado descarta deadline antiguo sin recrear credenciales invalidadas', async t => {
  const legacy = script.replace('this.model = restoreRoomModel(saved.model);', `
    for (const p of saved.model.players) {
      p.connected = true; p.disconnectedAt = Date.now() - 70000;
      p.reservationExpiresAt = Date.now() - 10000;
      delete p.present; delete p.absentSince;
    }
    saved.model.players[1].reservationExpired = true;
    saved.model.players[1].resumeSecretHash = null;
    this.model = restoreRoomModel(saved.model);`);
  assert.notEqual(legacy, script, 'La compatibilidad antigua sólo se inyecta en el fixture');
  const f = await fixture(t, legacy); const ticket = await f.create();
  const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']);
  hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  hero.send('presence', { visible: false }); ghost.send('presence', { visible: false });
  const hidden = await hero.wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
  await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
  hero.send('presence', { visible: false });
  const awake = await hero.wait(snapshotWhere(s => s.epoch !== hidden.snapshot.epoch));
  assert.equal(awake.snapshot.room.players[0].connected, true);
  assert.equal(awake.snapshot.room.players[0].present, false);
  assert.equal(awake.snapshot.room.players[0].reservationExpiresAt, null);
  assert.equal(awake.snapshot.room.players[1].connected, false);
  assert.equal(awake.snapshot.room.players[1].reservationExpired, true);
  assert.equal(awake.snapshot.room.hostPlayerId, hero.welcome.playerId);
  assert.equal(awake.snapshot.room.emptySince, null);
  await ghost.wait(m => m?.type === 'error' && m.code === 'RESUME_EXPIRED');
  const denied = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: ghost.welcome.playerId, resumeSecret: ghost.welcome.resumeSecret });
  await denied.wait(m => m?.type === 'error' && m.code === 'RESUME_EXPIRED');
  assert.ok(!hero.messages.some(m => m?.type === 'closed'));
});

test('alarma al despertar partida hibernada y oculta completa cierre global vencido sin abortar constructor', async t => {
  const f = await fixture(t, shortenLimits({ matchMs: 600 })); const ticket = await f.create();
  const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']);
  hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  hero.send('presence', { visible: false }); ghost.send('presence', { visible: false });
  await hero.wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
  await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
  const closed = await hero.wait(m => m?.type === 'closed');
  assert.equal(closed.code, 'MATCH_EXPIRED');
  assert.equal((await (await f.request('/api/status')).json()).concurrent, 0);
});

// Compatibilidad detectada por la revisión independiente del 31dic.
// Sólo la representación privada del fixture se convierte al formato antiguo;
// sockets, hibernación, mensajes y límites publicados son los reales.
function hiddenLegacyScript(age = 70000) {
  const marker = 'saved.model = normalizeLegacyPresence(saved.model,';
  const converted = script.replace(marker, `
    saved.model.createdAt -= ${age};
    saved.model.startedAt -= ${age};
    const legacyAbsentAt = Date.now() - 70000;
    saved.model.now = legacyAbsentAt;
    saved.model.lastActivityAt = legacyAbsentAt;
    saved.model.emptySince = legacyAbsentAt;
    saved.model.hostPlayerId = null;
    for (const p of saved.model.players) {
      p.connected = false; p.disconnectedAt = legacyAbsentAt;
      p.reservationExpiresAt = legacyAbsentAt + 60000;
      delete p.present; delete p.absentSince;
    }
    ${marker}`);
  assert.notEqual(converted, script, 'Convertir únicamente el checkpoint privado antes de normalizarlo');
  return converted;
}
for (const count of [2, 5]) {
  test(`${count} sockets legados ocultos sobreviven hibernación más allá del falso deadline sin recrear plazas`, async t => {
    const f = await fixture(t, hiddenLegacyScript()); const ticket = await f.create(); const clients = [];
    for (let i = 0; i < count; i++) clients.push(await joined(f, ticket, `Legado ${i}`));
    await prepare(clients, ['miga', 'bruma', 'eco', 'nimbo', 'lumbre']);
    clients[0].send('start'); await clients[0].wait(snapshotWhere(s => s.game !== null));
    for (const c of clients) c.send('presence', { visible: false });
    const hidden = await clients[0].wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
    await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
    clients[1].send('presence', { visible: false });
    const awake = await clients[0].wait(snapshotWhere(s => s.epoch !== hidden.snapshot.epoch));
    assert.equal(awake.snapshot.room.players.length, count);
    assert.equal(awake.snapshot.room.phase, 'paused'); assert.equal(awake.snapshot.room.closure, null);
    assert.equal(awake.snapshot.room.emptySince, null); assert.equal(awake.snapshot.room.hostPlayerId, clients[0].welcome.playerId);
    assert.ok(awake.snapshot.room.players.every(p => p.connected && p.present === false && p.reservationExpiresAt === null && !p.reservationExpired));
    assert.ok(clients.every(c => !c.closed));
    clients[0].send('presence', { visible: true });
    const visible = await clients[1].wait(snapshotWhere(s => s.revision > awake.snapshot.revision && s.room.phase === 'playing'));
    assert.equal(visible.snapshot.room.players[0].controller, 'human');
    const original = clients[count - 1]; original.ws.close();
    await clients[0].wait(snapshotWhere(s => s.revision > visible.snapshot.revision && s.room.players[count - 1].connected === false));
    const resumed = await f.connect(ticket, { type: 'resume', version: VERSION, playerId: original.welcome.playerId, resumeSecret: original.welcome.resumeSecret });
    const welcome = await resumed.wait(m => m?.type === 'welcome');
    assert.equal(welcome.playerId, original.welcome.playerId); assert.equal(welcome.snapshot.room.players.length, count);
    assert.equal(welcome.snapshot.room.players[count - 1].reservationExpiresAt, null);
  });
}
test('normalizar el falso corte legado no evita el techo global de partida al despertar', async t => {
  const f = await fixture(t, hiddenLegacyScript(1800100)); const ticket = await f.create();
  const hero = await joined(f, ticket, 'Miga'); const ghost = await joined(f, ticket, 'Bruma');
  await prepare([hero, ghost], ['miga', 'bruma']); hero.send('start'); await hero.wait(snapshotWhere(s => s.game !== null));
  hero.send('presence', { visible: false }); ghost.send('presence', { visible: false });
  await hero.wait(snapshotWhere(s => s.room.players.every(p => p.present === false)));
  await f.mf.unsafeEvictDurableObject('laberinto-network', 'LaberintoRoom', { name: ticket.roomId, webSockets: 'hibernate' });
  ghost.send('presence', { visible: false });
  const closed = await hero.wait(m => m?.type === 'closed'); assert.equal(closed.code, 'MATCH_EXPIRED');
  assert.equal((await (await f.request('/api/status')).json()).concurrent, 0);
});
