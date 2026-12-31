import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomModel, ROOM_LIMITS, exportRoomModel, restoreRoomModel } from '../.build/server/room-model.js';
import { createGame, stepGame } from '../.build/shared/engine.js';
import { parseCreate, parseMessage, secretHash, equalHash } from '../.build/server/validation.js';

function ready(now = 0) {
  const room = new RoomModel({ invitationId: 'private-only', createdAt: now });
  for (const [id, character] of [['hero', 'miga'], ['ghost', 'bruma']]) {
    room.join({ playerId: id, nickname: `Persona ${id}`, resumeSecretHash: `private-hash-${id}` }, now);
    room.select(id, character, now); room.setReady(id, true);
  }
  room.start('hero', now); return room;
}
const error = (code, fn) => assert.throws(fn, e => e.code === code);

test('pausa pura: unanimidad, dos veces 30 s exactos y sin extender plazo acumulado', () => {
  const room = ready(100);
  room.requestPause('ghost', 1000); assert.equal(room.snapshot().phase, 'playing'); assert.deepEqual(room.pauseState().votes, ['ghost']);
  room.requestPause('hero', 2000); assert.equal(room.snapshot().phase, 'paused'); assert.equal(room.pauseState().until, 32000);
  room.accumulateActive(ROOM_LIMITS.activeMs); assert.equal(room.snapshot().activeMs, 0);
  room.update(31999); assert.equal(room.snapshot().phase, 'paused'); room.update(32000); assert.equal(room.snapshot().phase, 'playing');
  room.requestPause('ghost', 32000); room.requestPause('hero', 32000); assert.equal(room.pauseState().used, 2); assert.equal(room.pauseState().until, 62000);
  room.update(62000); error('PAUSE_LIMIT', () => room.requestPause('hero', 62000));
  room.update(100 + ROOM_LIMITS.matchMs); assert.equal(room.snapshot().closure.reason, 'match_expired'); assert.equal(room.snapshot().closure.winner, null);
});

test('votos de ausentes se retiran y sólo las personas conectadas deciden', () => {
  const room = ready(); room.requestPause('ghost', 1); room.disconnect('ghost', 2);
  assert.deepEqual(room.pauseState().votes, []); assert.equal(room.snapshot().phase, 'playing');
  room.requestPause('hero', 3); assert.equal(room.pauseState().until, 30003);
  error('PLAYER_OFFLINE', () => room.requestPause('ghost', 3));
});

test('pausa acordada no retrasa el cierre técnico original ni atribuye victoria', () => {
  const room = ready(); const deadline = ROOM_LIMITS.matchMs;
  room.requestPause('hero', deadline - 100); room.requestPause('ghost', deadline - 100);
  assert.equal(room.pauseState().until, deadline + 29900);
  room.update(deadline); assert.equal(room.snapshot().phase, 'closed'); assert.deepEqual(room.snapshot().closure, { kind: 'technical', reason: 'match_expired', at: deadline, winner: null });
});

test('revancha pura exige resultado y anfitrión, conserva personajes y presupuestos acumulados', () => {
  const room = ready(10); room.accumulateActive(1000);
  room.requestPause('hero', 20); room.requestPause('ghost', 20); room.update(30020);
  error('RESULT_REQUIRED', () => room.rematch('hero', 30020));
  room.finishMatch(30020); error('HOST_ONLY', () => room.rematch('ghost', 30020));
  const before = room.snapshot(); room.rematch('hero', 30020); const after = room.snapshot();
  assert.equal(after.startedAt, before.startedAt); assert.equal(after.createdAt, before.createdAt); assert.equal(after.activeMs, 1000);
  assert.deepEqual(after.roles, before.roles); assert.equal(room.pauseState().used, 1);
  error('ROLES_LOCKED', () => room.select('hero', 'eco', 30020));
  room.accumulateActive(ROOM_LIMITS.activeMs - 1000); assert.equal(room.snapshot().closure.reason, 'active_expired');
});

test('restauración privada conserva corte resuelto, nuevo plazo, pausas y presupuesto sin publicar hashes', () => {
  const room = ready(); room.accumulateActive(100);
  room.disconnect('ghost', 1000); room.resume('ghost', 'private-hash-ghost', 2000);
  room.requestPause('hero', 3000); room.requestPause('ghost', 3000);
  const exported = exportRoomModel(room); assert.equal(exported.format, 1); assert.ok(JSON.stringify(exported).includes('private-hash-ghost'));
  const restored = restoreRoomModel(structuredClone(exported)); assert.deepEqual(restored.snapshot(), room.snapshot()); assert.deepEqual(restored.pauseState(), room.pauseState());
  assert.equal(restored.snapshot().players.find(p => p.playerId === 'ghost').reservationExpiresAt, null);
  restored.update(33000); restored.disconnect('ghost', 50000); restored.update(61000);
  assert.equal(restored.snapshot().players.find(p => p.playerId === 'ghost').reservationExpiresAt, 110000);
  restored.update(109999);
  assert.equal(restored.snapshot().players.find(p => p.playerId === 'ghost').reservationExpired, false);
  restored.update(110000);
  error('RESUME_EXPIRED', () => restored.resume('ghost', 'private-hash-ghost', 110000));
  assert.equal(restored.snapshot().roles[1].controller, 'ai');
  assert.ok(!JSON.stringify(restored.snapshot()).includes('private-hash')); assert.ok(!JSON.stringify(restored.snapshot()).includes('resumeSecretHash'));
  exported.players[0].nickname = 'Mutado'; assert.notEqual(restored.snapshot().players[0].nickname, 'Mutado');
});

test('resultado natural no se convierte en timeout de Miga; límites originales continúan', () => {
  const room = ready(); room.disconnect('hero', 1); room.resume('hero', 'private-hash-hero', 2); room.finishMatch(3);
  room.update(60001); room.disconnect('hero', 60002); assert.equal(room.snapshot().closure, null);
  room.update(ROOM_LIMITS.matchMs); assert.equal(room.snapshot().closure.reason, 'match_expired');
});

function corridor() {
  const state = createGame({ mode: 'online' });
  state.phase = 'playing'; state.protectionRemainingMs = 100000; state.pellets.fill(false); state.totalDots = 9999;
  // Usa un corredor real horizontal de tres casillas del mapa original.
  let start;
  for (let y = 1; y < state.map.height - 1 && !start; y++) for (let x = 2; x < state.map.width - 3; x++) {
    if ([x - 1, x, x + 1, x + 2].every(xx => state.map.rows[y][xx] !== '#')) { start = { x, y }; break; }
  }
  assert.ok(start); const ghost = state.actors[1]; Object.assign(ghost, { x: start.x + 0.9, y: start.y, dir: 'right', nextDir: 'left' });
  return { state, ghost, start };
}

test('fantasma ausente termina su tramo sin invertir y espera exactamente en centro', () => {
  const { state, ghost, start } = corridor();
  stepGame(state, {}, 100, ['bruma'], { stopAtCenter: ['bruma'] });
  assert.equal(ghost.x, start.x + 1); assert.equal(ghost.y, start.y); assert.equal(ghost.dir, 'none');
  const position = { x: ghost.x, y: ghost.y }; stepGame(state, {}, 100, ['bruma'], { stopAtCenter: ['bruma'] }); assert.deepEqual({ x: ghost.x, y: ghost.y }, position);
});

test('recuperación de fantasma no invierte a mitad de tramo; entrega al humano en centro', () => {
  const { state, ghost, start } = corridor(); let handed = 0;
  const pending = ['bruma'];
  stepGame(state, { bruma: 'left' }, 100, ['bruma'], { humanAtCenter: pending, onHumanControl: id => { assert.equal(id, 'bruma'); assert.equal(ghost.x, start.x + 1); handed++; } });
  assert.equal(handed, 1); assert.deepEqual(pending, []); assert.ok(ghost.x < start.x + 1 && ghost.x > start.x + 0.5); assert.equal(ghost.dir, 'left');
});

test('balance online fijo para todas las dificultades y niveles, sin vida extra', () => {
  for (const difficulty of ['easy', 'normal', 'hard']) {
    const state = createGame({ mode: 'online', difficulty });
    assert.equal(state.rules.heroSpeed, 5.2); assert.equal(state.rules.ghostSpeed, 4.5); assert.equal(state.rules.powerMs, 8000);
    state.score = 12000; state.phase = 'playing'; stepGame(state, {}, 1, ['bruma']); assert.equal(state.lives, 3); assert.equal(state.extraLifeGranted, false);
    state.level = 3; state.phase = 'level_clear'; state.phaseMs = 1; stepGame(state, {}, 2); assert.equal(state.phase, 'won');
  }
});

test('validación cerrada y hash de recuperación separado de invitación', async () => {
  const secret = 'A'.repeat(43); const invitationHash = await secretHash('invitation', secret); const resumeHash = await secretHash('resume', secret);
  assert.notEqual(invitationHash, resumeHash); assert.equal(equalHash(invitationHash, resumeHash), false); assert.equal(equalHash(invitationHash, invitationHash), true);
  error('VERSION_MISMATCH', () => parseCreate({ version: 'otra', difficulty: 'normal' }));
  error('INVALID_MESSAGE', () => parseMessage('{"type":"input","seq":1,"direction":"left","score":42}'));
  error('INVALID_DIRECTION', () => parseMessage('{"type":"input","seq":1,"direction":"diagonal"}'));
  error('INVALID_SEQUENCE', () => parseMessage('{"type":"start","seq":0}'));
  error('MESSAGE_TOO_LARGE', () => parseMessage('x'.repeat(1025)));
  error('INVALID_NICKNAME', () => parseMessage(JSON.stringify({ type: 'join', version: 'laberinto-online-v1', invitation: secret, nickname: 'A\nB' })));
});
