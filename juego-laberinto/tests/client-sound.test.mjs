import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalSound } from '../.build/src/sound.js';

class Parameter {
  value = 0; operations = [];
  setValueAtTime(value, time) { this.value = value; this.operations.push(['set', value, time]); }
  exponentialRampToValueAtTime(value, time) { this.value = value; this.operations.push(['exponential', value, time]); }
  linearRampToValueAtTime(value, time) { this.value = value; this.operations.push(['linear', value, time]); }
  cancelScheduledValues(time) { this.operations.push(['cancel', time]); }
}
class FakeGain {
  gain = new Parameter(); disconnected = false;
  connect() {} disconnect() { this.disconnected = true; }
}
class FakeOscillator {
  frequency = new Parameter(); type = 'sine'; onended = null; starts = []; stops = []; disconnected = false;
  connect() {} disconnect() { this.disconnected = true; }
  start(time) { this.starts.push(time); }
  stop(time) { this.stops.push(time); }
  finish() { this.onended?.(); }
}
class Context {
  state = 'suspended'; currentTime = 0; destination = {}; gains = []; oscillators = []; closed = false;
  createGain() { const gain = new FakeGain(); this.gains.push(gain); return gain; }
  createOscillator() { const node = new FakeOscillator(); this.oscillators.push(node); return node; }
  async resume() { this.state = 'running'; }
  async close() { this.closed = true; this.state = 'closed'; }
}
function setup() {
  const context = new Context(); let created = 0;
  const sound = new LocalSound(() => { created++; return context; });
  return { sound, context, get created() { return created; } };
}

test('apagado inicial, volumen y cues no crean AudioContext fuera de gesto', () => {
  const h = setup(); assert.equal(h.sound.on, false); assert.equal(h.sound.volumePercent, 45);
  h.sound.play('power'); h.sound.setVolume(80); h.sound.play('dot');
  assert.equal(h.created, 0); assert.equal(h.context.oscillators.length, 0);
});
test('gesto activa audio; silencio corta nodos actuales y futuros, no sólo cues siguientes', async () => {
  const h = setup(); assert.equal(await h.sound.toggleFromGesture(), true);
  h.sound.play('power'); assert.equal(h.context.oscillators.length, 2);
  assert.ok(h.context.oscillators.every(node => node.starts.length === 1 && node.stops.length === 1));
  h.sound.mute(); assert.equal(h.sound.on, false); assert.equal(h.context.gains[0].gain.value, 0);
  assert.ok(h.context.oscillators.every(node => node.disconnected && node.onended === null && node.stops.length >= 2));
  assert.ok(h.context.gains.slice(1).every(node => node.disconnected));
  h.sound.play('fruit'); assert.equal(h.context.oscillators.length, 2);
  assert.equal(await h.sound.toggleFromGesture(), true); assert.equal(h.created, 1);
  h.sound.dispose(); assert.equal(h.context.closed, true);
});
test('motivos diferenciados y originales; nodos terminados se desconectan', async () => {
  const h = setup(); await h.sound.toggleFromGesture();
  const motifs = [];
  for (const cue of ['dot', 'power', 'ghost_eaten', 'fruit', 'life_lost', 'level', 'victory', 'defeat']) {
    const start = h.context.oscillators.length; h.context.currentTime += 1; h.sound.play(cue);
    const nodes = h.context.oscillators.slice(start);
    const relative = time => Number((time - h.context.currentTime).toFixed(4));
    motifs.push(JSON.stringify(nodes.map(node => [node.type, node.frequency.operations.map(([kind, value, time]) => [kind, value, relative(time)]), node.starts.map(relative)])));
    nodes.forEach(node => node.finish());
    assert.ok(nodes.every(node => node.disconnected && node.onended === null));
  }
  assert.equal(new Set(motifs).size, motifs.length);
});
test('polifonía incluye sonidos programados, volumen cero silencia realmente todos', async () => {
  const h = setup(); await h.sound.toggleFromGesture();
  for (let i = 0; i < 30; i++) h.sound.play('power');
  assert.equal(h.context.oscillators.filter(node => !node.disconnected).length, 10);
  h.sound.setVolume(0); assert.equal(h.context.oscillators.filter(node => !node.disconnected).length, 0);
  const count = h.context.oscillators.length; h.sound.play('fruit'); assert.equal(h.context.oscillators.length, count);
  h.sound.setVolume(200); assert.equal(h.sound.volumePercent, 100); assert.ok(h.context.gains[0].gain.value > 0);
  h.sound.mute(); h.sound.setVolume(75); assert.equal(h.context.gains[0].gain.value, 0);
});
test('mute mientras resume está pendiente no reactiva sonido al resolver la promesa', async () => {
  const context = new Context(); let resolve;
  context.resume = () => new Promise(r => { resolve = () => { context.state = 'running'; r(); }; });
  const sound = new LocalSound(() => context); const activating = sound.toggleFromGesture();
  sound.mute(); resolve(); assert.equal(await activating, false); assert.equal(sound.on, false);
  sound.play('power'); assert.equal(context.oscillators.length, 0); assert.equal(context.gains[0].gain.value, 0);
});
