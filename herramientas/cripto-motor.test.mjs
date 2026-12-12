import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {ALPHABET, MISSION_TYPES, GameRound, normalizeLetters, caesar, substitute,
  validateAlphabet, validateMap, decodeSubstitution, frequencies, challengeFor,
  correctAnswer, sha256Text} from '../sitio/assets/js/cripto-motor.mjs';

test('César: vector conocido, retorno modular, tildes y signos', () => {
  assert.equal(caesar('HOLA, Z!', 3), 'KROD, C!');
  assert.equal(caesar('KROD, C!', -3), 'HOLA, Z!');
  assert.equal(caesar('AÑo 2026', 26), 'ANO 2026');
  assert.equal(normalizeLetters('cañón'), 'CANON');
  for (let shift = -52; shift <= 52; shift++) {
    assert.equal(caesar(caesar(ALPHABET + ' .- 123', shift), -shift), ALPHABET + ' .- 123');
  }
  assert.throws(() => caesar('A', 0.5), TypeError);
  assert.throws(() => caesar('A', NaN), TypeError);
});

test('Sustitución: permutaciones completas e inversa parcial', () => {
  assert.equal(validateAlphabet(ALPHABET), true);
  assert.equal(validateAlphabet('A'.repeat(26)), false);
  assert.throws(() => substitute('ABC', 'XYZ'), TypeError);
  assert.equal(decodeSubstitution('XYY!', {X: 'A', Y: 'B'}), 'ABB!');
  assert.equal(decodeSubstitution('XYZ', {X: 'A'}), 'A··');
  assert.equal(validateMap({X: 'A', Y: 'A'}), false);
  assert.equal(validateMap({X: 'A', Y: ''}), true);
  assert.equal(validateMap({X: 'AB'}), false);
  assert.equal(validateMap({1: 'A'}), false);
  assert.throws(() => decodeSubstitution('ABC', {A: 'X', B: 'X'}), TypeError);
});

test('Todas las variantes se cifran y se recuperan sin mensajes incompletos', () => {
  for (let variant = 0; variant < 3; variant++) {
    const c = challengeFor('caesar', variant);
    assert.equal(caesar(c.cipher, -c.shift), c.plain);
    assert.equal(correctAnswer(c, c.shift), true);
    assert.equal(correctAnswer(c, String(c.shift)), false);
    const s = challengeFor('substitution', variant);
    assert.equal(validateAlphabet(s.alphabet), true);
    const inverse = Object.fromEntries([...s.alphabet].map((letter, i) => [letter, ALPHABET[i]]));
    assert.equal(decodeSubstitution(s.cipher, inverse), s.plain);
    assert.equal(correctAnswer(s, s.plain), true);
  }
  assert.equal(MISSION_TYPES.length, 3);
  assert.throws(() => challengeFor('rsa'), TypeError);
  assert.throws(() => challengeFor('caesar', -1), RangeError);
});

test('Frecuencias: denominador sólo de letras y orden estable en empates', () => {
  const rows = frequencies('Áa, B 22!');
  assert.deepEqual(rows.slice(0, 2).map(({letter, count}) => ({letter, count})),
    [{letter: 'A', count: 2}, {letter: 'B', count: 1}]);
  assert.equal(rows.reduce((sum, row) => sum + row.count, 0), 3);
  assert.ok(Math.abs(rows.reduce((sum, row) => sum + row.percent, 0) - 100) < 1e-9);
  assert.ok(frequencies('123!').every(row => row.count === 0 && row.percent === 0));
});

test('Puntos: victoria única, pistas y errores con un mínimo de 20', () => {
  const r = new GameRound(challengeFor('caesar'));
  assert.equal(r.verify(0), false);
  assert.equal(r.hint(), r.challenge.hints[0]);
  assert.equal(r.verify(r.challenge.shift), true);
  assert.equal(r.points, 75);
  assert.equal(r.status, 'solved');
  assert.equal(r.verify(r.challenge.shift), false);
  assert.equal(r.points, 75);
  assert.equal(r.hint(), null);
  assert.equal(r.reveal(), 'solved');
  const minimum = new GameRound(challengeFor('caesar'));
  minimum.hint(); minimum.hint();
  assert.equal(minimum.hint(), null);
  for (let i = 0; i < 30; i++) minimum.verify(0);
  minimum.verify(minimum.challenge.shift);
  assert.equal(minimum.points, 20);
});

test('Pausa: detiene tiempo, verificación y pistas; reanudar conserva estado', () => {
  const r = new GameRound(challengeFor('caesar'), {timed: true, limit: 10});
  r.advance(3);
  assert.equal(r.togglePause(), true);
  r.advance(100);
  assert.equal(r.elapsed, 3);
  assert.equal(r.verify(r.challenge.shift), false);
  assert.equal(r.hint(), null);
  assert.equal(r.wrongAttempts, 0);
  assert.equal(r.togglePause(), false);
  r.advance(2);
  assert.equal(r.elapsed, 5);
  assert.equal(r.verify(r.challenge.shift), true);
  assert.equal(r.points, 100);
});

test('Tiempo agotado: bloquea premios, permite solución y no sigue acumulando', () => {
  const r = new GameRound(challengeFor('caesar'), {timed: true, limit: 10});
  r.advance(10);
  assert.equal(r.status, 'expired');
  assert.equal(r.verify(r.challenge.shift), false);
  assert.equal(r.points, 0);
  r.advance(100);
  assert.equal(r.elapsed, 10);
  assert.equal(r.reveal(), 'revealed');
  assert.equal(r.points, 0);
});

test('Práctica ilimitada y solución sin premio', () => {
  const r = new GameRound(challengeFor('caesar'));
  r.advance(10000);
  assert.equal(r.status, 'playing');
  assert.equal(r.reveal(), 'revealed');
  assert.equal(r.verify(r.challenge.shift), false);
  assert.equal(r.points, 0);
  assert.throws(() => r.advance(-1), RangeError);
  assert.throws(() => new GameRound(r.challenge, {limit: 0}), RangeError);
});

test('Integridad: bytes del mensaje actual, no una respuesta estática de la variante', () => {
  const c = challengeFor('integrity');
  assert.equal(correctAnswer(c, {same: false, candidate: c.candidate}), true);
  assert.equal(correctAnswer(c, {same: true, candidate: c.original}), true);
  assert.equal(correctAnswer(c, {same: true, candidate: c.original + ' '}), false);
  assert.equal(correctAnswer(c, {same: false, candidate: c.original + ' '}), true);
  assert.equal(correctAnswer(c, null), false);
  assert.equal(correctAnswer(c, {same: 'true', candidate: c.original}), false);
});

test('SHA-256 real: vector abc, espacio, Unicode y falta de Web Crypto', async () => {
  assert.equal(await sha256Text('abc', webcrypto),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.notEqual(await sha256Text('abc', webcrypto), await sha256Text('abc ', webcrypto));
  assert.notEqual(await sha256Text('é', webcrypto), await sha256Text('e\u0301', webcrypto));
  await assert.rejects(sha256Text('abc', {}), /HTTPS/);
});
