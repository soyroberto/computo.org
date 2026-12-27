import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, stepGame } from '../.build/shared/engine.js';
import { MAPS } from '../.build/shared/maps.js';
import { PROTOCOL_VERSION } from '../.build/shared/protocol.js';
import { MovementPrediction, MAX_PROJECTION_MS } from '../.build/src/prediction.js';

function game() {
  const state = createGame({ mode: 'online', seed: 177 });
  state.phase = 'playing'; state.phaseMs = 0;
  state.actors.slice(1).forEach((actor, i) => Object.assign(actor, { x: 25, y: 1 + i, dir: 'none', nextDir: 'none' }));
  return state;
}
function snap(gameState, { revision = 1, epoch = 'epoch-a', ack = 0, matchId = 1, events = [] } = {}) {
  return { version: PROTOCOL_VERSION, revision, epoch, matchId, serverTime: 1000, game: gameState,
    room: { phase: 'playing', players: [], roles: [], pauseReasons: [], startedAt: 0, createdAt: 0, hostPlayerId: 'p', activeMs: 0, closure: null, winner: null },
    ack: { p: ack }, events, pause: { votes: [], used: 0, until: null }, usage: { messages: 1, messageLimit: 27000, activeMs: 0, activeLimitMs: 1200000, closesAt: 3600000 }, restored: false };
}
function at(state, x, y, dir = 'none', nextDir = dir, index = 0) { Object.assign(state.actors[index], { x, y, dir, nextDir }); }
function advance(state, ms, inputs = {}) { while (ms > 0) { const dt = Math.min(1000 / 30, ms); stepGame(state, inputs, dt, ['bruma', 'eco', 'nimbo', 'lumbre']); ms -= dt; } }
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);

for (const latency of [100, 200]) {
  test(`input inmediato con ${latency} ms de latencia; el motor remoto conserva autoridad`, () => {
    const authoritative = game(); at(authoritative, 13, 21, 'left');
    const prediction = new MovementPrediction();
    const original = structuredClone(authoritative);
    const baseline = structuredClone(original);
    prediction.accept(snap(original), 'miga', 'p', 0);
    prediction.input(1, 'right', 0);
    const view = prediction.project(latency);
    close(view.actors[0].x, 13 + authoritative.rules.heroSpeed * Math.min(latency, 150) / 1000);
    assert.equal(view.actors[0].dir, 'right');
    advance(authoritative, latency); // Direction has not yet reached the server.
    assert.ok(authoritative.actors[0].x < 13);
    assert.equal(view.score, original.score);
    assert.deepEqual(view.pellets, original.pellets);
    assert.deepEqual(original, baseline);
    assert.equal(original.actors[0].x, 13);
    assert.equal(original.actors[0].dir, 'left');
    advance(authoritative, 100, { miga: 'right' });
    const receivedAt = latency * 2 + 100;
    prediction.accept(snap(structuredClone(authoritative), { revision: 2, ack: 1 }), 'miga', 'p', receivedAt);
    const corrected = prediction.project(receivedAt + 150);
    assert.equal(corrected.score, authoritative.score);
    assert.deepEqual(corrected.pellets, authoritative.pellets);
    assert.equal(corrected.lives, authoritative.lives);
    assert.equal(corrected.phase, authoritative.phase);
    assert.equal(corrected.actors[0].dir, 'right');
  });
}

test('extrapolación propia y ajena detenida a 150 ms, incluso tras un segundo sin snapshots', () => {
  const source = game(); at(source, 13, 21, 'right'); at(source, 13, 11, 'left', 'left', 1);
  const prediction = new MovementPrediction(); prediction.accept(snap(source), 'miga', 'p', 0);
  assert.equal(MAX_PROJECTION_MS, 150);
  assert.deepEqual(prediction.project(150).actors, prediction.project(1000).actors);
  close(prediction.project(150).actors[1].x, 13 - source.rules.ghostSpeed * .15);
});

test('muros: ni el input propio ni la proyección ajena atraviesan una pared', () => {
  const source = game(); at(source, 1, 1, 'up'); at(source, 1, 1, 'up', 'up', 1);
  const original = structuredClone(source);
  const prediction = new MovementPrediction(); prediction.accept(snap(source), 'miga', 'p', 0); prediction.input(1, 'up', 0);
  const view = prediction.project(200);
  close(view.actors[0].x, 1); close(view.actors[0].y, 1); close(view.actors[1].y, 1);
  assert.equal(view.actors[0].dir, 'none');
  assert.deepEqual(source, original);
});

test('giro almacenado al centro de la misma intersección del mapa', () => {
  const source = game(); at(source, 12.7, 1, 'right');
  const prediction = new MovementPrediction(); prediction.accept(snap(source), 'miga', 'p', 0); prediction.input(1, 'down', 0);
  const view = prediction.project(100);
  close(view.actors[0].x, 13); close(view.actors[0].y, 1 + source.rules.heroSpeed * .1 - .3);
  assert.equal(view.actors[0].dir, 'down');
});

test('túnel recorre su arista corta en ambos sentidos, no atraviesa el ancho del mapa', () => {
  for (const [x, direction] of [[0, 'left'], [26.9, 'right']]) {
    const source = game(); at(source, x, source.map.tunnelRow, direction);
    const prediction = new MovementPrediction(); prediction.accept(snap(source), 'miga', 'p', 0);
    const actor = prediction.project(100).actors[0];
    const expected = (x + (direction === 'left' ? -1 : 1) * source.rules.heroSpeed * .1 + source.map.width) % source.map.width;
    close(actor.x, expected); close(actor.y, source.map.tunnelRow);
  }
});

test('inputs con tiempo respetan inversión inmediata entre centros y orden secuencial', () => {
  const source = game(); at(source, 13, 21, 'right');
  const prediction = new MovementPrediction(); prediction.accept(snap(source), 'miga', 'p', 0);
  prediction.input(1, 'left', 50);
  const actor = prediction.project(100).actors[0];
  close(actor.x, 13); assert.equal(actor.dir, 'left');
  prediction.accept(snap(source, { revision: 2, ack: 1 }), 'miga', 'p', 100);
  assert.equal(prediction.project(250).actors[0].dir, 'right');
});

test('salta al teletransporte, mapa, fase, captura y época; nunca predice resultados', () => {
  const prediction = new MovementPrediction();
  const source = game(); at(source, 1, 1, 'right'); prediction.accept(snap(source), 'miga', 'p', 0); prediction.project(100);
  const teleport = structuredClone(source); at(teleport, 25, 21, 'none');
  prediction.accept(snap(teleport, { revision: 2 }), 'miga', 'p', 100);
  close(prediction.project(100).actors[0].x, 25);
  const paused = structuredClone(teleport); paused.phase = 'paused'; paused.score = 310; paused.lives = 1;
  prediction.accept(snap(paused, { revision: 3 }), 'miga', 'p', 200);
  assert.deepEqual(prediction.project(2000).actors, paused.actors); assert.equal(prediction.project(2000).phase, 'paused');
  const changed = structuredClone(source); changed.map = structuredClone(MAPS[1]); changed.level = 2; at(changed, 5, 7);
  prediction.accept(snap(changed, { revision: 4 }), 'miga', 'p', 300); close(prediction.project(300).actors[0].x, 5);
  const captured = structuredClone(changed); captured.actors[0].state = 'returning'; at(captured, 13, 11);
  prediction.accept(snap(captured, { revision: 5, epoch: 'epoch-b' }), 'miga', 'p', 400);
  close(prediction.project(400).actors[0].x, 13);
  prediction.reset(); assert.equal(prediction.project(500), null);
});

test('corrección pequeña es acotada y decae sólo por el pasillo; no cruza esquinas', () => {
  const prediction = new MovementPrediction(); const source = game(); at(source, 13, 21, 'right');
  prediction.accept(snap(source), 'miga', 'p', 0); const before = prediction.project(100).actors[0].x;
  const delayed = structuredClone(source); at(delayed, 13.3, 21, 'right');
  prediction.accept(snap(delayed, { revision: 2 }), 'miga', 'p', 100);
  close(prediction.project(100).actors[0].x, before);
  const settled = prediction.project(250).actors[0];
  assert.ok(settled.x > 13.3 && settled.x < 13.3 + source.rules.heroSpeed * .15 + .02); close(settled.y, 21);
});

test('restauración y fase nueva descartan inputs sin ack de la época o spawn anterior', () => {
  for (const boundary of ['epoch', 'phase']) {
    const prediction = new MovementPrediction(); const source = game(); at(source, 13, 21, 'none');
    prediction.accept(snap(source), 'miga', 'p', 0); prediction.input(1, 'right', 0); assert.ok(prediction.project(100).actors[0].x > 13);
    const next = structuredClone(source);
    if (boundary === 'phase') {
      next.phase = 'respawn'; prediction.accept(snap(structuredClone(next), { revision: 2 }), 'miga', 'p', 100);
      next.phase = 'playing'; prediction.accept(snap(structuredClone(next), { revision: 3 }), 'miga', 'p', 200);
    } else prediction.accept(snap(next, { revision: 0, epoch: 'new-epoch' }), 'miga', 'p', 200);
    const actor = prediction.project(300).actors[0]; close(actor.x, 13); assert.equal(actor.dir, 'none');
  }
});
