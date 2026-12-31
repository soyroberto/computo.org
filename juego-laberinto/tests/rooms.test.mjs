import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomModel, RoomError, ROOM_LIMITS } from '../.build/server/room-model.js';

const characters = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
const invitationId = 'invitacion-no-es-secreto-de-recuperacion';
const secret = (id) => `hash-opaco-${id}`;
const room = (createdAt = 0) => new RoomModel({ invitationId, createdAt });
const player = (model, id) => model.snapshot().players.find((entry) => entry.playerId === id);
const role = (model, character) => model.snapshot().roles.find((entry) => entry.character === character);

function add(model, id, character = null, now = 0) {
  model.join({ playerId: id, nickname: `Persona ${id}`, resumeSecretHash: secret(id) }, now);
  if (character !== null) model.select(id, character, now);
}

function prepared(started = false, now = 0, createdAt = 0) {
  const model = room(createdAt);
  add(model, 'host', 'bruma', now);
  add(model, 'hero', 'miga', now);
  model.setReady('host', true);
  model.setReady('hero', true);
  if (started) model.start('host', now);
  return model;
}

function fails(code, action) {
  assert.throws(action, (error) => {
    assert.ok(error instanceof RoomError);
    assert.equal(error.code, code);
    assert.ok(error.message.length > 0);
    assert.ok(!error.message.includes('hash-opaco'));
    return true;
  });
}

function technical(model, reason, at) {
  const snapshot = model.snapshot();
  assert.equal(snapshot.phase, 'closed');
  assert.deepEqual(snapshot.closure, { kind: 'technical', reason, at, winner: null });
  assert.equal(snapshot.winner, null);
}

test('una sala vacía tiene cinco roles y no inventa humanos, anfitrión ni IA en vestíbulo', () => {
  const model = room(42);
  const state = model.snapshot();
  assert.equal(state.phase, 'lobby');
  assert.equal(state.createdAt, 42);
  assert.equal(state.startedAt, null);
  assert.equal(state.hostPlayerId, null);
  assert.deepEqual(state.players, []);
  assert.deepEqual(state.roles.map((entry) => entry.character), characters);
  assert.ok(state.roles.every((entry) => entry.controller === 'none' && entry.playerId === null));
  assert.equal(state.closure, null);
});

test('cinco plazas humanas como máximo y sexta incorporación sin efectos parciales', () => {
  const model = room();
  characters.forEach((character, index) => add(model, `p${index}`, character));
  const before = model.snapshot();
  fails('ROOM_FULL', () => add(model, 'sixth'));
  assert.deepEqual(model.snapshot(), before);
  assert.equal(model.snapshot().players.length, 5);
});

test('selección exclusiva y atómica: un rechazo conserva rol anterior y listo', () => {
  const model = room();
  add(model, 'a', 'miga');
  add(model, 'b', 'eco');
  model.setReady('b', true);
  const before = model.snapshot();
  fails('CHARACTER_TAKEN', () => model.select('b', 'miga', 0));
  assert.deepEqual(model.snapshot(), before);
  assert.equal(player(model, 'b').character, 'eco');
  assert.equal(player(model, 'b').ready, true);
});

test('sólo existen los cinco CharacterId compartidos', () => {
  const model = room();
  add(model, 'a');
  for (const character of characters) {
    model.select('a', character, 0);
    assert.equal(player(model, 'a').character, character);
  }
  fails('CHARACTER_INVALID', () => model.select('a', 'pacman', 0));
  assert.equal(player(model, 'a').character, 'lumbre');
});

test('join duplicado no reemplaza credenciales ni permite apropiarse de una plaza', () => {
  const model = room();
  add(model, 'a', 'miga');
  fails('PLAYER_EXISTS', () => model.join({ playerId: 'a', nickname: 'Intruso', resumeSecretHash: 'otro' }, 0));
  model.disconnect('a', 10);
  fails('INVALID_RESUME_SECRET', () => model.resume('a', 'otro', 11));
  model.resume('a', secret('a'), 12);
  assert.equal(player(model, 'a').nickname, 'Persona a');
  assert.equal(player(model, 'a').character, 'miga');
});

test('cambiar de personaje antes de inicio reinicia listo, repetir el mismo no', () => {
  const model = room();
  add(model, 'a', 'miga');
  model.setReady('a', true);
  model.select('a', 'miga', 0);
  assert.equal(player(model, 'a').ready, true);
  model.select('a', 'nimbo', 0);
  assert.equal(player(model, 'a').ready, false);
  assert.equal(role(model, 'miga').playerId, null);
});

test('listo requiere rol y el indicador debe ser booleano', () => {
  const model = room();
  add(model, 'a');
  fails('CHARACTER_REQUIRED', () => model.setReady('a', true));
  fails('INVALID_ARGUMENT', () => model.setReady('a', 'sí'));
  assert.equal(player(model, 'a').ready, false);
});

test('el anfitrión puede ser fantasma y la partida reserva IA para fantasmas no elegidos', () => {
  const model = prepared();
  assert.equal(model.snapshot().hostPlayerId, 'host');
  assert.equal(player(model, 'host').character, 'bruma');
  model.start('host', 100);
  assert.equal(model.snapshot().phase, 'playing');
  assert.equal(model.snapshot().startedAt, 100);
  assert.equal(role(model, 'miga').controller, 'human');
  assert.equal(role(model, 'bruma').controller, 'human');
  for (const character of ['eco', 'nimbo', 'lumbre']) {
    assert.deepEqual(role(model, character), { character, playerId: null, controller: 'ai' });
  }
});

test('sólo el anfitrión inicia, aunque otra persona controle Miga', () => {
  const model = prepared();
  fails('HOST_ONLY', () => model.start('hero', 0));
  assert.equal(model.snapshot().phase, 'lobby');
});

test('una sola persona lista con Miga no puede iniciar', () => {
  const model = room();
  add(model, 'a', 'miga');
  model.setReady('a', true);
  fails('NOT_ENOUGH_HUMANS', () => model.start('a', 0));
});

test('dos humanos fantasma listos sin protagonista no pueden iniciar', () => {
  const model = room();
  add(model, 'a', 'bruma');
  add(model, 'b', 'eco');
  model.setReady('a', true);
  model.setReady('b', true);
  fails('PROTAGONIST_REQUIRED', () => model.start('a', 0));
  assert.equal(model.snapshot().startedAt, null);
});

test('el inicio requiere que todos los humanos estén listos', () => {
  const model = prepared();
  model.setReady('hero', false);
  fails('NOT_ALL_READY', () => model.start('host', 0));
  assert.equal(model.snapshot().phase, 'lobby');
  model.setReady('hero', true);
  model.start('host', 0);
  assert.equal(model.snapshot().phase, 'playing');
});

test('no se inicia dejando una plaza humana desconectada ni se marca lista estando offline', () => {
  const model = prepared();
  add(model, 'third', 'eco');
  model.setReady('third', true);
  model.disconnect('third', 10);
  fails('PLAYER_OFFLINE', () => model.setReady('third', true));
  fails('PLAYER_OFFLINE', () => model.start('host', 10));
  assert.equal(player(model, 'third').ready, false);
});

test('al iniciar se bloquean personajes, listo y nuevas plazas humanas', () => {
  const model = prepared(true);
  const before = model.snapshot();
  fails('ROLES_LOCKED', () => model.select('host', 'eco', 0));
  fails('ROOM_STARTED', () => model.setReady('host', false));
  fails('ROOM_STARTED', () => add(model, 'new', 'lumbre'));
  fails('ROOM_STARTED', () => model.start('host', 0));
  assert.deepEqual(model.snapshot(), before);
});

test('fantasma desconectado espera exactamente 3 s y luego pasa a IA sin pausar Miga', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  assert.equal(player(model, 'host').controller, 'waiting');
  model.update(3_999);
  assert.equal(player(model, 'host').controller, 'waiting');
  model.update(4_000);
  assert.equal(player(model, 'host').controller, 'ai');
  assert.equal(model.snapshot().phase, 'playing');
  assert.equal(player(model, 'host').reservationExpiresAt, 61_000);
});

test('recuperación con hash correcto devuelve exactamente el mismo rol de la IA al humano', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  model.update(4_000);
  assert.equal(role(model, 'bruma').controller, 'ai');
  model.resume('host', secret('host'), 20_000);
  assert.equal(player(model, 'host').connected, true);
  assert.equal(player(model, 'host').character, 'bruma');
  assert.equal(role(model, 'bruma').controller, 'human');
  assert.equal(role(model, 'eco').playerId, null);
  assert.equal(player(model, 'host').disconnectedAt, null);
  assert.equal(player(model, 'host').reservationExpiresAt, null);
  assert.equal(player(model, 'host').reservationExpired, false);
});

test('hash incorrecto, vacío o identificador de invitación rechazan recuperación', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  const before = model.snapshot();
  for (const wrong of ['incorrecto', '', invitationId, secret('hero')]) {
    fails('INVALID_RESUME_SECRET', () => model.resume('host', wrong, 1_000));
  }
  fails('PLAYER_NOT_FOUND', () => model.resume('unknown', secret('host'), 1_000));
  assert.deepEqual(model.snapshot(), before);
});

test('ningún snapshot expone invitationId, secretos ni hashes en toda la transición', () => {
  const model = room();
  const snapshots = [model.snapshot()];
  snapshots.push(model.join({ playerId: 'host', nickname: 'Anfitrión', resumeSecretHash: secret('host') }, 0));
  snapshots.push(model.select('host', 'bruma', 0));
  add(model, 'hero', 'miga');
  snapshots.push(model.setReady('host', true));
  model.setReady('hero', true);
  snapshots.push(model.start('host', 0));
  snapshots.push(model.disconnect('host', 1));
  snapshots.push(model.resume('host', secret('host'), 2));
  snapshots.push(model.closeTechnical('active_expired', 3));
  for (const snapshot of snapshots) {
    const json = JSON.stringify(snapshot);
    for (const privateValue of [invitationId, secret('host'), secret('hero'), 'resumeSecretHash', 'invitationId']) {
      assert.ok(!json.includes(privateValue), `No debe aparecer ${privateValue}`);
    }
  }
});

test('al cumplirse 60 s el fantasma conserva rol como IA y su secreto ya no funciona', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  model.update(60_999);
  assert.equal(player(model, 'host').reservationExpired, false);
  model.update(61_000);
  assert.equal(player(model, 'host').reservationExpired, true);
  assert.equal(player(model, 'host').controller, 'ai');
  assert.equal(role(model, 'bruma').playerId, 'host');
  fails('RESUME_EXPIRED', () => model.resume('host', secret('host'), 61_000));
  fails('ROOM_STARTED', () => add(model, 'replacement', 'bruma', 61_000));
  model.update(120_000);
  assert.equal(player(model, 'host').controller, 'ai');
  assert.equal(model.snapshot().phase, 'playing');
});

test('cada recuperación válida cancela su corte; repetir una misma caída no renueva IA ni reserva', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  model.resume('host', secret('host'), 2_000);
  assert.equal(player(model, 'host').reservationExpiresAt, null);
  model.disconnect('host', 2_500);
  model.update(5_499);
  assert.equal(player(model, 'host').controller, 'waiting');
  model.update(5_500);
  assert.equal(player(model, 'host').controller, 'ai');
  model.resume('host', secret('host'), 30_000);
  model.disconnect('host', 50_000);
  model.disconnect('host', 59_000);
  assert.equal(player(model, 'host').disconnectedAt, 50_000);
  assert.equal(player(model, 'host').reservationExpiresAt, 110_000);
  model.update(109_999);
  assert.equal(player(model, 'host').reservationExpired, false);
  model.update(110_000);
  fails('RESUME_EXPIRED', () => model.resume('host', secret('host'), 110_000));
});

test('el fantasma conectado no caduca por un corte resuelto y el siguiente tiene sesenta segundos nuevos', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  model.resume('host', secret('host'), 2_000);
  model.update(61_000);
  assert.equal(player(model, 'host').controller, 'human');
  assert.equal(player(model, 'host').reservationExpired, false);
  assert.equal(player(model, 'host').reservationExpiresAt, null);
  model.disconnect('host', 62_000);
  assert.equal(player(model, 'host').controller, 'waiting');
  assert.equal(player(model, 'host').reservationExpiresAt, 122_000);
  model.resume('host', secret('host'), 121_999);
  assert.equal(player(model, 'host').controller, 'human');
  assert.equal(player(model, 'host').reservationExpiresAt, null);
});

test('al desconectar el anfitrión se transfiere a una persona conectada sin reclamarlo al volver', () => {
  const model = prepared(true);
  model.disconnect('host', 100);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  model.resume('host', secret('host'), 200);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  assert.equal(player(model, 'host').character, 'bruma');
  assert.equal(player(model, 'hero').character, 'miga');
});

test('Miga desconectada pausa inmediatamente y recuperar antes de 60 s reanuda', () => {
  const model = prepared(true);
  model.disconnect('hero', 1_000);
  assert.equal(model.snapshot().phase, 'paused');
  assert.deepEqual(model.snapshot().pauseReasons, ['protagonist_offline']);
  assert.equal(player(model, 'hero').controller, 'waiting');
  model.resume('hero', secret('hero'), 60_999);
  assert.equal(model.snapshot().phase, 'playing');
  assert.deepEqual(model.snapshot().pauseReasons, []);
  assert.equal(player(model, 'hero').character, 'miga');
});

test('timeout de protagonista a 60 s cierra técnicamente sin victoria ni IA para Miga', () => {
  const model = prepared(true);
  model.disconnect('hero', 1_000);
  model.update(60_999);
  assert.equal(model.snapshot().phase, 'paused');
  model.update(61_000);
  technical(model, 'protagonist_timeout', 61_000);
  assert.notEqual(role(model, 'miga').controller, 'ai');
  fails('ROOM_CLOSED', () => model.resume('hero', secret('hero'), 61_000));
});

test('todos offline pausa inmediatamente, no renueva plazos y transfiere host al recuperar', () => {
  const model = prepared(true);
  model.disconnect('host', 1_000);
  model.disconnect('hero', 2_000);
  assert.equal(model.snapshot().phase, 'paused');
  assert.equal(model.snapshot().hostPlayerId, null);
  assert.deepEqual(model.snapshot().pauseReasons, ['protagonist_offline', 'all_offline']);
  model.update(4_000);
  assert.equal(player(model, 'host').controller, 'ai');
  model.disconnect('host', 10_000);
  model.update(61_000);
  assert.equal(model.snapshot().phase, 'paused');
  assert.equal(player(model, 'host').reservationExpiresAt, 61_000);
  assert.equal(player(model, 'hero').reservationExpiresAt, 62_000);
  model.resume('hero', secret('hero'), 61_999);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  assert.equal(model.snapshot().phase, 'playing');
  assert.equal(player(model, 'host').controller, 'ai');
});

test('todos offline sin recuperar cierran en el plazo original de Miga, no en otro nuevo', () => {
  const model = prepared(true);
  model.disconnect('hero', 1_000);
  model.disconnect('host', 40_000);
  model.update(61_000);
  technical(model, 'protagonist_timeout', 61_000);
});

test('Miga recuperada recibe una nueva pausa de sesenta segundos al siguiente corte real', () => {
  const model = prepared(true);
  model.disconnect('hero', 1_000);
  model.resume('hero', secret('hero'), 10_000);
  assert.equal(player(model, 'hero').reservationExpiresAt, null);
  model.disconnect('hero', 40_000);
  assert.equal(player(model, 'hero').reservationExpiresAt, 100_000);
  model.update(61_000);
  assert.equal(model.snapshot().phase, 'paused');
  model.update(99_999);
  assert.equal(model.snapshot().closure, null);
  model.update(100_000);
  technical(model, 'protagonist_timeout', 100_000);
});

test('otra ausencia de Miga después de un minuto conectada no cierra inmediatamente', () => {
  const model = prepared(true);
  model.disconnect('hero', 1_000);
  model.resume('hero', secret('hero'), 60_000);
  model.update(121_000);
  assert.equal(model.snapshot().phase, 'playing');
  model.disconnect('hero', 122_000);
  assert.equal(model.snapshot().phase, 'paused');
  assert.equal(player(model, 'hero').reservationExpiresAt, 182_000);
  model.resume('hero', secret('hero'), 181_999);
  assert.equal(model.snapshot().phase, 'playing');
  assert.equal(player(model, 'hero').reservationExpiresAt, null);
});

test('leave en vestíbulo libera rol, invalida plaza y transfiere anfitrión', () => {
  const model = prepared();
  model.leave('host', 1);
  assert.equal(model.snapshot().players.length, 1);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  assert.equal(role(model, 'bruma').playerId, null);
  fails('PLAYER_NOT_FOUND', () => model.resume('host', secret('host'), 1));
  add(model, 'new', 'bruma', 1);
  assert.equal(role(model, 'bruma').playerId, 'new');
});

test('leave en partida equivale a ausencia, nunca expulsa ni permite cambiar reglas o roles', () => {
  const model = prepared(true);
  model.leave('host', 1_000);
  assert.equal(model.snapshot().players.length, 2);
  assert.equal(role(model, 'bruma').playerId, 'host');
  assert.equal(player(model, 'host').connected, false);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  model.leave('host', 2_000);
  assert.equal(player(model, 'host').reservationExpiresAt, 61_000);
  model.resume('host', secret('host'), 3_000);
  fails('ROLES_LOCKED', () => model.select('host', 'eco', 3_000));
  model.leave('hero', 4_000);
  assert.equal(model.snapshot().phase, 'paused');
});

test('una plaza offline en vestíbulo reserva su personaje 60 s y luego se libera', () => {
  const model = prepared();
  model.disconnect('host', 1_000);
  fails('CHARACTER_TAKEN', () => model.select('hero', 'bruma', 2_000));
  model.update(60_999);
  assert.equal(role(model, 'bruma').playerId, 'host');
  model.update(61_000);
  assert.equal(player(model, 'host'), undefined);
  assert.equal(role(model, 'bruma').playerId, null);
  fails('PLAYER_NOT_FOUND', () => model.resume('host', secret('host'), 61_000));
  model.select('hero', 'bruma', 61_000);
});

test('el vestíbulo vence a los 15 min desde createdAt sin renovación por actividad', () => {
  const createdAt = 123;
  const model = room(createdAt);
  add(model, 'a', 'miga', createdAt);
  // La nueva inactividad de 5 min vence antes: mantener actividad explícita prueba
  // el techo absoluto sin presuponer que un vestíbulo inactivo siga abierto.
  for (const elapsed of [240_000, 480_000, 720_000]) model.keepWaiting('a', createdAt + elapsed);
  model.select('a', 'eco', createdAt + ROOM_LIMITS.lobbyMs - 1);
  assert.equal(model.snapshot().phase, 'lobby');
  model.update(createdAt + ROOM_LIMITS.lobbyMs);
  technical(model, 'lobby_expired', createdAt + ROOM_LIMITS.lobbyMs);
  fails('ROOM_CLOSED', () => add(model, 'b', null, createdAt + ROOM_LIMITS.lobbyMs));
});

test('límite de partida es startedAt + 30 min aunque el tiempo activo sea cero', () => {
  const model = prepared(true, 1_000);
  model.update(1_000 + ROOM_LIMITS.matchMs - 1);
  assert.equal(model.snapshot().phase, 'playing');
  assert.equal(model.snapshot().activeMs, 0);
  model.update(1_000 + ROOM_LIMITS.matchMs);
  technical(model, 'match_expired', 1_000 + ROOM_LIMITS.matchMs);
});

test('salto hasta createdAt + 60 min cierra en el primer plazo, no renueva la sala ni la partida', () => {
  const createdAt = 5_000;
  const startedAt = createdAt + ROOM_LIMITS.lobbyMs - 1;
  // Las plazas entran antes de la caducidad por vacío; la espera explícita evita
  // sólo la inactividad, sin modificar el techo del vestíbulo ni el de partida.
  const model = prepared(false, createdAt, createdAt);
  for (const elapsed of [240_000, 480_000, 720_000]) model.keepWaiting('host', createdAt + elapsed);
  model.start('host', startedAt);
  model.update(createdAt + ROOM_LIMITS.roomMs);
  technical(model, 'match_expired', startedAt + ROOM_LIMITS.matchMs);
  assert.equal(model.snapshot().createdAt, createdAt);
  assert.ok(model.snapshot().closure.at <= createdAt + ROOM_LIMITS.roomMs);
  assert.equal(ROOM_LIMITS.roomMs, 60 * 60_000);
});

test('update tardío respeta el primer vencimiento entre protagonista y límite de partida', () => {
  const model = prepared(true);
  model.disconnect('hero', ROOM_LIMITS.matchMs - 1_000);
  model.update(ROOM_LIMITS.roomMs);
  technical(model, 'match_expired', ROOM_LIMITS.matchMs);
});

test('20 min activos acumulados cierran técnicamente, sin bucle ni victoria', () => {
  const model = prepared(true);
  model.accumulateActive(ROOM_LIMITS.activeMs - 1);
  assert.equal(model.snapshot().phase, 'playing');
  model.update(100);
  model.accumulateActive(1);
  technical(model, 'active_expired', 100);
  assert.equal(model.snapshot().activeMs, ROOM_LIMITS.activeMs);
  model.accumulateActive(50_000);
  assert.equal(model.snapshot().activeMs, ROOM_LIMITS.activeMs);
});

test('no se acumula tiempo activo en vestíbulo ni pausa y no se deduce del reloj real', () => {
  const model = prepared();
  model.accumulateActive(ROOM_LIMITS.activeMs);
  assert.equal(model.snapshot().activeMs, 0);
  model.start('host', 0);
  model.accumulateActive(10);
  model.disconnect('hero', 1_000);
  model.accumulateActive(ROOM_LIMITS.activeMs);
  assert.equal(model.snapshot().activeMs, 10);
  assert.equal(model.snapshot().phase, 'paused');
  model.resume('hero', secret('hero'), 2_000);
  model.accumulateActive(15);
  assert.equal(model.snapshot().activeMs, 25);
});

test('tiempos no finitos o retrocesos son errores explícitos sin corromper estado', () => {
  const model = prepared(true);
  model.update(10);
  const before = model.snapshot();
  for (const invalid of [9, NaN, Infinity, -1]) {
    fails('INVALID_TIME', () => model.update(invalid));
  }
  for (const invalid of [-1, NaN, Infinity]) {
    fails('INVALID_TIME', () => model.accumulateActive(invalid));
  }
  assert.deepEqual(model.snapshot(), before);
});

test('snapshot es una copia profunda de datos públicos, no una referencia mutable al modelo', () => {
  const model = prepared(true);
  model.disconnect('hero', 1);
  const original = model.snapshot();
  const detached = model.snapshot();
  detached.players[0].character = 'miga';
  detached.players[0].nickname = 'Alterado';
  detached.players.pop();
  detached.roles[0].controller = 'ai';
  detached.pauseReasons.length = 0;
  detached.hostPlayerId = 'intruso';
  assert.deepEqual(model.snapshot(), original);
  model.update(60_001);
  const closed = model.snapshot();
  closed.closure.reason = 'active_expired';
  assert.equal(model.snapshot().closure.reason, 'protagonist_timeout');
});

test('cierre técnico explícito es idempotente y nunca acepta una victoria como motivo', () => {
  const model = prepared(true);
  fails('INVALID_ARGUMENT', () => model.closeTechnical('victory', 0));
  model.closeTechnical('room_expired', 100);
  technical(model, 'room_expired', 100);
  model.closeTechnical('match_expired', 200);
  model.update(300);
  technical(model, 'room_expired', 100);
  fails('ROOM_CLOSED', () => model.select('hero', 'eco', 300));
});

test('validación de creación y entradas no inventa criptografía ni acepta plazas vacías', () => {
  fails('INVALID_ARGUMENT', () => new RoomModel({ invitationId: '', createdAt: 0 }));
  fails('INVALID_TIME', () => room(NaN));
  fails('INVALID_TIME', () => room(-1));
  const model = room();
  for (const input of [
    { playerId: '', nickname: 'Nombre', resumeSecretHash: 'hash' },
    { playerId: 'a', nickname: '  ', resumeSecretHash: 'hash' },
    { playerId: 'a', nickname: 'Nombre', resumeSecretHash: '' },
  ]) {
    fails('INVALID_ARGUMENT', () => model.join(input, 0));
  }
  assert.equal(model.snapshot().players.length, 0);
  // Es un hash opaco: la seguridad y la generación corresponden al adaptador.
  model.join({ playerId: 'a', nickname: ' Nombre ', resumeSecretHash: 'hash-ya-generado' }, 0);
  assert.equal(player(model, 'a').nickname, 'Nombre');
});
