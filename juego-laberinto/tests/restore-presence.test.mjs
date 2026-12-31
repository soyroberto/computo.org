import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomModel, ROOM_LIMITS, exportRoomModel, restoreRoomModel } from '../.build/server/room-model.js';
import { normalizeLegacyPresence } from '../.build/server/restore-presence.js';

const characters = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
function legacy(id = 'p1', count = 2) {
  const room = new RoomModel({ invitationId: 'compatibilidad-local', createdAt: 0 });
  for (let i = 0; i < count; i++) {
    room.join({ playerId: `p${i}`, nickname: `Persona ${i}`, resumeSecretHash: `hash-local-${i}` }, 0);
    room.select(`p${i}`, characters[i], 0); room.setReady(`p${i}`, true);
  }
  room.start('p0', 0);
  room.disconnect(id, 1000);
  const saved = exportRoomModel(room);
  for (const player of saved.players) { delete player.present; delete player.absentSince; }
  return saved;
}
const live = id => ({ playerId: id, open: true, visible: false, replaced: false });
const own = (model, id) => model.snapshot().players.find(player => player.playerId === id);

for (const id of ['p0', 'p1']) for (const now of [60999, 61000, 61001, 130000]) {
  test(`legado ${id} con socket vivo en t=${now}: reconstruir transporte antes de evaluar el falso deadline`, () => {
    const saved = legacy(id); const before = structuredClone(saved);
    const normalized = normalizeLegacyPresence(saved, [live(id)]);
    assert.deepEqual(saved, before, 'No muta el checkpoint leído de storage');
    const model = restoreRoomModel(normalized); model.update(now);
    const player = own(model, id);
    assert.equal(player.connected, true); assert.equal(player.present, false);
    assert.equal(player.absentSince, 1000); assert.equal(player.disconnectedAt, null);
    assert.equal(player.reservationExpiresAt, null); assert.equal(player.reservationExpired, false);
    assert.equal(model.snapshot().closure, null); assert.equal(model.snapshot().emptySince, null);
    assert.equal(exportRoomModel(model).players.find(player => player.playerId === id).resumeSecretHash, id === 'p0' ? 'hash-local-0' : 'hash-local-1');
    assert.equal(model.snapshot().phase, id === 'p0' ? 'paused' : 'playing');
    assert.equal(player.controller, id === 'p0' ? 'waiting' : 'ai');
    model.setPresence(id, true, now + 1); assert.equal(own(model, id).controller, 'human');
    model.disconnect(id, now + 2); assert.equal(own(model, id).reservationExpiresAt, now + 2 + ROOM_LIMITS.reservationMs);
  });
}

for (const condition of ['no_socket', 'closed_socket', 'replaced_socket', 'visible_socket', 'no_identity', 'other_identity', 'expired', 'missing_hash', 'empty_hash', 'new_present', 'new_absentSince', 'already_connected', 'lobby', 'already_closed']) {
  test(`normalización legada no concede transporte bajo control negativo ${condition}`, () => {
    const saved = legacy(); const player = saved.players.find(player => player.playerId === 'p1');
    let sockets = [live('p1')];
    if (condition === 'no_socket') sockets = [];
    if (condition === 'closed_socket') sockets[0].open = false;
    if (condition === 'replaced_socket') sockets[0].replaced = true;
    if (condition === 'visible_socket') sockets[0].visible = true;
    if (condition === 'no_identity') sockets[0].playerId = null;
    if (condition === 'other_identity') sockets[0].playerId = 'ajeno';
    if (condition === 'expired') player.reservationExpired = true;
    if (condition === 'missing_hash') player.resumeSecretHash = null;
    if (condition === 'empty_hash') player.resumeSecretHash = '  ';
    if (condition === 'new_present') player.present = false;
    if (condition === 'new_absentSince') player.absentSince = 1000;
    if (condition === 'already_connected') player.connected = true;
    if (condition === 'lobby') { saved.startedAt = null; saved.phase = 'lobby'; }
    if (condition === 'already_closed') { saved.phase = 'closed'; saved.closure = { kind: 'technical', reason: 'host_closed', at: 1000, winner: null }; }
    const before = structuredClone(saved);
    assert.equal(normalizeLegacyPresence(saved, sockets), saved, 'No normaliza un caso fuera del legado autenticado oculto');
    assert.deepEqual(saved, before);
    if (!['already_connected', 'lobby', 'already_closed'].includes(condition)) {
      const model = restoreRoomModel(saved); model.update(61000);
      assert.equal(own(model, 'p1').connected, false); assert.equal(own(model, 'p1').reservationExpired, true);
      assert.equal(exportRoomModel(model).players.find(p => p.playerId === 'p1').resumeSecretHash, null);
    }
  });
}

for (const count of [2, 5]) {
  test(`${count} sockets legados ocultos no producen sala vacía ni renuevan el techo de partida`, () => {
    const saved = legacy('p0', count);
    for (const player of saved.players) { player.connected = false; player.disconnectedAt = 1000; player.reservationExpiresAt = 61000; }
    saved.emptySince = 1000; saved.hostPlayerId = null;
    const normalized = normalizeLegacyPresence(saved, saved.players.map(player => live(player.playerId)));
    const model = restoreRoomModel(normalized); model.update(130000);
    assert.equal(model.snapshot().emptySince, null); assert.equal(model.snapshot().closure, null);
    assert.ok(model.snapshot().players.every(player => player.connected && player.present === false && !player.reservationExpired));
    assert.equal(model.snapshot().expiresAt, ROOM_LIMITS.matchMs);
    model.update(ROOM_LIMITS.matchMs);
    assert.equal(model.snapshot().closure.reason, 'match_expired'); assert.equal(model.snapshot().closure.at, ROOM_LIMITS.matchMs);
  });
}
