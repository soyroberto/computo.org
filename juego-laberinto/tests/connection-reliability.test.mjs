import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomModel, ROOM_LIMITS, exportRoomModel, restoreRoomModel } from '../.build/server/room-model.js';

const characters = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
const secret = id => `hash-local-${id}`;
const player = (room, id) => room.snapshot().players.find(p => p.playerId === id);
const privatePlayer = (room, id) => exportRoomModel(room).players.find(p => p.playerId === id);
const fails = (code, fn) => assert.throws(fn, error => error.code === code);
function ready(count = 2, start = true) {
  const room = new RoomModel({ invitationId: 'sólo-pruebas-locales', createdAt: 0 });
  for (let i = 0; i < count; i++) {
    const id = `p${i}`;
    room.join({ playerId: id, nickname: `Persona ${i}`, resumeSecretHash: secret(id) }, 0);
    room.select(id, characters[i], 0); room.setReady(id, true);
  }
  if (start) room.start('p0', 0);
  return room;
}
function liveReservation(room, id) {
  const p = player(room, id);
  assert.equal(p.connected, true);
  assert.equal(p.disconnectedAt, null);
  assert.equal(p.reservationExpiresAt, null);
  assert.equal(p.reservationExpired, false);
  assert.equal(privatePlayer(room, id).resumeSecretHash, secret(id));
}

for (const count of [2, 5]) {
  test(`${count} plazas: ocultar fantasma, volver, pasar un minuto y ocultar otra vez no gasta recuperación`, () => {
    const room = ready(count);
    room.setPresence('p1', false, 1000);
    assert.equal(player(room, 'p1').controller, 'waiting');
    assert.equal(player(room, 'p1').absentSince, 1000);
    liveReservation(room, 'p1');
    room.update(3999); assert.equal(player(room, 'p1').controller, 'waiting');
    room.update(4000); assert.equal(player(room, 'p1').controller, 'ai');
    room.setPresence('p1', false, 5000);
    assert.equal(player(room, 'p1').absentSince, 1000, 'Repetir presencia no aplaza IA');
    room.setPresence('p1', true, 10000);
    assert.equal(player(room, 'p1').controller, 'human');
    assert.equal(player(room, 'p1').absentSince, null);
    room.update(71000);
    room.setPresence('p1', false, 72000);
    assert.equal(player(room, 'p1').controller, 'waiting');
    assert.equal(player(room, 'p1').absentSince, 72000);
    room.update(75000); assert.equal(player(room, 'p1').controller, 'ai');
    room.setPresence('p1', true, 150000);
    liveReservation(room, 'p1');
    assert.equal(room.snapshot().phase, 'playing');
    assert.equal(room.snapshot().hostPlayerId, 'p0');
    assert.equal(room.snapshot().emptySince, null);
    assert.equal(room.snapshot().players.length, count);
    assert.equal(room.snapshot().lastActivityAt, 0);
  });

  test(`${count} plazas: Miga oculta y todos sin atención pausan sin vacío, caducidad ni transferencia`, () => {
    const room = ready(count);
    room.accumulateActive(1234);
    for (let i = 0; i < count; i++) room.setPresence(`p${i}`, false, 1000 + i);
    assert.deepEqual(room.snapshot().pauseReasons, ['protagonist_offline', 'all_offline']);
    assert.equal(room.snapshot().phase, 'paused');
    assert.equal(room.snapshot().hostPlayerId, 'p0');
    assert.equal(room.snapshot().emptySince, null);
    room.accumulateActive(ROOM_LIMITS.activeMs);
    room.update(180000);
    assert.equal(room.snapshot().closure, null);
    assert.equal(room.snapshot().activeMs, 1234);
    assert.equal(room.snapshot().expiresAt, ROOM_LIMITS.matchMs);
    for (let i = 0; i < count; i++) liveReservation(room, `p${i}`);
    room.setPresence('p0', true, 180001);
    assert.equal(room.snapshot().phase, 'playing');
    assert.deepEqual(room.snapshot().pauseReasons, []);
    room.setPresence('p0', false, 180002);
    assert.equal(player(room, 'p0').absentSince, 180002);
    assert.equal(room.snapshot().closure, null);
  });

  test(`${count} plazas: vestíbulo oculto conserva preparación, anfitrión, límite de cinco minutos y cupo`, () => {
    const room = ready(count, false);
    for (let i = 0; i < count; i++) room.setPresence(`p${i}`, false, 1000 + i);
    assert.ok(room.snapshot().players.every(p => p.present && p.ready && p.connected && p.absentSince === null));
    assert.equal(room.snapshot().hostPlayerId, 'p0');
    assert.equal(room.snapshot().emptySince, null);
    fails('PLAYER_CONNECTED', () => room.removePlayer('p0', 'p1', 2000));
    room.update(299999); assert.equal(room.snapshot().phase, 'lobby');
    room.update(300000); assert.equal(room.snapshot().closure.reason, 'lobby_inactive');
    assert.equal(room.snapshot().closure.at, 300000);
  });
}

for (const id of ['p0', 'p1']) {
  test(`${id}: ocultación seguida de corte real inicia sesenta segundos desde el corte, no desde atención`, () => {
    const room = ready();
    room.setPresence(id, false, 1000);
    room.update(100000);
    room.disconnect(id, 100001);
    assert.equal(player(room, id).absentSince, 1000);
    assert.equal(player(room, id).disconnectedAt, 100001);
    assert.equal(player(room, id).reservationExpiresAt, 160001);
    room.disconnect(id, 150000);
    fails('PLAYER_OFFLINE', () => room.setPresence(id, true, 150001));
    assert.equal(player(room, id).reservationExpiresAt, 160001);
    room.resume(id, secret(id), 160000);
    liveReservation(room, id);
    room.disconnect(id, 170000);
    assert.equal(player(room, id).reservationExpiresAt, 230000);
  });
}

for (const offset of [-1, 0, 1]) {
  test(`frontera de recuperación deadline ${offset >= 0 ? '+' : ''}${offset} ms tras dos cortes`, () => {
    const room = ready();
    room.disconnect('p1', 1000);
    room.resume('p1', secret('p1'), 60999);
    liveReservation(room, 'p1');
    room.update(130000);
    room.disconnect('p1', 130001);
    room.disconnect('p1', 160001);
    const deadline = 190001;
    assert.equal(player(room, 'p1').reservationExpiresAt, deadline);
    if (offset < 0) {
      room.resume('p1', secret('p1'), deadline + offset);
      liveReservation(room, 'p1');
    } else {
      fails('RESUME_EXPIRED', () => room.resume('p1', secret('p1'), deadline + offset));
      assert.equal(player(room, 'p1').connected, false);
      assert.equal(privatePlayer(room, 'p1').resumeSecretHash, null);
      assert.equal(player(room, 'p1').reservationExpiresAt, deadline);
    }
  });
}

test('credenciales falsas, IDs ajenos y desconexiones repetidas no renuevan deadline ni secreto', () => {
  const room = ready();
  room.disconnect('p1', 1000);
  for (const now of [2000, 30000, 60999]) {
    fails('INVALID_RESUME_SECRET', () => room.resume('p1', 'falso', now));
    fails('PLAYER_NOT_FOUND', () => room.resume('ajeno', secret('p1'), now));
    room.disconnect('p1', now);
    assert.equal(player(room, 'p1').disconnectedAt, 1000);
    assert.equal(player(room, 'p1').reservationExpiresAt, 61000);
    assert.equal(privatePlayer(room, 'p1').resumeSecretHash, secret('p1'));
  }
  room.update(61000);
  fails('RESUME_EXPIRED', () => room.resume('p1', secret('p1'), 61001));
  assert.equal(privatePlayer(room, 'p1').resumeSecretHash, null);
});

test('presencia no puede sustituir autenticación ni transferir administración de un anfitrión oculto', () => {
  const room = ready();
  room.setPresence('p0', false, 1000);
  assert.equal(room.snapshot().hostPlayerId, 'p0');
  fails('HOST_ONLY', () => room.closeRoom('p1', 1001));
  fails('INVALID_ARGUMENT', () => room.setPresence('p0', 'true', 1002));
  room.disconnect('p0', 1003);
  assert.equal(room.snapshot().hostPlayerId, 'p1');
  fails('PLAYER_OFFLINE', () => room.setPresence('p0', true, 1004));
  fails('INVALID_RESUME_SECRET', () => room.resume('p0', 'falso', 1005));
  room.resume('p0', secret('p0'), 1006);
  assert.equal(room.snapshot().hostPlayerId, 'p1');
  liveReservation(room, 'p0');
});

for (const id of ['p0', 'p1']) {
  test(`checkpoint formato 1 conserva ausencia de ${id} y credenciales más allá de sesenta segundos`, () => {
    const room = ready();
    room.setPresence(id, false, 1000);
    room.update(65000);
    const saved = structuredClone(exportRoomModel(room));
    assert.equal(saved.format, 1);
    const restored = restoreRoomModel(saved);
    assert.deepEqual(restored.snapshot(), room.snapshot());
    assert.equal(player(restored, id).absentSince, 1000);
    liveReservation(restored, id);
    restored.update(130000);
    const twice = restoreRoomModel(exportRoomModel(restored));
    twice.setPresence(id, true, 130001);
    assert.equal(player(twice, id).controller, 'human');
    liveReservation(twice, id);
    twice.disconnect(id, 140000);
    assert.equal(player(twice, id).reservationExpiresAt, 200000);
  });
}

test('checkpoint anterior sin campos de presencia conserva transporte y cancela sólo deadlines resueltos', () => {
  const saved = exportRoomModel(ready());
  saved.now = 70000;
  for (const p of saved.players) {
    delete p.present; delete p.absentSince;
    p.disconnectedAt = 1000; p.reservationExpiresAt = 61000;
  }
  const restored = restoreRoomModel(saved);
  restored.update(70000);
  for (const p of restored.snapshot().players) {
    liveReservation(restored, p.playerId);
    assert.equal(p.present, true); assert.equal(p.absentSince, null);
  }
  restored.disconnect('p1', 80000);
  assert.equal(player(restored, 'p1').reservationExpiresAt, 140000);
});

for (const corruption of ['expired', 'missing_hash']) {
  test(`checkpoint conectado antiguo ${corruption} no recrea un secreto ya invalidado`, () => {
    const saved = exportRoomModel(ready());
    const p = saved.players.find(p => p.playerId === 'p1');
    p.disconnectedAt = 1000; p.reservationExpiresAt = 61000;
    if (corruption === 'expired') p.reservationExpired = true;
    else p.resumeSecretHash = null;
    const restored = restoreRoomModel(saved);
    restored.update(70000);
    assert.equal(player(restored, 'p1').connected, false);
    assert.equal(player(restored, 'p1').present, false);
    assert.equal(player(restored, 'p1').reservationExpired, true);
    assert.equal(privatePlayer(restored, 'p1').resumeSecretHash, null);
    fails('RESUME_EXPIRED', () => restored.resume('p1', secret('p1'), 70001));
  });
}

test('checkpoint desconectado conserva deadline y caduca sin ofrecer otra ventana al restaurar', () => {
  const room = ready(); room.disconnect('p1', 1000);
  const restored = restoreRoomModel(exportRoomModel(room));
  restored.disconnect('p1', 60000);
  assert.equal(player(restored, 'p1').reservationExpiresAt, 61000);
  restored.update(61000);
  fails('RESUME_EXPIRED', () => restored.resume('p1', secret('p1'), 61001));
});

for (const count of [2, 5]) {
  test(`${count} plazas: resultado natural ignora ocultación y timeout de Miga; conserva techos y presupuesto`, () => {
    const room = ready(count); room.accumulateActive(2000); room.finishMatch(1000);
    for (let i = 0; i < count; i++) room.setPresence(`p${i}`, false, 1001 + i);
    assert.ok(room.snapshot().players.every(p => p.connected && p.present && p.absentSince === null));
    assert.deepEqual(room.snapshot().pauseReasons, []);
    room.disconnect('p0', 2000);
    room.update(62000);
    assert.equal(room.snapshot().closure, null);
    assert.equal(player(room, 'p0').reservationExpired, true);
    assert.equal(room.snapshot().expiryReason, 'match_expired');
    room.accumulateActive(ROOM_LIMITS.activeMs);
    assert.equal(room.snapshot().activeMs, 2000);
    for (let i = 1; i < count; i++) room.disconnect(`p${i}`, 63000);
    assert.equal(room.snapshot().emptySince, 63000);
    assert.equal(room.snapshot().expiresAt, 183000);
    room.update(182999); assert.equal(room.snapshot().closure, null);
    room.update(183000); assert.equal(room.snapshot().closure.reason, 'room_empty');
    assert.equal(room.snapshot().closure.at, 183000);
  });
}

test('resultado con transporte vivo y pestañas ocultas sólo cierra por el techo de partida', () => {
  const room = ready(); room.finishMatch(1);
  room.setPresence('p0', false, 2); room.setPresence('p1', false, 3);
  const restored = restoreRoomModel(exportRoomModel(room));
  restored.update(ROOM_LIMITS.matchMs - 1);
  assert.equal(restored.snapshot().phase, 'playing');
  assert.equal(restored.snapshot().closure, null);
  assert.equal(restored.snapshot().emptySince, null);
  restored.update(ROOM_LIMITS.matchMs);
  assert.equal(restored.snapshot().closure.reason, 'match_expired');
  assert.equal(restored.snapshot().closure.at, ROOM_LIMITS.matchMs);
});
