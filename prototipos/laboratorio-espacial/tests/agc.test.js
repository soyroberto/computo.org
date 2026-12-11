// SPDX-License-Identifier: GPL-2.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAGC, ROPE } from '../vendor/agc/adapter.js';
import { createAGCInput } from '../src/agc-input.js';
import { createDSKYState, decodeChannel } from '../src/dsky.js';

const channels = [0o10, 0o11, 0o163];
async function fixture() {
  let display = createDSKYState();
  const cpu = await createAGC({ onChannel: (channel, value) => {
    if (channels.includes(channel)) display = decodeChannel(display, channel, value);
  }});
  const input = createAGCInput(cpu);
  cpu.advance(3000);
  const advance = ms => { for (let t = 0; t < ms; t += 25) input.advance(Math.min(25, ms - t)); };
  return { cpu, input, advance, display: () => display };
}

test('Luminary099 conserva identidad, hash y reset físico de la CPU real', async () => {
  const { cpu } = await fixture();
  assert.equal(cpu.getState().rope.sha256, ROPE.sha256);
  assert.equal(cpu.getState().rope.mission, 'Apollo 11');
  assert.equal(cpu.getState().droppedEvents, 0);
  cpu.reset();
  assert.equal(cpu.getState().registers.Z, 0o4000);
  assert.equal(cpu.getState().cycles, 0);
});

test('V35E en la CPU real llena los campos y tres registros del decoder usado por la UI', async () => {
  const f = await fixture();
  ['VERB', '3', '5', 'ENTR'].forEach(k => f.input.key(k));
  let success = false;
  for (let t = 0; t < 6000; t += 25) {
    f.advance(25);
    const s = f.display();
    if (s.program === '88' && s.verb === '88' && s.noun === '88' && s.registers.every(r => r === '88888')) {
      success = true; break;
    }
  }
  assert.ok(success, JSON.stringify(f.display()));
  assert.equal(f.input.pending, 0);
  assert.equal(f.cpu.getState().droppedEvents, 0);
});

test('V37E00E produce P00 desde la CPU real después de probar lámparas', async () => {
  const f = await fixture();
  ['VERB', '3', '5', 'ENTR'].forEach(k => f.input.key(k));
  f.advance(8000);
  ['VERB', '3', '7', 'ENTR', '0', '0', 'ENTR'].forEach(k => f.input.key(k));
  f.advance(3000);
  assert.equal(f.input.pending, 0);
  assert.equal(f.display().program, '00');
  assert.equal(f.cpu.getState().droppedEvents, 0);
});

test('PRO se pulsa durante 100 ms de CPU y preserva los otros bits de 032', async () => {
  const f = await fixture();
  const before = f.cpu.readChannel(0o32);
  f.input.key('PRO'); f.input.advance(50);
  assert.equal(f.cpu.readChannel(0o32) & 0o20000, 0);
  assert.equal(f.cpu.readChannel(0o32) & ~0o20000, before & ~0o20000);
  f.input.advance(50);
  assert.equal(f.cpu.readChannel(0o32) & 0o20000, 0o20000);
});

test('los seis latches de signo corresponden a las filas históricas y + tiene prioridad', () => {
  const plus = [7, 5, 2], minus = [6, 4, 1];
  for (let i = 0; i < 3; i++) {
    let s = createDSKYState();
    s = decodeChannel(s, 0o10, (minus[i] << 11) | 0o2000);
    assert.equal(s.signs[i], '-');
    s = decodeChannel(s, 0o10, (plus[i] << 11) | 0o2000);
    assert.equal(s.signs[i], '+');
    s = decodeChannel(s, 0o10, plus[i] << 11);
    assert.equal(s.signs[i], '-');
    s = decodeChannel(s, 0o10, minus[i] << 11);
    assert.equal(s.signs[i], '');
  }
});

test('0163 conserva fase flash, lámparas y EL OFF sin borrar cifras multiplexadas', () => {
  let s = decodeChannel(createDSKYState(), 0o10, (10 << 11) | (3 << 5) | 25);
  s = decodeChannel(s, 0o163, 0o1740);
  assert.equal(s.verb, '12');
  assert.ok(s.blink && s.elOff && s.lights.RESTART && s.lights.STBY && s.lights['OPR ERR']);
  s = decodeChannel(s, 0o163, 0);
  assert.equal(s.verb, '12');
  assert.equal(s.blink, false);
  assert.equal(s.elOff, false);
});
