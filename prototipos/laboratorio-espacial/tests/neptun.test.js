// SPDX-License-Identifier: GPL-2.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEPTUN_LIMITS as L,
  createNeptunState,
  stepNeptun,
  setMode,
  setChannelFault,
  commandNeptun,
  voteNeptunValues,
} from '../src/neptun-model.js';

const close = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);
};
function faults(state, ...indices) {
  return indices.reduce((s, i) => setChannelFault(s, i, true), state);
}
function freezeDeep(x) {
  if (x && typeof x === 'object') {
    Object.freeze(x);
    Object.values(x).forEach(freezeDeep);
  }
  return x;
}

test('estado inicial explícitamente educativo, pausado, tres canales y margen en metros', () => {
  const s = createNeptunState();
  assert.equal(s.educational, true);
  assert.equal(s.status, 'pausado');
  assert.equal(s.mode, 'auto');
  assert.equal(s.method, 'hold');
  assert.equal(s.channels.length, 3);
  assert.equal(s.vote.count, 3);
  assert.equal(s.vote.reason, 'unanimous');
  assert.equal(s.result.applied, 0);
  close(s.stoppingDistance, 2);
  close(s.margin, 998);
});

test('votación unánime y media de la pareja coincidente', () => {
  close(voteNeptunValues([0.1, 0.1, 0.1]).value, 0.1);
  const vote = voteNeptunValues([0.1, 0.102, 0.5]);
  assert.equal(vote.valid, true);
  assert.deepEqual(vote.members, [0, 1]);
  assert.deepEqual(vote.excluded, [2]);
  close(vote.value, 0.101);
});

test('sin pareja coincidente no hay resultado ni mayoría', () => {
  const vote = voteNeptunValues([0.1, 0.3, -0.2]);
  assert.equal(vote.valid, false);
  assert.equal(vote.value, null);
  assert.equal(vote.reason, 'no-majority');
});

test('una cadena de coincidencias ambiguas no se resuelve escogiendo un canal arbitrario', () => {
  const vote = voteNeptunValues([0, 0.004, 0.008]);
  assert.equal(vote.valid, false);
  assert.equal(vote.reason, 'ambiguous-majority');
});

for (let index = 0; index < 3; index += 1) {
  test(`un sesgo del canal ${index + 1} se excluye y auto sigue con los otros dos`, () => {
    const nominal = commandNeptun(createNeptunState(), 'approach');
    const s = setChannelFault(nominal, index, true);
    assert.equal(s.status, 'enmarcha');
    assert.equal(s.vote.valid, true);
    assert.equal(s.vote.count, 2);
    assert.deepEqual(s.vote.excluded, [index]);
    assert.equal(s.channels[index].excluded, true);
    assert.equal(s.channels[index].faultEnabled, true);
    close(s.result.applied, nominal.result.applied);
    assert.ok(stepNeptun(s, 1).distance < s.distance);
  });
}

for (const pair of [[0, 1], [0, 2], [1, 2]]) {
  test(`dos sesgos distintos (${pair}) bloquean auto y solicitan supervisión manual`, () => {
    let s = commandNeptun(createNeptunState(), 'approach');
    s = faults(s, ...pair);
    assert.equal(s.vote.valid, false);
    assert.equal(s.result.value, null);
    assert.equal(s.result.applied, 0);
    assert.equal(s.status, 'pausado');
    assert.equal(s.autoBlocked, true);
    assert.equal(s.supervisionRequired, true);
    assert.ok(s.warnings.includes('NO_MAJORITY_MANUAL_SUPERVISION'));
    assert.deepEqual(stepNeptun(s, 10), s);
    assert.equal(commandNeptun(s, 'approach').status, 'pausado');
  });
}

test('tres fallos distintos tampoco fabrican una mayoría', () => {
  const s = faults(createNeptunState(), 0, 1, 2);
  assert.equal(s.vote.valid, false);
  assert.equal(s.autoBlocked, true);
});

test('manual permite approach y brake incluso sin mayoría', () => {
  let s = faults(createNeptunState({ distance: 50, velocity: 0 }), 0, 1);
  s = setMode(s, 'manual');
  assert.equal(s.status, 'pausado');
  s = commandNeptun(s, 'approach');
  assert.equal(s.result.source, 'manual');
  close(s.result.applied, L.maxAcceleration);
  s = stepNeptun(s, 2);
  close(s.velocity, 0.5);
  close(s.distance, 49.5);
  assert.equal(s.supervisionRequired, true);
  s = commandNeptun(s, 'brake');
  s = stepNeptun(s, 5);
  assert.equal(s.status, 'pausado');
  close(s.velocity, 0);
  close(s.distance, 49);
  close(s.elapsed, 4);
});

test('volver a auto con dos fallos pausa un movimiento manual', () => {
  let s = setMode(faults(createNeptunState(), 0, 1), 'manual');
  s = commandNeptun(s, 'approach');
  s = setMode(s, 'auto');
  assert.equal(s.mode, 'auto');
  assert.equal(s.status, 'pausado');
  assert.equal(s.result.applied, 0);
});

test('reparar un canal recupera mayoría, pero exige reanudar explícitamente', () => {
  let s = faults(commandNeptun(createNeptunState(), 'approach'), 0, 1);
  s = setChannelFault(s, 0, false);
  assert.equal(s.vote.valid, true);
  assert.equal(s.autoBlocked, false);
  assert.equal(s.status, 'pausado');
  s = commandNeptun(s, 'approach');
  assert.equal(s.status, 'enmarcha');
});

test('un sesgo común conserva unanimidad y altera un resultado equivocado', () => {
  const a = commandNeptun(createNeptunState({ distance: 20, velocity: 0.68 }), 'approach');
  const b = commandNeptun(createNeptunState({
    distance: 20, velocity: 0.68, commonBias: 0.1,
  }), 'approach');
  assert.equal(b.vote.valid, true);
  assert.equal(b.vote.count, 3);
  assert.equal(b.autoBlocked, false);
  assert.equal(b.channels.some((c) => c.faultEnabled), false);
  close(b.result.value - a.result.value, 0.1);
  assert.ok(stepNeptun(b, 1).velocity > stepNeptun(a, 1).velocity);
  assert.ok(b.warnings.includes('COMMON_MODE_NOT_PROTECTED'));
});

test('hold pausa el escenario y no borra su velocidad', () => {
  let s = commandNeptun(createNeptunState(), 'approach');
  s = stepNeptun(s, 1);
  const v = s.velocity;
  s = commandNeptun(s, 'hold');
  assert.equal(s.status, 'pausado');
  assert.equal(s.velocity, v);
  assert.equal(s.result.applied, 0);
  assert.deepEqual(stepNeptun(s, 60), s);
});

test('frenado tiene solución cinemática y no invierte el signo', () => {
  let s = createNeptunState({ distance: 100, velocity: 1 });
  s = stepNeptun(commandNeptun(s, 'brake'), 60);
  assert.equal(s.status, 'pausado');
  close(s.velocity, 0);
  close(s.distance, 98);
  close(s.elapsed, 4);
});

test('brake también detiene una separación en modo manual', () => {
  let s = setMode(createNeptunState({ distance: 100, velocity: -1 }), 'manual');
  s = stepNeptun(commandNeptun(s, 'brake'), 10);
  close(s.distance, 102);
  close(s.velocity, 0);
  assert.equal(s.status, 'pausado');
});

test('brake en reposo queda pausado', () => {
  const s = commandNeptun(createNeptunState({ velocity: 0 }), 'brake');
  assert.equal(s.status, 'pausado');
  assert.deepEqual(stepNeptun(s, 1), s);
});

test('aproximación automática nominal llega a acoplado sin teleportar', () => {
  let s = commandNeptun(createNeptunState(), 'approach');
  let previous = s.distance;
  for (let i = 0; i < 1200 && s.status === 'enmarcha'; i += 1) {
    s = stepNeptun(s, 1);
    assert.ok(s.distance <= previous + 1e-8);
    assert.ok(s.distance >= 0);
    previous = s.distance;
  }
  assert.equal(s.status, 'acoplado');
  assert.equal(s.distance, 0);
  assert.ok(s.impactVelocity <= L.dockingVelocity);
  assert.ok(s.elapsed > 300);
});

test('contacto rápido aborta y guarda velocidad de impacto, sin distancia negativa', () => {
  let s = setMode(createNeptunState({ distance: 0.1, velocity: 1 }), 'manual');
  s = stepNeptun(commandNeptun(s, 'approach'), 10);
  assert.equal(s.status, 'abortado');
  assert.equal(s.abortReason, 'impact-speed');
  assert.equal(s.distance, 0);
  assert.equal(s.velocity, 0);
  assert.ok(s.impactVelocity > 1);
  close(0.1, s.elapsed + 0.125 * s.elapsed ** 2);
});

test('contacto lento bajo frenado se resuelve dentro del subpaso', () => {
  let s = createNeptunState({ distance: 0.001, velocity: 0.1 });
  s = stepNeptun(commandNeptun(s, 'brake'), 1);
  assert.equal(s.status, 'acoplado');
  assert.equal(s.distance, 0);
  assert.ok(s.impactVelocity > 0);
  assert.ok(s.impactVelocity <= L.dockingVelocity);
});

test('margen negativo indica distancia insuficiente para frenar a aceleración máxima', () => {
  const s = createNeptunState({ distance: 1, velocity: 1 });
  close(s.margin, -1);
  assert.ok(s.warnings.includes('NEGATIVE_BRAKING_MARGIN'));
});

test('límite superior de velocidad aborta y mantiene valores acotados', () => {
  let s = setMode(createNeptunState({ distance: 1000, velocity: 9.99 }), 'manual');
  s = stepNeptun(commandNeptun(s, 'approach'), 1);
  assert.equal(s.status, 'abortado');
  assert.equal(s.abortReason, 'velocity-limit');
  assert.ok(s.velocity <= L.maxVelocity);
  assert.ok(s.distance >= 0 && s.distance <= L.maxDistance);
});

test('salir del rango de distancia aborta y no rebasa el límite', () => {
  let s = setMode(createNeptunState({ distance: 4999.99, velocity: -1 }), 'manual');
  s = stepNeptun(commandNeptun(s, 'approach'), 1);
  assert.equal(s.status, 'abortado');
  assert.equal(s.abortReason, 'distance-limit');
  assert.equal(s.distance, L.maxDistance);
});

test('acoplado y abortado son terminales, salvo reset', () => {
  for (const s of [
    createNeptunState({ distance: 0, velocity: 0.1 }),
    createNeptunState({ distance: 0, velocity: 1 }),
  ]) {
    assert.ok(['acoplado', 'abortado'].includes(s.status));
    assert.equal(stepNeptun(s, 1).elapsed, 0);
    assert.equal(commandNeptun(s, 'approach').status, s.status);
    assert.equal(commandNeptun(s, 'brake').status, s.status);
    assert.equal(setMode(s, 'manual').status, s.status);
    assert.deepEqual(commandNeptun(s, 'reset'), createNeptunState());
  }
});

test('reset elimina fallos y sesgo común y vuelve al escenario estándar', () => {
  const s = faults(setMode(createNeptunState({ commonBias: 0.1 }), 'manual'), 0, 1);
  assert.deepEqual(commandNeptun(s, 'reset'), createNeptunState());
});

test('dt cero no avanza; dt inválido se rechaza incluso en pausa', () => {
  const s = createNeptunState();
  assert.deepEqual(stepNeptun(s, 0), s);
  for (const dt of [-1, 60.01, NaN, Infinity, '1', undefined]) {
    assert.throws(() => stepNeptun(s, dt));
  }
});

test('opciones, modos, índices, banderas y comandos inválidos se rechazan', () => {
  const s = createNeptunState();
  for (const opts of [null, [], { distance: -1 }, { distance: 5001 },
    { velocity: 11 }, { velocity: -6 }, { commonBias: NaN }, { commonBias: 0.3 }]) {
    assert.throws(() => createNeptunState(opts));
  }
  for (const mode of ['automatic', '', null]) assert.throws(() => setMode(s, mode));
  for (const i of [-1, 3, 0.5, '0']) assert.throws(() => setChannelFault(s, i, true));
  assert.throws(() => setChannelFault(s, 0, 1));
  assert.throws(() => commandNeptun(s, 'dock'));
  assert.throws(() => stepNeptun({}, 1));
  assert.throws(() => voteNeptunValues([1, 2]));
  assert.throws(() => voteNeptunValues([1, NaN, 2]));
});

test('operaciones públicas son puras incluso con estado congelado en profundidad', () => {
  const original = freezeDeep(commandNeptun(createNeptunState(), 'approach'));
  const snapshot = JSON.stringify(original);
  for (const fn of [
    (s) => stepNeptun(s, 1),
    (s) => setMode(s, 'manual'),
    (s) => setChannelFault(s, 1, true),
    (s) => commandNeptun(s, 'brake'),
    (s) => commandNeptun(s, 'reset'),
  ]) {
    const next = fn(original);
    assert.notEqual(next, original);
    assert.notEqual(next.channels, original.channels);
    assert.equal(JSON.stringify(original), snapshot);
  }
});

test('subpasos constantes producen el mismo vuelo para particiones regulares del tiempo', () => {
  const initial = commandNeptun(createNeptunState({ distance: 100, velocity: 1 }), 'approach');
  const single = stepNeptun(initial, 10);
  let partitioned = initial;
  for (let i = 0; i < 10; i += 1) partitioned = stepNeptun(partitioned, 1);
  close(single.distance, partitioned.distance, 1e-7);
  close(single.velocity, partitioned.velocity, 1e-7);
  close(single.elapsed, partitioned.elapsed, 1e-7);
});

test('todas las combinaciones de fallos y modos mantienen invariantes durante 60 s', () => {
  for (let mask = 0; mask < 8; mask += 1) {
    for (const mode of ['auto', 'manual']) {
      let s = setMode(createNeptunState(), mode);
      for (let i = 0; i < 3; i += 1) s = setChannelFault(s, i, Boolean(mask & (1 << i)));
      s = stepNeptun(commandNeptun(s, 'approach'), 60);
      assert.ok(Number.isFinite(s.distance) && Number.isFinite(s.velocity));
      assert.ok(s.distance >= 0 && s.distance <= L.maxDistance);
      assert.ok(s.velocity >= L.minVelocity && s.velocity <= L.maxVelocity);
      assert.ok(Math.abs(s.result.applied) <= L.maxAcceleration);
      if (mode === 'auto' && !s.vote.valid) {
        assert.equal(s.status, 'pausado');
        assert.equal(s.elapsed, 0);
      }
    }
  }
});
