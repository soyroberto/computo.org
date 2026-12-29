import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomModel, RoomError, ROOM_LIMITS, exportRoomModel, restoreRoomModel } from '../.build/server/room-model.js';
import { parseMessage, ProtocolError } from '../.build/server/validation.js';
import { PILOT_LIMITS, PROTOCOL_VERSION } from '../.build/shared/protocol.js';

const room = (createdAt = 0) => new RoomModel({ invitationId: 'invitacion-local', createdAt });
const secret = id => `credencial-opaca-${id}`;
function join(model, id, now = 0, character = null) {
  model.join({ playerId: id, nickname: `Persona ${id}`, resumeSecretHash: secret(id) }, now);
  if (character !== null) model.select(id, character, now);
}
function prepared(started = false) {
  const model = room();
  join(model, 'host', 0, 'bruma');
  join(model, 'hero', 0, 'miga');
  model.setReady('host', true);
  model.setReady('hero', true);
  if (started) model.start('host', 0);
  return model;
}
const player = (model, id) => model.snapshot().players.find(p => p.playerId === id);
const role = (model, id) => model.snapshot().roles.find(r => r.character === id);
function fails(code, fn) {
  assert.throws(fn, error => error instanceof RoomError && error.code === code);
}
function deadline(model, at, reason) {
  assert.equal(model.snapshot().expiresAt, at);
  assert.equal(model.snapshot().expiryReason, reason);
}
function closed(model, reason, at) {
  assert.equal(model.snapshot().phase, 'closed');
  assert.deepEqual(model.snapshot().closure, { kind: 'technical', reason, at, winner: null });
  assert.equal(model.snapshot().winner, null);
  deadline(model, at, reason);
}
const activity = model => model.snapshot().lastActivityAt;

// Sólo modelo y parser puros: sin sockets, red, reservas públicas ni cuotas reales.
test('plazos y cuotas publicados conservan versión y límites de admisión', () => {
  assert.equal(PROTOCOL_VERSION, 'laberinto-online-v1');
  assert.deepEqual(PILOT_LIMITS, { dailyRooms: 3, concurrentRooms: 1, messages: 27_000, messageBytes: 1024, rate: 4, burst: 8, outputBytes: 65_536 });
  assert.equal(ROOM_LIMITS.humans, 5);
  assert.equal(ROOM_LIMITS.minimumHumans, 2);
  assert.equal(ROOM_LIMITS.emptyMs, 120_000);
  assert.equal(ROOM_LIMITS.lobbyIdleMs, 300_000);
  assert.equal(ROOM_LIMITS.warningMs, 60_000);
  assert.equal(ROOM_LIMITS.lobbyMs, 900_000);
});

test('una sala recién creada vence exactamente a los dos minutos vacía', () => {
  const model = room(123);
  assert.equal(activity(model), 123);
  assert.equal(model.snapshot().emptySince, 123);
  deadline(model, 120_123, 'room_empty');
  model.update(120_122);
  assert.equal(model.snapshot().phase, 'lobby');
  model.update(120_123);
  closed(model, 'room_empty', 120_123);
});

test('vestíbulo conectado vence exactamente a cinco minutos sin acciones humanas', () => {
  const model = room(123);
  join(model, 'host', 200);
  assert.equal(model.snapshot().emptySince, null);
  deadline(model, 300_200, 'lobby_inactive');
  model.update(300_199);
  assert.equal(model.snapshot().phase, 'lobby');
  model.update(300_200);
  closed(model, 'lobby_inactive', 300_200);
  fails('ROOM_CLOSED', () => model.keepWaiting('host', 300_200));
});

test('vacío cuenta desde la última desconexión, no desde limpieza a 60 s ni alarmas', () => {
  const model = prepared();
  model.disconnect('host', 1_000);
  assert.equal(model.snapshot().emptySince, null);
  model.disconnect('hero', 2_000);
  assert.equal(model.snapshot().emptySince, 2_000);
  deadline(model, 122_000, 'room_empty');
  model.update(61_000);
  assert.equal(player(model, 'host'), undefined);
  model.update(62_000);
  assert.equal(model.snapshot().players.length, 0);
  model.update(121_999);
  assert.equal(model.snapshot().emptySince, 2_000);
  assert.equal(activity(model), 0);
  assert.equal(model.snapshot().phase, 'lobby');
  model.update(122_000);
  closed(model, 'room_empty', 122_000);
});

test('salir y borrar una plaza ya ausente no reinicia emptySince', () => {
  const model = prepared();
  model.leave('host', 1_000);
  model.disconnect('hero', 2_000);
  model.disconnect('hero', 3_000);
  model.leave('hero', 4_000);
  assert.equal(model.snapshot().emptySince, 2_000);
  assert.equal(activity(model), 0);
  model.update(122_000);
  closed(model, 'room_empty', 122_000);
});

test('recuperar cancela vacío, no renueva actividad, y la siguiente última ausencia tiene reloj propio', () => {
  const model = room();
  join(model, 'host', 0, 'miga');
  model.disconnect('host', 1_000);
  model.resume('host', secret('host'), 2_000);
  assert.equal(model.snapshot().emptySince, null);
  assert.equal(activity(model), 0);
  deadline(model, 300_000, 'lobby_inactive');
  model.disconnect('host', 3_000);
  assert.equal(model.snapshot().emptySince, 3_000);
  assert.equal(player(model, 'host').reservationExpiresAt, 61_000);
  model.update(123_000);
  closed(model, 'room_empty', 123_000);
});

test('join nuevo termina vacío y renueva sólo con incorporación válida', () => {
  const model = room();
  model.update(119_999);
  join(model, 'host', 119_999);
  assert.equal(model.snapshot().emptySince, null);
  assert.equal(activity(model), 119_999);
  deadline(model, 419_999, 'lobby_inactive');
  fails('PLAYER_EXISTS', () => join(model, 'host', 120_000));
  assert.equal(activity(model), 119_999);
});

test('el primer deadline gana aunque update llegue después de todos los plazos', () => {
  const idleFirst = prepared();
  idleFirst.disconnect('host', 240_000);
  idleFirst.disconnect('hero', 240_001);
  deadline(idleFirst, 300_000, 'lobby_inactive');
  idleFirst.update(ROOM_LIMITS.roomMs);
  closed(idleFirst, 'lobby_inactive', 300_000);
  const emptyFirst = prepared();
  emptyFirst.disconnect('host', 1_000);
  emptyFirst.disconnect('hero', 2_000);
  emptyFirst.update(ROOM_LIMITS.roomMs);
  closed(emptyFirst, 'room_empty', 122_000);
});

test('seguir esperando renueva inactividad pero nunca el techo absoluto de quince minutos', () => {
  const model = prepared();
  for (const now of [240_000, 480_000, 720_000]) model.keepWaiting('hero', now);
  assert.equal(activity(model), 720_000);
  deadline(model, 900_000, 'lobby_expired');
  model.keepWaiting('host', 899_999);
  deadline(model, 900_000, 'lobby_expired');
  model.update(900_000);
  closed(model, 'lobby_expired', 900_000);
});

test('sólo join, select con cambio, ready con cambio, retirada válida y gesto explícito renuevan', () => {
  const model = prepared();
  join(model, 'third', 1_000, 'eco');
  assert.equal(activity(model), 1_000);
  model.select('third', 'nimbo', 2_000);
  assert.equal(activity(model), 2_000);
  model.update(3_000);
  model.setReady('third', true);
  assert.equal(activity(model), 3_000);
  model.update(4_000);
  model.setReady('third', false);
  assert.equal(activity(model), 4_000);
  model.disconnect('third', 5_000);
  assert.equal(activity(model), 4_000);
  model.removePlayer('host', 'third', 6_000);
  assert.equal(activity(model), 6_000);
  model.keepWaiting('hero', 7_000);
  assert.equal(activity(model), 7_000);
  model.update(8_000);
  assert.equal(activity(model), 7_000);
});

test('acciones rechazadas, select/ready repetidos, snapshots y recuperación no renuevan inactividad', () => {
  const model = prepared();
  model.select('host', 'bruma', 1_000);
  model.update(2_000);
  model.setReady('host', true);
  fails('CHARACTER_TAKEN', () => model.select('host', 'miga', 3_000));
  fails('CHARACTER_INVALID', () => model.select('host', 'inexistente', 4_000));
  fails('PLAYER_EXISTS', () => join(model, 'host', 5_000));
  fails('INVALID_ARGUMENT', () => model.join({ playerId: 'x', nickname: ' ', resumeSecretHash: 'opaco' }, 6_000));
  fails('HOST_ONLY', () => model.start('hero', 7_000));
  fails('PLAYER_CONNECTED', () => model.removePlayer('host', 'hero', 8_000));
  fails('HOST_ONLY', () => model.closeRoom('hero', 9_000));
  model.disconnect('hero', 10_000);
  fails('PLAYER_OFFLINE', () => model.keepWaiting('hero', 11_000));
  fails('INVALID_RESUME_SECRET', () => model.resume('hero', 'incorrecto', 12_000));
  model.resume('hero', secret('hero'), 13_000);
  model.snapshot();
  model.update(299_999);
  assert.equal(activity(model), 0);
  deadline(model, 300_000, 'lobby_inactive');
  model.update(300_000);
  closed(model, 'lobby_inactive', 300_000);
});

test('join rechazado por cupo y ready rechazado no renuevan', () => {
  const model = room();
  for (let i = 0; i < 5; i++) join(model, `p${i}`);
  fails('ROOM_FULL', () => join(model, 'sixth', 1_000));
  model.update(2_000);
  fails('CHARACTER_REQUIRED', () => model.setReady('p0', true));
  fails('INVALID_ARGUMENT', () => model.setReady('p0', 'true'));
  model.setReady('p0', false);
  assert.equal(activity(model), 0);
});

test('iniciar desactiva límites de lobby sin renovar la actividad; el resultado conserva límites restantes', () => {
  const model = prepared();
  model.start('host', 299_999);
  assert.equal(activity(model), 0);
  model.update(900_000);
  assert.equal(model.snapshot().phase, 'playing');
  deadline(model, 2_099_999, 'match_expired');
  fails('ROOM_STARTED', () => model.keepWaiting('hero', 900_001));
  model.finishMatch(900_002);
  model.disconnect('hero', 900_003);
  assert.equal(model.snapshot().phase, 'playing');
  deadline(model, 2_099_999, 'match_expired');
  model.disconnect('host', 900_004);
  deadline(model, 1_020_004, 'room_empty');
  model.update(1_020_004);
  closed(model, 'room_empty', 1_020_004);
});

test('protagonista y plazo de partida conservan prioridad frente al vacío durante partida', () => {
  const protagonist = prepared(true);
  protagonist.disconnect('host', 1_000);
  protagonist.disconnect('hero', 2_000);
  deadline(protagonist, 62_000, 'protagonist_timeout');
  protagonist.update(180_000);
  closed(protagonist, 'protagonist_timeout', 62_000);
  const match = prepared(true);
  match.disconnect('hero', ROOM_LIMITS.matchMs - 1_000);
  match.disconnect('host', ROOM_LIMITS.matchMs - 999);
  deadline(match, ROOM_LIMITS.matchMs, 'match_expired');
  match.update(ROOM_LIMITS.roomMs);
  closed(match, 'match_expired', ROOM_LIMITS.matchMs);
});

test('closeRoom requiere anfitrión conectado y cierra sin resultado en lobby, partida, pausa y resultado', () => {
  for (const phase of ['lobby', 'playing', 'paused', 'result']) {
    const model = prepared(phase !== 'lobby');
    if (phase === 'paused') model.disconnect('hero', 1);
    if (phase === 'result') model.finishMatch(1);
    fails(phase === 'paused' ? 'PLAYER_OFFLINE' : 'HOST_ONLY', () => model.closeRoom('hero', 2));
    assert.notEqual(model.snapshot().phase, 'closed');
    model.closeRoom('host', 3);
    closed(model, 'host_closed', 3);
    fails('ROOM_CLOSED', () => model.closeRoom('host', 4));
    model.closeTechnical('runtime_error', 5);
    closed(model, 'host_closed', 3);
  }
});

test('anfitrión ausente pierde administración; al recuperar no puede cerrar ni retirar', () => {
  const model = prepared();
  model.disconnect('host', 1_000);
  assert.equal(model.snapshot().hostPlayerId, 'hero');
  fails('PLAYER_OFFLINE', () => model.closeRoom('host', 2_000));
  fails('PLAYER_OFFLINE', () => model.removePlayer('host', 'hero', 2_000));
  model.resume('host', secret('host'), 3_000);
  fails('HOST_ONLY', () => model.closeRoom('host', 4_000));
  fails('HOST_ONLY', () => model.removePlayer('host', 'hero', 4_000));
  model.closeRoom('hero', 5_000);
  closed(model, 'host_closed', 5_000);
});

test('retirada sólo host en lobby y objetivo ausente distinto de sí mismo, sin liberar otro rol', () => {
  const model = prepared();
  join(model, 'third', 0, 'eco');
  fails('INVALID_ARGUMENT', () => model.removePlayer('host', 'host', 1));
  fails('PLAYER_CONNECTED', () => model.removePlayer('host', 'third', 2));
  fails('HOST_ONLY', () => model.removePlayer('hero', 'host', 3));
  fails('PLAYER_NOT_FOUND', () => model.removePlayer('host', 'unknown', 4));
  model.disconnect('third', 5);
  fails('HOST_ONLY', () => model.removePlayer('hero', 'third', 6));
  const before = model.snapshot();
  model.removePlayer('host', 'third', 7);
  assert.equal(player(model, 'third'), undefined);
  assert.equal(role(model, 'eco').playerId, null);
  assert.equal(role(model, 'bruma').playerId, 'host');
  assert.equal(role(model, 'miga').playerId, 'hero');
  assert.deepEqual(model.snapshot().players, before.players.filter(p => p.playerId !== 'third'));
  assert.equal(model.snapshot().hostPlayerId, 'host');
  fails('PLAYER_NOT_FOUND', () => model.resume('third', secret('third'), 8));
  model.start('host', 9);
  assert.equal(model.snapshot().phase, 'playing');
});

test('retirar una plaza sin personaje no libera personajes ajenos', () => {
  const model = prepared();
  join(model, 'third');
  model.disconnect('third', 1);
  const roles = model.snapshot().roles;
  model.removePlayer('host', 'third', 2);
  assert.deepEqual(model.snapshot().roles, roles);
});

test('retirada está prohibida desde inicio, incluso con resultado y objetivo ausente', () => {
  const model = prepared(true);
  model.disconnect('host', 1);
  fails('ROOM_STARTED', () => model.removePlayer('hero', 'host', 2));
  assert.equal(role(model, 'bruma').playerId, 'host');
  model.finishMatch(3);
  fails('ROOM_STARTED', () => model.removePlayer('hero', 'host', 4));
  assert.equal(role(model, 'bruma').playerId, 'host');
});

test('keepWaiting sólo exige participante conectado en lobby, no ser anfitrión', () => {
  const model = prepared();
  model.keepWaiting('hero', 1_000);
  assert.equal(activity(model), 1_000);
  fails('PLAYER_NOT_FOUND', () => model.keepWaiting('intruso', 2_000));
  model.disconnect('hero', 3_000);
  fails('PLAYER_OFFLINE', () => model.keepWaiting('hero', 4_000));
  assert.equal(activity(model), 1_000);
});

test('checkpoints nuevos formato 1 conservan relojes y deadlines tras restauraciones repetidas', () => {
  const model = prepared();
  model.keepWaiting('hero', 50_000);
  model.disconnect('host', 60_000);
  model.disconnect('hero', 70_000);
  model.update(130_000); // La limpieza ya eliminó ambas plazas, pero no su reloj de vacío.
  const checkpoint = exportRoomModel(model);
  assert.equal(checkpoint.format, 1);
  assert.equal(checkpoint.lastActivityAt, 50_000);
  assert.equal(checkpoint.emptySince, 70_000);
  const restored = restoreRoomModel(structuredClone(checkpoint));
  assert.deepEqual(restored.snapshot(), model.snapshot());
  restored.update(189_999);
  const twice = restoreRoomModel(exportRoomModel(restored));
  assert.equal(twice.snapshot().emptySince, 70_000);
  twice.update(190_000);
  closed(twice, 'room_empty', 190_000);
});

test('checkpoint nuevo conectado conserva lastActivityAt cero en vez de sustituir por now', () => {
  const model = prepared();
  model.update(250_000);
  const restored = restoreRoomModel(exportRoomModel(model));
  assert.equal(activity(restored), 0);
  assert.equal(restored.snapshot().emptySince, null);
  deadline(restored, 300_000, 'lobby_inactive');
  restored.update(300_000);
  closed(restored, 'lobby_inactive', 300_000);
});

test('checkpoint antiguo conectado migra con data.now, jamás con reloj de pared', () => {
  const checkpoint = exportRoomModel(prepared());
  checkpoint.now = 250_000;
  delete checkpoint.lastActivityAt;
  delete checkpoint.emptySince;
  const originalNow = Date.now;
  let restored;
  try {
    Date.now = () => { throw new Error('El modelo no debe usar reloj de pared'); };
    restored = restoreRoomModel(checkpoint);
  } finally { Date.now = originalNow; }
  assert.equal(activity(restored), 250_000);
  assert.equal(restored.snapshot().emptySince, null);
  deadline(restored, 550_000, 'lobby_inactive');
  const twice = restoreRoomModel(exportRoomModel(restored));
  twice.update(549_999);
  assert.equal(twice.snapshot().phase, 'lobby');
  twice.update(550_000);
  closed(twice, 'lobby_inactive', 550_000);
});

test('checkpoint antiguo vacío migra con data.now y no aplaza reloj al restaurar o limpiar', () => {
  const model = prepared();
  model.disconnect('host', 10_000);
  model.disconnect('hero', 20_000);
  const checkpoint = exportRoomModel(model);
  checkpoint.now = 50_000;
  delete checkpoint.lastActivityAt;
  delete checkpoint.emptySince;
  const restored = restoreRoomModel(checkpoint);
  assert.equal(activity(restored), 50_000);
  assert.equal(restored.snapshot().emptySince, 50_000);
  restored.update(80_000);
  assert.equal(restored.snapshot().players.length, 0);
  const twice = restoreRoomModel(exportRoomModel(restored));
  deadline(twice, 170_000, 'room_empty');
  twice.update(170_000);
  closed(twice, 'room_empty', 170_000);
});

test('migración antigua no renueva techo absoluto y conserva límite global existente', () => {
  const lobby = exportRoomModel(prepared());
  lobby.now = 899_999;
  delete lobby.lastActivityAt;
  delete lobby.emptySince;
  const migrated = restoreRoomModel(lobby);
  deadline(migrated, 900_000, 'lobby_expired');
  migrated.update(900_000);
  closed(migrated, 'lobby_expired', 900_000);
  const match = exportRoomModel(prepared(true));
  match.now = 3_500_000;
  match.startedAt = 3_400_000;
  const global = restoreRoomModel(match);
  deadline(global, ROOM_LIMITS.roomMs, 'room_expired');
  global.update(ROOM_LIMITS.roomMs);
  closed(global, 'room_expired', ROOM_LIMITS.roomMs);
});

test('motivos técnicos nuevos se aceptan y persisten sin adjudicar ganador', () => {
  for (const reason of ['room_empty', 'lobby_inactive', 'host_closed']) {
    const model = prepared();
    model.closeTechnical(reason, 1);
    closed(model, reason, 1);
    closed(restoreRoomModel(exportRoomModel(model)), reason, 1);
  }
});

function protocolFails(code, value) {
  assert.throws(() => parseMessage(JSON.stringify(value)), error => error instanceof ProtocolError && error.code === code);
}

test('parser admite exactamente las tres acciones nuevas con secuencia existente', () => {
  for (const message of [
    { type: 'close_room', seq: 1 },
    { type: 'keep_waiting', seq: Number.MAX_SAFE_INTEGER },
    { type: 'remove_player', seq: 2, playerId: '0123456789abcdef0123456789abcdef' },
  ]) assert.deepEqual(parseMessage(JSON.stringify(message)), message);
});

test('parser rechaza campos extra, ausentes, objetivos inválidos y secuencias inválidas', () => {
  for (const type of ['close_room', 'keep_waiting', 'remove_player']) {
    const base = type === 'remove_player' ? { type, seq: 1, playerId: 'a'.repeat(32) } : { type, seq: 1 };
    protocolFails('INVALID_MESSAGE', { ...base, extra: true });
    const missing = { ...base };
    delete missing.seq;
    protocolFails('INVALID_MESSAGE', missing);
    for (const seq of [0, -1, 1.5, '1', null, Number.MAX_SAFE_INTEGER + 1]) protocolFails('INVALID_SEQUENCE', { ...base, seq });
  }
  protocolFails('INVALID_MESSAGE', { type: 'remove_player', seq: 1 });
  for (const playerId of [null, 123, {}, '', 'a'.repeat(31), 'a'.repeat(33), 'A'.repeat(32), 'g'.repeat(32), ' '.repeat(32)]) {
    protocolFails('INVALID_MESSAGE', { type: 'remove_player', seq: 1, playerId });
  }
  protocolFails('INVALID_MESSAGE', { type: 'close_room', seq: 1, playerId: 'a'.repeat(32) });
  protocolFails('INVALID_MESSAGE', { type: 'keep_waiting', seq: 1, visible: true });
});

test('acciones anteriores y límite de tamaño siguen intactos', () => {
  for (const message of [
    { type: 'select', seq: 1, character: 'miga' },
    { type: 'ready', seq: 2, ready: true },
    { type: 'start', seq: 3 },
    { type: 'input', seq: 4, direction: 'none' },
    { type: 'pause_request', seq: 5 },
    { type: 'rematch', seq: 6 },
    { type: 'leave', seq: 7 },
    { type: 'presence', seq: 8, visible: false },
  ]) assert.deepEqual(parseMessage(JSON.stringify(message)), message);
  assert.throws(() => parseMessage(JSON.stringify({ type: 'keep_waiting', seq: 1, extra: 'é'.repeat(600) })), error => error instanceof ProtocolError && error.code === 'MESSAGE_TOO_LARGE' && error.fatal);
  assert.throws(() => parseMessage('{'), error => error instanceof ProtocolError && error.code === 'INVALID_JSON');
});
