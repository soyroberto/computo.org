import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// Compile the actual renderer and engine in memory: no Renderer mocks or stale .build output.
const { outputFiles } = await build({
  stdin: {
    contents: "export { Renderer } from './src/render.ts'; export { createGame } from './shared/engine.ts'; export { MAPS } from './shared/maps.ts';",
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
    sourcefile: 'client-render-test-entry.ts',
    loader: 'ts',
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { Renderer, createGame, MAPS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const TAU = Math.PI * 2;
const COLORS = { miga: '#ffd84a', bruma: '#72ccbe', eco: '#b4a4df', nimbo: '#e89c8d', lumbre: '#a4cf74' };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

class RecordingContext {
  operations = []; path = []; stack = [];
  style = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, globalAlpha: 1, shadowBlur: 0, dash: [], transform: [1, 0, 0, 1, 0, 0] };
  constructor() {
    for (const key of ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'shadowBlur', 'shadowColor', 'font', 'textAlign', 'textBaseline', 'lineCap']) {
      Object.defineProperty(this, key, { get: () => this.style[key], set: value => { this.style[key] = value; } });
    }
  }
  record(op, extra = {}) { this.operations.push({ op, ...structuredClone(this.style), ...extra }); }
  save() { this.stack.push(structuredClone(this.style)); }
  restore() { assert.ok(this.stack.length, 'balanced Canvas save/restore'); this.style = this.stack.pop(); }
  setTransform(...matrix) { this.style.transform = matrix; }
  translate(x, y) {
    const [a, b, c, d, e, f] = this.style.transform;
    this.style.transform = [a, b, c, d, e + a * x + c * y, f + b * x + d * y];
    this.record('translate', { args: [x, y] });
  }
  beginPath() { this.path = []; }
  moveTo(...args) { this.path.push(['moveTo', ...args]); }
  lineTo(...args) { this.path.push(['lineTo', ...args]); }
  arc(...args) { this.path.push(['arc', ...args]); }
  ellipse(...args) { this.path.push(['ellipse', ...args]); }
  quadraticCurveTo(...args) { this.path.push(['quadraticCurveTo', ...args]); }
  bezierCurveTo(...args) { this.path.push(['bezierCurveTo', ...args]); }
  roundRect(...args) { this.path.push(['roundRect', ...args]); }
  closePath() { this.path.push(['closePath']); }
  fill() { this.record('fill', { path: structuredClone(this.path) }); }
  stroke() { this.record('stroke', { path: structuredClone(this.path) }); }
  fillRect(...args) { this.record('fillRect', { args }); }
  setLineDash(dash) { this.style.dash = [...dash]; }
  fillText(...args) { this.record('fillText', { args }); }
  strokeText(...args) { this.record('strokeText', { args }); }
  drawImage(image, ...args) { this.record('drawImage', { image, args }); }
  createLinearGradient(...args) { return this.gradient('linear', args); }
  createRadialGradient(...args) { return this.gradient('radial', args); }
  gradient(kind, args) {
    const value = { kind, args, stops: [] };
    // Only serializable gradient data is assigned to a style.
    Object.defineProperty(value, 'addColorStop', { value: (offset, color) => value.stops.push([offset, color]) });
    return value;
  }
}
class RecordingCanvas {
  width = 0; height = 0; context = new RecordingContext();
  getContext(kind) { assert.equal(kind, '2d'); return this.context; }
}

function harness(t, { reduced = false, ratio = 1 } = {}) {
  const originals = new Map();
  const install = (name, value) => {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  };
  let now = 1000;
  const listeners = [];
  const media = { matches: reduced, addEventListener(type, callback) { assert.equal(type, 'change'); listeners.push(callback); } };
  const layers = [];
  install('window', { devicePixelRatio: ratio, matchMedia(query) { assert.equal(query, '(prefers-reduced-motion: reduce)'); return media; } });
  install('document', { createElement(tag) { assert.equal(tag, 'canvas'); const canvas = new RecordingCanvas(); layers.push(canvas); return canvas; } });
  install('performance', { now: () => now });
  t.after(() => { for (const [name, descriptor] of originals) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; } });
  const canvas = new RecordingCanvas();
  const renderer = new Renderer(canvas);
  return {
    canvas, renderer, layers, clock(value) { now = value; },
    reduced(value) { media.matches = value; for (const callback of listeners) callback({ matches: value }); },
    frame(state, options) {
      canvas.context.operations = [];
      if (arguments.length === 1) renderer.render(state); else renderer.render(state, options);
      assert.equal(canvas.context.stack.length, 0);
      return canvas.context.operations;
    },
  };
}
function game() {
  const state = createGame({ seed: 177 });
  state.phase = 'playing'; state.phaseMs = 0; state.elapsedMs = 0;
  state.protectionRemainingMs = 0; state.powerRemainingMs = 0;
  state.pellets.fill(false); state.fruit.active = false; state.events = [];
  state.actors.forEach((actor, i) => Object.assign(actor, { x: 3 + i * 4, y: 5, dir: 'right', nextDir: 'right', state: 'normal' }));
  return state;
}
function actorPaints(operations, actor, ratio = 1) {
  const x = (actor.x + .5) * 24 * ratio, y = (actor.y + .5) * 24 * ratio;
  return operations.filter(op => ['fill', 'stroke', 'fillText', 'strokeText'].includes(op.op) && op.transform[4] === x && op.transform[5] === y);
}
function body(operations, actor) {
  const color = actor.state === 'frightened' && actor.id !== 'miga' ? '#3054c7' : COLORS[actor.id];
  const found = actorPaints(operations, actor).filter(op => op.op === 'fill' && op.fillStyle === color && op.path.some(command => command[0] === 'arc' && command[3] === 9));
  assert.equal(found.length, 1, `one classic body for ${actor.id}`);
  return found[0];
}
function freeze(value) { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; }
function dotRays(operations) { return operations.filter(op => op.op === 'stroke' && op.strokeStyle === '#f3c595' && op.path.length === 2); }

for (const [direction, angle] of [['right', 0], ['down', Math.PI / 2], ['left', Math.PI], ['up', -Math.PI / 2]]) {
  test(`Miga: círculo amarillo y cuña triangular orientada ${direction}`, t => {
    const h = harness(t), state = game(), actor = state.actors[0];
    actor.dir = direction; actor.nextDir = direction === 'left' ? 'right' : 'left';
    const operations = h.frame(state), drawing = body(operations, actor);
    assert.equal(drawing.fillStyle, '#ffd84a');
    assert.deepEqual(drawing.path[0], ['moveTo', 0, 0]);
    assert.deepEqual(drawing.path.at(-1), ['closePath']);
    assert.equal(drawing.path.length, 3, 'just center, circular arc and closing mouth edge');
    const arc = drawing.path[1];
    assert.equal(arc[0], 'arc'); assert.deepEqual(arc.slice(1, 4), [0, 0, 9]);
    close((arc[4] + arc[5] - TAU) / 2, angle);
    assert.ok(arc[5] - arc[4] > Math.PI && arc[5] - arc[4] < TAU);
    assert.ok(!actorPaints(operations, actor).some(op => op.op.endsWith('Text') || op.path.some(command => command[0] === 'ellipse' || command[0] === 'roundRect')));
  });
}

test('Miga usa elapsedMs, no reloj del render; sin desplazamiento ni balanceo', t => {
  const h = harness(t), state = game(), actor = state.actors[0];
  const first = body(h.frame(state), actor);
  h.clock(9000);
  assert.deepEqual(body(h.frame(state), actor), first, 'wall-clock changes cannot animate the body');
  state.elapsedMs = 95;
  const later = body(h.frame(state), actor);
  assert.notDeepEqual(later.path, first.path);
  close(later.path[1][4], .3 + Math.sin(1) * .14);
  assert.deepEqual(later.transform, first.transform);
  const translations = h.frame(state).filter(op => op.op === 'translate');
  assert.equal(translations.length, state.actors.length + 1, 'only ownHalo and actual actor origins');
  for (const op of translations) assert.ok(state.actors.some(a => op.args[0] === (a.x + .5) * 24 && op.args[1] === (a.y + .5) * 24));
});

test('Miga quieta: orientación nextDir y right de reserva, boca estable sin mutar actor', t => {
  const h = harness(t), state = game(), actor = state.actors[0];
  actor.dir = 'none'; actor.nextDir = 'up';
  const original = structuredClone(actor), first = body(h.frame(state), actor);
  close(first.path[1][4], -Math.PI / 2 + .28);
  state.elapsedMs = 990;
  assert.deepEqual(body(h.frame(state), actor), first);
  assert.deepEqual(actor, original);
  actor.nextDir = 'none';
  close(body(h.frame(state), actor).path[1][4], .28);
});

test('pausa con elapsedMs congelado mantiene boca y faldones, aunque avance performance.now', t => {
  const h = harness(t), state = game();
  state.elapsedMs = 231;
  const before = h.frame(state).filter(op => ['fill', 'stroke'].includes(op.op) && state.actors.some(a => actorPaints([op], a).length));
  state.phase = 'paused';
  h.clock(60000);
  const paused = h.frame(state).filter(op => ['fill', 'stroke'].includes(op.op) && state.actors.some(a => actorPaints([op], a).length));
  assert.deepEqual(paused, before);
  h.clock(120000);
  assert.deepEqual(h.frame(state).filter(op => ['fill', 'stroke'].includes(op.op) && state.actors.some(a => actorPaints([op], a).length)), before);
});

test('movimiento reducido mantiene cuerpos y ojos estables con elapsedMs distinto; cambio de preferencia efectivo', t => {
  const h = harness(t, { reduced: true }), state = game();
  const first = state.actors.map(actor => actorPaints(h.frame(state), actor));
  state.elapsedMs = 583;
  const later = state.actors.map(actor => actorPaints(h.frame(state), actor));
  assert.deepEqual(later, first);
  h.reduced(false);
  const animated = body(h.frame(state), state.actors[0]);
  assert.notDeepEqual(animated.path, body((() => { h.reduced(true); return h.frame(state); })(), state.actors[0]).path);
});

test('cuatro fantasmas conservan colores y comparten cúpula redondeada/faldón dentado sin letras ni adornos', t => {
  const h = harness(t), state = game(), operations = h.frame(state);
  const paths = state.actors.slice(1).map(actor => {
    const drawing = body(operations, actor);
    assert.equal(drawing.fillStyle, COLORS[actor.id]);
    assert.deepEqual(drawing.path[0], ['moveTo', -9, -1]);
    assert.deepEqual(drawing.path[1], ['arc', 0, -1, 9, Math.PI, TAU]);
    assert.deepEqual(drawing.path.slice(2, -1), [['lineTo', 9, 8], ['lineTo', 6, 6], ['lineTo', 3, 8], ['lineTo', 0, 6], ['lineTo', -3, 8], ['lineTo', -6, 6], ['lineTo', -9, 8]]);
    assert.deepEqual(drawing.path.at(-1), ['closePath']);
    const paints = actorPaints(operations, actor);
    assert.equal(paints.length, 6, 'body fill/stroke and two eye/pupil pairs only');
    assert.ok(paints.every(op => !op.op.endsWith('Text')));
    return drawing.path;
  });
  paths.forEach(path => assert.deepEqual(path, paths[0]));
});

for (const [direction, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1.3], ['down', 0, 1.3]]) {
  test(`fantasmas: ojos blancos grandes y pupilas azules ${direction}, incluido retorno`, t => {
    const h = harness(t), state = game(), actor = state.actors[1];
    actor.dir = direction; actor.nextDir = direction === 'left' ? 'right' : 'left';
    for (const ghostState of ['normal', 'returning']) {
      actor.state = ghostState;
      const paints = actorPaints(h.frame(state), actor);
      const eyes = paints.filter(op => op.op === 'fill' && op.fillStyle === '#ffffff');
      const pupils = paints.filter(op => op.op === 'fill' && op.fillStyle === '#224ab2');
      assert.equal(eyes.length, 2); assert.equal(pupils.length, 2);
      for (let i = 0; i < 2; i++) {
        const x = i ? 3.8 : -3.8;
        assert.deepEqual(eyes[i].path, [['ellipse', x, -2, 2.8, 3.5, 0, 0, TAU]]);
        const pupil = pupils[i].path[0];
        assert.equal(pupil[0], 'arc'); close(pupil[1], x + dx); close(pupil[2], -2 + dy); close(pupil[3], 1.35);
      }
      if (ghostState === 'returning') assert.equal(paints.length, 4, 'returning consists exclusively of eyes, without mark or body');
    }
    actor.dir = 'none'; actor.nextDir = direction;
    const pupils = actorPaints(h.frame(state), actor).filter(op => op.op === 'fill' && op.fillStyle === '#224ab2');
    close(pupils[0].path[0][1], -3.8 + dx); close(pupils[0].path[0][2], -2 + dy);
  });
}

test('faldón sutil derivado del tiempo: sólo cambian muescas, no cabeza, posición ni ojos', t => {
  const h = harness(t), state = game(), actor = state.actors[2];
  const first = body(h.frame(state), actor);
  const firstEyes = actorPaints(h.frame(state), actor).filter(op => op.op === 'fill' && ['#ffffff', '#224ab2'].includes(op.fillStyle));
  state.elapsedMs = 160;
  const later = body(h.frame(state), actor);
  assert.notDeepEqual(later.path, first.path);
  assert.deepEqual(later.path.slice(0, 3), first.path.slice(0, 3));
  assert.deepEqual(later.transform, first.transform);
  close(later.path[3][2] - first.path[3][2], Math.sin(1) * .35);
  close(later.path[5][2] - first.path[5][2], -Math.sin(1) * .35);
  assert.deepEqual(actorPaints(h.frame(state), actor).filter(op => op.op === 'fill' && ['#ffffff', '#224ab2'].includes(op.fillStyle)), firstEyes);
});

test('vulnerabilidad: cuerpo azul constante y rostro preocupado distinguible, sin flashes de expiración', t => {
  const h = harness(t, { reduced: true }), state = game();
  for (const actor of state.actors.slice(1)) actor.state = 'frightened';
  const first = h.frame(state);
  for (const actor of state.actors.slice(1)) {
    assert.equal(body(first, actor).fillStyle, '#3054c7');
    const face = actorPaints(first, actor).find(op => op.op === 'stroke' && op.strokeStyle === '#fff8e9');
    assert.deepEqual(face.path, [['moveTo', -4, 4.5], ['lineTo', -2, 3], ['lineTo', 0, 4.5], ['lineTo', 2, 3], ['lineTo', 4, 4.5]]);
  }
  state.elapsedMs = 7000; state.powerRemainingMs = 1;
  state.actors.slice(1).forEach(actor => { actor.stateMs = 1; });
  const last = h.frame(state);
  state.actors.slice(1).forEach(actor => assert.deepEqual(actorPaints(last, actor), actorPaints(first, actor)));
});

test('Renderer no muta estado, actores, eventos ni RNG, incluso con estado profundamente congelado', t => {
  const h = harness(t), state = game();
  state.powerRemainingMs = 200; state.protectionRemainingMs = 200;
  state.fruit.active = true; state.pellets[1] = true;
  state.events = [{ id: 1, type: 'ghost_eaten', actor: 'eco', value: 400 }, { id: 2, type: 'dot' }];
  const original = structuredClone(state);
  freeze(state);
  const random = Math.random;
  Math.random = () => { throw Error('Renderer must not use ambient RNG'); };
  try {
    h.frame(state, { ownCharacter: 'eco', eventScope: 'epoch-a:1' });
    h.clock(1100); h.frame(state, { ownCharacter: 'eco', eventScope: 'epoch-a:1' });
    h.frame(state, { eventScope: 'epoch-b:1' });
  } finally { Math.random = random; }
  assert.deepEqual(state, original);
  assert.equal(state.rngStep, original.rngStep);
});

test('eventos deduplicados por ID y eventScope; IDs consumidos no reaparecen tras expirar', t => {
  const h = harness(t), state = game();
  state.events = [{ id: 7, type: 'dot' }, { id: 7, type: 'dot' }];
  const options = { eventScope: 'epoch-a:1' };
  assert.equal(dotRays(h.frame(state, options)).length, 3);
  assert.equal(dotRays(h.frame(structuredClone(state), options)).length, 3, 'duplicate snapshots do not stack effects');
  h.clock(1500);
  assert.equal(dotRays(h.frame(state, options)).length, 0);
  assert.equal(dotRays(h.frame(state, options)).length, 0);
  assert.equal(dotRays(h.frame(state, { eventScope: 'epoch-a:2' })).length, 3, 'new match resets event IDs');
  assert.equal(dotRays(h.frame(state, { eventScope: 'epoch-b:2' })).length, 3, 'new epoch resets event IDs');
});

test('movimiento reducido consume IDs y borra efectos; no los reproduce al desactivarse', t => {
  const h = harness(t, { reduced: true }), state = game();
  state.events = [{ id: 3, type: 'dot' }];
  assert.equal(dotRays(h.frame(state)).length, 0);
  h.reduced(false);
  assert.equal(dotRays(h.frame(state)).length, 0);
  state.events.push({ id: 4, type: 'dot' });
  assert.equal(dotRays(h.frame(state)).length, 3);
  h.reduced(true); assert.equal(dotRays(h.frame(state)).length, 0);
  h.reduced(false); assert.equal(dotRays(h.frame(state)).length, 0);
});

test('caché de muros por contenido: mismo mapa reutiliza; cambio con mismo ID invalida y limpia partículas', t => {
  const h = harness(t), state = game();
  state.events = [{ id: 1, type: 'dot' }];
  assert.equal(dotRays(h.frame(state)).length, 3); assert.equal(h.layers.length, 1);
  const layer = h.layers[0];
  assert.ok(layer.context.operations.some(op => op.op === 'fillRect'));
  assert.ok(layer.context.operations.some(op => op.op === 'fillText' && op.args[0] === '[c]'), 'external home marker preserved');
  assert.equal(h.frame(structuredClone(state)).find(op => op.op === 'drawImage').image, layer);
  assert.equal(h.layers.length, 1);
  state.map = structuredClone(state.map);
  const row = state.map.rows[0]; state.map.rows[0] = `${row[0] === '#' ? ' ' : '#'}${row.slice(1)}`;
  const changed = h.frame(state);
  assert.equal(h.layers.length, 2); assert.notEqual(changed.find(op => op.op === 'drawImage').image, layer);
  assert.equal(dotRays(changed).length, 0, 'particles from previous geometry disappear without replay');
  state.map = structuredClone(MAPS[1]); h.frame(state); assert.equal(h.layers.length, 3);
  h.reduced(true); h.frame(state); assert.equal(h.layers.length, 4, 'preference change invalidates decorated wall cache');
});

test('render(state) compatible; ownCharacter y una sola opción conservan halo, poder/protección y fruta', t => {
  const h = harness(t), state = game();
  state.powerRemainingMs = 200; state.protectionRemainingMs = 200; state.fruit.active = true;
  const solo = h.frame(state);
  const miga = state.actors[0];
  const paints = actorPaints(solo, miga);
  assert.ok(paints.some(op => op.op === 'stroke' && op.lineWidth === 1.4 && op.path[0][3] === 10.8), 'default Miga ownHalo');
  assert.ok(paints.some(op => op.op === 'stroke' && op.strokeStyle === '#b5e7d0' && op.path[0][3] === 12.5));
  assert.ok(paints.some(op => op.op === 'stroke' && op.strokeStyle === '#fff8e9' && op.path[0][3] === 11.5 && op.dash.join(',') === '2,3'));
  assert.ok(solo.some(op => op.op === 'fill' && op.fillStyle === '#eaa26c' && op.path[0][0] === 'ellipse'), 'fruit body preserved');
  const ownGhost = h.frame(state, { ownCharacter: 'bruma' });
  assert.ok(actorPaints(ownGhost, state.actors[1]).some(op => op.op === 'stroke' && op.lineWidth === 1.4 && op.strokeStyle === COLORS.bruma));
  assert.ok(!actorPaints(ownGhost, miga).some(op => op.op === 'stroke' && op.lineWidth === 1.4));
  assert.doesNotThrow(() => h.frame(state, { eventScope: 'epoch:match' }));
});

test('resolución Canvas y caché respetan ratio limitado a dos sin cambiar geometría lógica', t => {
  const h = harness(t, { ratio: 3 }), state = game();
  const operations = h.frame(state);
  assert.equal(h.canvas.width, 648 * 2); assert.equal(h.canvas.height, 552 * 2);
  assert.equal(h.layers[0].width, 648 * 2); assert.equal(h.layers[0].height, 552 * 2);
  const drawing = actorPaints(operations, state.actors[0], 2).find(op => op.op === 'fill' && op.fillStyle === '#ffd84a' && op.path.some(command => command[0] === 'arc' && command[3] === 9));
  assert.ok(drawing); assert.deepEqual(drawing.transform.slice(0, 4), [2, 0, 0, 2]);
});
