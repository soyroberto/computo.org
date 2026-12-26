import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../.build/shared/maps.js';
import { createGame, stepGame, pauseGame, resumeGame, moveActor, isWalkable, bfsDistances } from '../.build/shared/engine.js';

const HUMANS = ['bruma', 'eco', 'nimbo', 'lumbre'];
const at = (actor, x, y, dir = 'none', nextDir = dir) => Object.assign(actor, { x, y, dir, nextDir });
function playing(options = {}) {
  const state = createGame(options);
  state.phase = 'playing'; state.phaseMs = 0; state.protectionRemainingMs = 0;
  for (const ghost of state.actors.slice(1)) at(ghost, 25, 21);
  return state;
}
function tick(state, dt = 8, inputs = {}) { stepGame(state, inputs, dt, HUMANS); }
function advance(state, ms, inputs = {}) {
  while (ms > 0) { const dt = Math.min(100, ms); tick(state, dt, inputs); ms -= dt; }
}
function lastDot(state, x = 2, y = 1) {
  state.pellets.fill(false); state.pellets[y * state.map.width + x] = true;
  state.eatenDots = state.totalDots - 1; at(state.actors[0], x, y);
}
function reachable(map) {
  const start = map.heroSpawn;
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const point = queue[head];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let x = point.x + dx; const y = point.y + dy;
      if (y === map.tunnelRow) x = (x + map.width) % map.width;
      const key = `${x},${y}`;
      if (isWalkable(map, x, y) && !seen.has(key)) { seen.add(key); queue.push({ x, y }); }
    }
  }
  return seen;
}

test('tres mapas originales distintos de 27 × 23, caracteres válidos y cuatro poderes', () => {
  assert.equal(MAPS.length, 3);
  assert.equal(new Set(MAPS.map(map => map.rows.join('\n'))).size, 3);
  assert.equal(new Set(MAPS.map(map => map.name)).size, 3);
  for (const map of MAPS) {
    assert.equal(map.width, 27); assert.equal(map.height, 23); assert.equal(map.rows.length, 23);
    assert.ok(map.rows.every(row => row.length === 27 && /^[#.o ]+$/.test(row)));
    assert.equal([...map.rows.join('')].filter(cell => cell === 'o').length, 4);
    assert.ok([...map.rows.join('')].filter(cell => cell === '.' || cell === 'o').length > 200);
  }
});

test('todas las casillas, puntos y poderes de cada mapa son alcanzables', () => {
  for (const map of MAPS) {
    const connected = reachable(map);
    for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
      if (map.rows[y][x] !== '#') assert.ok(connected.has(`${x},${y}`), `${map.name}: isla ${x},${y}`);
    }
  }
});

test('spawns enteros, transitables, individuales; casa, fruta y túnel coherentes', () => {
  for (const map of MAPS) {
    const spawns = [map.heroSpawn, ...map.ghostSpawns];
    assert.equal(spawns.length, 5); assert.equal(new Set(spawns.map(p => `${p.x},${p.y}`)).size, 5);
    for (const point of [...spawns, map.home, map.fruitSpawn]) {
      assert.ok(Number.isInteger(point.x) && Number.isInteger(point.y)); assert.ok(isWalkable(map, point.x, point.y));
    }
    assert.ok(isWalkable(map, 0, map.tunnelRow)); assert.ok(isWalkable(map, 26, map.tunnelRow));
    for (let y = 0; y < map.height; y++) if (y !== map.tunnelRow) {
      assert.equal(map.rows[y][0], '#'); assert.equal(map.rows[y][26], '#');
    }
  }
});

test('BFS ofrece regreso finito a casa desde cualquier pasillo, incluido el túnel', () => {
  for (const map of MAPS) {
    const distances = bfsDistances(map, map.home);
    assert.equal(distances[map.home.y * map.width + map.home.x], 0);
    for (let i = 0; i < distances.length; i++) if (map.rows[Math.floor(i / map.width)][i % map.width] !== '#') assert.ok(Number.isFinite(distances[i]));
    const tunnel = bfsDistances(map, { x: 0, y: map.tunnelRow });
    assert.equal(tunnel[map.tunnelRow * map.width + 26], 1);
  }
});

test('estado inicial: tres vidas, countdown de tres segundos y objetos exactos', () => {
  const state = createGame();
  assert.equal(state.phase, 'countdown'); assert.equal(state.phaseMs, 3000); assert.equal(state.lives, 3);
  assert.equal(state.pellets.length, 27 * 23);
  assert.equal(state.totalDots, [...state.map.rows.join('')].filter(c => c === '.' || c === 'o').length);
  assert.equal(state.eatenDots, 0); assert.equal(state.score, 0); assert.equal(state.nextEventId, 1);
  assert.equal(state.protectionRemainingMs, 2000); assert.equal(state.actors.length, 5);
});

test('countdown congela protección y movimiento; al finalizar comienza playing', () => {
  const state = createGame(); const positions = structuredClone(state.actors);
  advance(state, 2900); assert.equal(state.phase, 'countdown'); assert.equal(state.phaseMs, 100);
  assert.deepEqual(state.actors, positions); assert.equal(state.protectionRemainingMs, 2000);
  advance(state, 100); assert.equal(state.phase, 'playing'); assert.equal(state.protectionRemainingMs, 2000);
});

test('misma semilla e inputs reproducen toda la simulación IA', () => {
  const a = createGame({ seed: 777 }); const b = createGame({ seed: 777 });
  a.phase = b.phase = 'playing'; a.protectionRemainingMs = b.protectionRemainingMs = 100000;
  a.powerRemainingMs = b.powerRemainingMs = 6000;
  for (let i = 0; i < 90; i++) {
    const inputs = { miga: i < 50 ? 'left' : 'up' };
    stepGame(a, inputs, 100); stepGame(b, inputs, 100);
  }
  assert.deepEqual(a, b); assert.ok(a.rngStep > 0);
});

test('semillas distintas influyen en las decisiones frightened sin reloj externo', () => {
  const a = createGame({ seed: 1 }); const b = createGame({ seed: 98765 });
  for (const state of [a, b]) { state.phase = 'playing'; state.protectionRemainingMs = 100000; state.powerRemainingMs = 6000; }
  for (let i = 0; i < 40; i++) { stepGame(a, {}, 100); stepGame(b, {}, 100); }
  assert.notDeepEqual(a.actors, b.actors);
});

test('movimiento continuo en coordenadas enteras y freno contra muros', () => {
  const state = playing(); const hero = state.actors[0];
  at(hero, 2, 1, 'right'); moveActor(state, hero, 0.25); assert.equal(hero.x, 2.25); assert.equal(hero.y, 1);
  at(hero, 2, 1, 'up'); moveActor(state, hero, 3); assert.equal(hero.x, 2); assert.equal(hero.y, 1); assert.equal(hero.dir, 'none');
  at(hero, 1, 1, 'left'); moveActor(state, hero, 0.7); assert.equal(hero.x, 1);
});

test('giro anticipado espera al centro y toma la conexión solicitada', () => {
  const state = playing(); const hero = state.actors[0];
  at(hero, 6.5, 5, 'right', 'up'); moveActor(state, hero, 0.75);
  assert.equal(hero.x, 7); assert.equal(hero.y, 4.75); assert.equal(hero.dir, 'up');
});

test('un giro bloqueado permanece almacenado mientras continúa por el pasillo', () => {
  const state = playing(); const hero = state.actors[0];
  at(hero, 2, 1, 'right', 'up'); moveActor(state, hero, 0.4);
  assert.equal(hero.x, 2.4); assert.equal(hero.y, 1); assert.equal(hero.nextDir, 'up');
});

test('inversión inmediata entre centros sin saltar ni esperar', () => {
  const state = playing(); const hero = state.actors[0];
  at(hero, 3.6, 1, 'right', 'left'); moveActor(state, hero, 0.2);
  assert.ok(Math.abs(hero.x - 3.4) < 1e-9); assert.equal(hero.dir, 'left');
});

test('túnel continuo en ambos sentidos con longitud de una casilla', () => {
  const state = playing(); const hero = state.actors[0];
  at(hero, 0, 11, 'left'); moveActor(state, hero, 0.4); assert.ok(Math.abs(hero.x - 26.6) < 1e-9);
  moveActor(state, hero, 0.6); assert.equal(hero.x, 26);
  at(hero, 26, 11, 'right'); moveActor(state, hero, 0.4); assert.ok(Math.abs(hero.x - 26.4) < 1e-9);
  moveActor(state, hero, 0.6); assert.equal(hero.x, 0);
});

test('punto otorga diez, incrementa conteo una sola vez y emite evento', () => {
  const state = playing(); at(state.actors[0], 2, 1);
  tick(state); assert.equal(state.score, 10); assert.equal(state.eatenDots, 1); assert.equal(state.events[0].type, 'dot');
  assert.equal(state.pellets[29], false); tick(state); assert.equal(state.score, 10); assert.deepEqual(state.events, []);
});

test('poder se recoge antes del contacto y evita una muerte simultánea', () => {
  const state = playing(); at(state.actors[0], 1, 1); at(state.actors[1], 1, 1);
  tick(state);
  assert.equal(state.lives, 3); assert.equal(state.score, 250); assert.equal(state.powerRemainingMs, 5992);
  assert.deepEqual(state.events.map(e => e.type), ['power', 'ghost_eaten']); assert.equal(state.actors[1].state, 'returning');
});

test('recogida posterior al avance también precede a contacto mortal', () => {
  const state = playing(); at(state.actors[0], 1.22, 1, 'left'); at(state.actors[1], 1, 1);
  state.protectionRemainingMs = 1;
  tick(state, 16);
  assert.equal(state.lives, 3); assert.equal(state.events[0].type, 'power'); assert.equal(state.actors[1].state, 'returning');
});

test('poder dura seis segundos solo y ocho online', () => {
  for (const [mode, duration] of [['solo', 6000], ['online', 8000]]) {
    const state = playing({ mode }); at(state.actors[0], 1, 1); tick(state);
    assert.equal(state.rules.powerMs, duration); assert.equal(state.powerRemainingMs, duration - 8);
    advance(state, duration - 8); assert.equal(state.powerRemainingMs, 0); assert.equal(state.powerChain, 0);
    assert.ok(state.actors.slice(1).every(actor => actor.state === 'normal'));
  }
});

test('cadena 200, 400, 800, 1600 y cuatro capturas máximas por poder', () => {
  const state = playing(); at(state.actors[0], 1, 1); for (const ghost of state.actors.slice(1)) at(ghost, 1, 1);
  tick(state); assert.equal(state.score, 3050); assert.equal(state.powerChain, 4); assert.equal(state.capturedThisPower.length, 4);
  assert.deepEqual(state.events.filter(e => e.type === 'ghost_eaten').map(e => e.value), [200, 400, 800, 1600]);
  for (const ghost of state.actors.slice(1)) { at(ghost, 1, 1); ghost.state = 'frightened'; }
  tick(state); assert.equal(state.score, 3050); assert.equal(state.lives, 3); assert.equal(state.powerChain, 4);
});

test('un nuevo poder reinicia cadena y permite capturar de nuevo', () => {
  const state = playing(); at(state.actors[0], 1, 1); at(state.actors[1], 1, 1); tick(state);
  at(state.actors[0], 25, 1); at(state.actors[1], 25, 1); state.actors[1].state = 'frightened';
  tick(state); assert.equal(state.score, 500); assert.equal(state.powerChain, 1); assert.deepEqual(state.capturedThisPower, ['bruma']);
});

test('protección de dos segundos impide morir y también capturar fantasmas', () => {
  const state = playing(); state.protectionRemainingMs = 2000; at(state.actors[0], 1, 1); at(state.actors[1], 1, 1);
  tick(state); assert.equal(state.score, 50); assert.equal(state.lives, 3); assert.equal(state.powerChain, 0);
  assert.equal(state.actors[1].state, 'frightened');
  state.powerRemainingMs = 0; state.actors[1].state = 'normal'; tick(state); assert.equal(state.lives, 3);
});

test('vida extra única a 10.000 solo en modo solo', () => {
  const state = playing(); state.score = 9990; at(state.actors[0], 2, 1); tick(state);
  assert.equal(state.score, 10000); assert.equal(state.lives, 4); assert.equal(state.extraLifeGranted, true);
  state.score = 19990; at(state.actors[0], 3, 1); tick(state); assert.equal(state.lives, 4);
  const online = playing({ mode: 'online' }); online.score = 9990; at(online.actors[0], 2, 1); tick(online);
  assert.equal(online.score, 10000); assert.equal(online.lives, 3); assert.equal(online.extraLifeGranted, false);
});

test('fantasma comido vuelve automáticamente por BFS incluso si lo controla humano', () => {
  const state = playing(); const ghost = state.actors[1]; state.protectionRemainingMs = 100000;
  at(ghost, 25, 21); ghost.state = 'returning';
  let reached = false;
  for (let i = 0; i < 80; i++) { tick(state, 100, { bruma: 'left' }); if (ghost.state !== 'returning') { reached = true; break; } }
  assert.ok(reached); assert.equal(ghost.state, 'normal');
});

test('una captura entre centros no deja al fantasma inmóvil durante el regreso', () => {
  const state = playing(); state.powerRemainingMs = 6000;
  at(state.actors[0], 2.4, 1); at(state.actors[1], 2.7, 1, 'left'); state.actors[1].state = 'frightened';
  tick(state); const ghost = state.actors[1]; assert.equal(ghost.state, 'returning');
  const start = { x: ghost.x, y: ghost.y }; state.protectionRemainingMs = 100000;
  tick(state, 100); assert.notDeepEqual({ x: ghost.x, y: ghost.y }, start);
  let reached = false;
  for (let i = 0; i < 80; i++) { tick(state, 100); if (ghost.state !== 'returning') { reached = true; break; } }
  assert.ok(reached); assert.equal(state.powerChain, 1);
});

test('returning es inmune al contacto mientras no llega a casa', () => {
  const state = playing(); at(state.actors[0], 2, 1); at(state.actors[1], 2, 1); state.actors[1].state = 'returning';
  tick(state); assert.equal(state.lives, 3); assert.equal(state.score, 10); assert.equal(state.actors[1].state, 'returning');
});

test('al llegar a casa queda frightened mientras dure el poder sin recaptura', () => {
  const state = playing(); state.powerRemainingMs = 1000; state.powerChain = 1; state.capturedThisPower = ['bruma'];
  at(state.actors[0], 13, 11); at(state.actors[1], 13, 11); state.actors[1].state = 'returning';
  tick(state); assert.equal(state.actors[1].state, 'frightened'); assert.equal(state.powerChain, 1); assert.equal(state.lives, 3); assert.equal(state.score, 0);
});

test('contactos de actores cruzándose entre centros no se pierden', () => {
  const state = playing(); at(state.actors[0], 2.1, 1, 'right'); at(state.actors[1], 2.7, 1, 'left');
  state.rules.heroSpeed = 12; state.rules.ghostSpeed = 12;
  tick(state, 100); assert.equal(state.lives, 2); assert.equal(state.phase, 'respawn');
});

test('contactos a través de la costura del túnel también se detectan', () => {
  const state = playing(); at(state.actors[0], 0.1, 11, 'left'); at(state.actors[1], 26.8, 11, 'right');
  tick(state); assert.equal(state.lives, 2);
});

test('fantasma humano acepta input, mientras el resto conserva IA cuando corresponde', () => {
  const state = playing(); state.protectionRemainingMs = 100000; at(state.actors[1], 2, 1);
  stepGame(state, { bruma: 'right' }, 100, ['bruma']);
  assert.ok(state.actors[1].x > 2); assert.equal(state.actors[1].dir, 'right');
  assert.ok(state.actors.slice(2).some(ghost => ghost.x !== 25 || ghost.y !== 21));
});

test('fruta aparece al tercio y a los dos tercios, dura diez segundos', () => {
  const state = playing(); state.eatenDots = Math.ceil(state.totalDots / 3); tick(state);
  assert.equal(state.fruit.active, true); assert.equal(state.fruit.spawnCount, 1); assert.equal(state.fruit.remainingMs, 9992);
  advance(state, 9992); assert.equal(state.fruit.active, false);
  state.eatenDots = Math.ceil(2 * state.totalDots / 3); tick(state);
  assert.equal(state.fruit.active, true); assert.equal(state.fruit.spawnCount, 2); assert.equal(state.fruit.remainingMs, 9992);
});

test('fruta caducada no se recoge ni otorga puntos', () => {
  const state = playing(); state.fruit.active = true; state.fruit.spawnCount = 1; state.fruit.remainingMs = 4;
  at(state.actors[0], 13.23, 17, 'left'); tick(state, 16);
  assert.equal(state.fruit.active, false); assert.equal(state.fruit.remainingMs, 0); assert.equal(state.score, 0);
  assert.ok(!state.events.some(event => event.type === 'fruit'));
});

test('recoger fruta otorga su valor una única vez', () => {
  const state = playing(); state.fruit.active = true; state.fruit.remainingMs = 10000; state.fruit.spawnCount = 1;
  at(state.actors[0], state.fruit.x, state.fruit.y); tick(state);
  assert.equal(state.score, state.fruit.value); assert.equal(state.fruit.active, false); assert.equal(state.events[0].type, 'fruit');
  tick(state); assert.equal(state.score, state.fruit.value);
});

test('pausa congela absolutamente todos los timers, RNG, actores y contadores', () => {
  const state = playing(); state.powerRemainingMs = 3500; state.fruit.active = true; state.fruit.remainingMs = 3000;
  state.protectionRemainingMs = 400; pauseGame(state);
  const before = structuredClone(state);
  stepGame(state, { miga: 'left' }, 10000); assert.deepEqual(state, before);
  resumeGame(state); assert.equal(state.phase, 'playing'); assert.equal(state.phaseMs, 0);
  tick(state); assert.equal(state.powerRemainingMs, 3492); assert.equal(state.protectionRemainingMs, 392);
});

test('pausa y reanudación son idempotentes y sobreviven serialización en countdown/respawn', () => {
  for (const phase of ['countdown', 'respawn', 'level_clear']) {
    let state = createGame(); state.phase = phase; state.phaseMs = 1234;
    pauseGame(state); const packed = state.phaseMs; pauseGame(state); assert.equal(state.phaseMs, packed);
    state = JSON.parse(JSON.stringify(state)); tick(state, 100); resumeGame(state); resumeGame(state);
    assert.equal(state.phase, phase); assert.equal(state.phaseMs, 1234);
  }
});

test('perder vida conserva puntos y objetos recogidos, cancela fruta y reposiciona a todos', () => {
  const state = playing(); state.score = 1234; state.fruit.active = true; state.fruit.remainingMs = 9000; state.fruit.spawnCount = 1;
  at(state.actors[0], 2, 1); at(state.actors[1], 2, 1); tick(state);
  assert.equal(state.score, 1244); assert.equal(state.eatenDots, 1); assert.equal(state.pellets[29], false);
  assert.equal(state.lives, 2); assert.equal(state.phase, 'respawn'); assert.equal(state.phaseMs, 1500);
  assert.equal(state.fruit.active, false); assert.equal(state.fruit.spawnCount, 1); assert.equal(state.powerRemainingMs, 0);
  const spawns = [state.map.heroSpawn, ...state.map.ghostSpawns];
  state.actors.forEach((actor, i) => { assert.equal(actor.x, spawns[i].x); assert.equal(actor.y, spawns[i].y); assert.equal(actor.state, 'normal'); });
  advance(state, 1500); assert.equal(state.phase, 'playing'); assert.equal(state.protectionRemainingMs, 2000); assert.equal(state.score, 1244);
});

test('último punto y contacto mortal con vida cero: ganan los fantasmas, no avanza nivel', () => {
  const state = playing(); state.lives = 1; lastDot(state); at(state.actors[1], 2, 1); tick(state);
  assert.equal(state.eatenDots, state.totalDots); assert.equal(state.lives, 0); assert.equal(state.phase, 'game_over'); assert.equal(state.level, 1);
  assert.deepEqual(state.events.map(event => event.type), ['dot', 'life_lost', 'game_over']);
  const before = structuredClone(state); tick(state, 100); before.events = []; assert.deepEqual(state, before);
});

test('último punto y muerte con vidas restantes: siguiente nivel solo después del respawn', () => {
  const state = playing(); lastDot(state); at(state.actors[1], 2, 1); tick(state);
  assert.equal(state.phase, 'respawn'); assert.equal(state.level, 1); advance(state, 1400); assert.equal(state.level, 1);
  advance(state, 100); assert.equal(state.level, 2); assert.equal(state.phase, 'countdown'); assert.equal(state.score, 10); assert.equal(state.lives, 2);
});

test('online gana tras completar tres mapas y conserva puntuación y vidas entre niveles', () => {
  const state = playing({ mode: 'online' });
  for (let level = 1; level <= 3; level++) {
    assert.equal(state.level, level); assert.equal(state.map.id, MAPS[level - 1].id);
    state.phase = 'playing'; state.phaseMs = 0; state.protectionRemainingMs = 0;
    for (const ghost of state.actors.slice(1)) at(ghost, 25, 21);
    lastDot(state); tick(state); assert.equal(state.phase, 'level_clear'); advance(state, 1200);
    assert.equal(state.score, level * 10); assert.equal(state.lives, 3);
  }
  assert.equal(state.phase, 'won'); assert.equal(state.level, 3); assert.ok(state.events.some(event => event.type === 'won'));
});

test('solo recorre infinitos niveles ciclando los tres mapas, sin perder puntuación', () => {
  const state = playing(); state.lives = 4; state.extraLifeGranted = true;
  for (let level = 1; level <= 7; level++) {
    assert.equal(state.map.id, MAPS[(level - 1) % 3].id);
    state.phase = 'playing'; state.phaseMs = 0; state.protectionRemainingMs = 0;
    for (const ghost of state.actors.slice(1)) at(ghost, 25, 21);
    lastDot(state); tick(state); advance(state, 1200);
    assert.equal(state.level, level + 1); assert.equal(state.score, level * 10); assert.equal(state.lives, 4); assert.equal(state.extraLifeGranted, true);
  }
  assert.equal(state.phase, 'countdown'); assert.equal(state.level, 8);
});

test('dt se acota a cien ms, valores negativos/no finitos no avanzan', () => {
  const state = playing(); at(state.actors[0], 2, 1, 'right'); state.protectionRemainingMs = 1000;
  tick(state, 50000); assert.equal(state.elapsedMs, 100); assert.equal(state.protectionRemainingMs, 900);
  assert.ok(Math.abs(state.actors[0].x - 2.58) < 1e-9);
  const before = structuredClone(state); before.events = [];
  for (const dt of [-10, 0, NaN, Infinity]) { tick(state, dt); assert.deepEqual(state, before); }
});

test('events se reinicia en cada step y nextEventId crece sin reutilizar IDs', () => {
  const state = playing(); at(state.actors[0], 2, 1); tick(state); const first = state.events[0].id;
  tick(state); assert.deepEqual(state.events, []);
  at(state.actors[0], 3, 1); tick(state); assert.equal(state.events[0].id, first + 1);
  pauseGame(state); tick(state); assert.deepEqual(state.events, []); assert.equal(state.nextEventId, first + 2);
});

test('cada partida tiene mapas y arrays independientes; modificar una no afecta otra', () => {
  const a = createGame(); const b = createGame();
  a.pellets[1] = true; a.map.rows[0] = ' '.repeat(27); a.map.home.x = 1;
  assert.equal(b.pellets[1], false); assert.equal(b.map.rows[0], '#'.repeat(27)); assert.equal(MAPS[0].home.x, 13);
});
