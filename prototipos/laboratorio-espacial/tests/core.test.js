// SPDX-License-Identifier: GPL-2.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlight, stepFlight, simulateFlight } from '../src/flight.js';
import { createDSKYState, decodeChannel, createTrainer, KEY_CODES } from '../src/dsky.js';
import { lessonSatisfied, apolloLessons } from '../src/tutorial.js';

test('la pausa conserva el estado de vuelo', () => {
  const s = createFlight();
  assert.equal(stepFlight(s, 0.05), s);
});
test('sin motor la gravedad incrementa la velocidad de caída', () => {
  const s = { ...createFlight(), running: true, throttle: 0 };
  const n = stepFlight(s, 0.05);
  assert.ok(n.vy < s.vy);
  assert.ok(n.h < s.h);
  assert.equal(n.fuel, s.fuel);
});
test('la asistencia permite completar un aterrizaje docente', () => {
  const s = simulateFlight({ ...createFlight(), running: true, auto: true }, 180);
  assert.equal(s.status, 'landed');
  assert.equal(s.h, 0);
  assert.ok(s.fuel >= 0);
});
test('un descenso sin freno termina en impacto', () => {
  const s = simulateFlight({ ...createFlight(), running: true, throttle: 0 }, 40);
  assert.equal(s.status, 'crashed');
  assert.equal(s.running, false);
});
test('decodifica dos cifras del programa desde canal 010', () => {
  const s = decodeChannel(createDSKYState(), 0o10, (11 << 11) | (28 << 5) | 31);
  assert.equal(s.program, '69');
});
test('no mezcla el relé de registro con el identificador de canal', () => {
  const s = decodeChannel(createDSKYState(), 0o10, (7 << 11) | (3 << 5) | 25);
  assert.equal(s.registers[0], ' 12  ');
});
test('códigos físicos del teclado y prueba docente', () => {
  assert.equal(KEY_CODES['0'], 16);
  assert.equal(KEY_CODES.ENTR, 28);
  const trainer = createTrainer();
  const events = ['VERB', '3', '5', 'ENTR'].map(k => trainer.key(k));
  assert.equal(events.at(-1).value, '35');
  assert.equal(trainer.getState().registers[0], '88888');
  trainer.finishLampTest();
  ['VERB', '3', '7', 'ENTR', '0', '0', 'ENTR'].forEach(k => trainer.key(k));
  assert.equal(trainer.getState().program, '00');
});
test('el tutorial exige la acción correspondiente', () => {
  assert.equal(lessonSatisfied(apolloLessons[0], { kind: 'key', value: 'NOUN' }), false);
  assert.equal(lessonSatisfied(apolloLessons[0], { kind: 'key', value: 'VERB' }), true);
});

test('el temporizador de V35 no borra P00 cuando se introduce una nueva orden', () => {
  const trainer = createTrainer();
  ['VERB', '3', '5', 'ENTR'].forEach(k => trainer.key(k));
  assert.equal(trainer.getState().program, '88');
  ['VERB', '3', '7', 'ENTR', '0', '0', 'ENTR'].forEach(k => trainer.key(k));
  assert.equal(trainer.getState().program, '00');
  trainer.finishLampTest();
  assert.equal(trainer.getState().program, '00');
});

test('el paso de descenso asistido no acepta el mero inicio del vuelo', () => {
  assert.equal(lessonSatisfied(apolloLessons[4], { kind: 'flight', value: 'running' }), false);
  assert.equal(lessonSatisfied(apolloLessons[4], { kind: 'flight', value: 'assisted-running' }), true);
});
