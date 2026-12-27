import { MAPS } from './maps.js';
import { CHARACTER_IDS } from './types.js';
import type { Actor, CharacterId, Direction, GameEvent, GameOptions, GamePhase, GameState, Inputs, MapDefinition, Point, Rules } from './types.js';

const DIRECTIONS: Direction[] = ['up', 'left', 'down', 'right'];
const VECTORS: Record<Direction, Point> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, none: { x: 0, y: 0 } };
const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left', none: 'none' };
const EPSILON = 1e-7;
const CONTACT_RADIUS = 0.48;
const PAUSABLE: GamePhase[] = ['countdown', 'playing', 'respawn', 'level_clear'];

export function isWalkable(map: MapDefinition, x: number, y: number): boolean {
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < map.width && y >= 0 && y < map.height && map.rows[y][x] !== '#';
}

function index(map: MapDefinition, point: Point): number { return point.y * map.width + point.x; }
function centered(actor: Point): boolean { return Math.abs(actor.x - Math.round(actor.x)) < EPSILON && Math.abs(actor.y - Math.round(actor.y)) < EPSILON; }
function neighbor(map: MapDefinition, point: Point, dir: Direction): Point | undefined {
  if (dir === 'none') return undefined;
  const vector = VECTORS[dir];
  let x = point.x + vector.x;
  const y = point.y + vector.y;
  if (y === map.tunnelRow && (x < 0 || x >= map.width)) x = (x + map.width) % map.width;
  return isWalkable(map, x, y) ? { x, y } : undefined;
}
function available(map: MapDefinition, actor: Actor, dir: Direction): boolean {
  return neighbor(map, { x: Math.round(actor.x), y: Math.round(actor.y) }, dir) !== undefined;
}

/** Distancias exactas del grafo, incluido el túnel; también sirve para el regreso a casa. */
export function bfsDistances(map: MapDefinition, target: Point): number[] {
  const distances = Array<number>(map.width * map.height).fill(Infinity);
  const start = { x: Math.round(target.x), y: Math.round(target.y) };
  if (!isWalkable(map, start.x, start.y)) return distances;
  const queue: Point[] = [start];
  distances[index(map, start)] = 0;
  for (let head = 0; head < queue.length; head++) {
    const point = queue[head];
    for (const dir of DIRECTIONS) {
      const next = neighbor(map, point, dir);
      if (next && distances[index(map, next)] === Infinity) {
        distances[index(map, next)] = distances[index(map, point)] + 1;
        queue.push(next);
      }
    }
  }
  return distances;
}

function nearestFloor(map: MapDefinition, target: Point): Point {
  let best = map.home;
  let distance = Infinity;
  for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
    if (!isWalkable(map, x, y)) continue;
    const candidate = Math.abs(x - target.x) + Math.abs(y - target.y);
    if (candidate < distance) { distance = candidate; best = { x, y }; }
  }
  return best;
}
function random(state: GameState): number {
  // Un contador explícito permite reproducir y serializar la secuencia sin reloj externo.
  let word = (state.seed + Math.imul(++state.rngStep, 0x9e3779b9)) | 0;
  word ^= word << 13; word ^= word >>> 17; word ^= word << 5;
  return (word >>> 0) / 4294967296;
}
function aiDirection(state: GameState, actor: Actor): Direction {
  const hero = state.actors[0];
  const origin = { x: Math.round(actor.x), y: Math.round(actor.y) };
  let choices = DIRECTIONS.filter(dir => neighbor(state.map, origin, dir));
  if (actor.state !== 'returning' && choices.length > 1) choices = choices.filter(dir => dir !== OPPOSITE[actor.dir]);
  if (!choices.length) return 'none';
  let target: Point;
  if (actor.state === 'returning') target = state.map.home;
  else if (actor.state === 'frightened') target = nearestFloor(state.map, hero);
  else if (state.elapsedMs % 27000 < 7000) {
    const patrol: Record<string, Point> = { bruma: { x: 25, y: 1 }, eco: { x: 1, y: 1 }, nimbo: { x: 25, y: 21 }, lumbre: { x: 1, y: 21 } };
    target = patrol[actor.id];
  } else {
    const vector = VECTORS[hero.dir];
    if (actor.id === 'bruma') target = hero;
    else if (actor.id === 'eco') target = { x: hero.x + vector.x * 4, y: hero.y + vector.y * 4 };
    else if (actor.id === 'nimbo') {
      const bruma = state.actors[1];
      target = { x: 2 * (hero.x + vector.x * 2) - bruma.x, y: 2 * (hero.y + vector.y * 2) - bruma.y };
    } else {
      const distances = bfsDistances(state.map, nearestFloor(state.map, hero));
      target = distances[index(state.map, origin)] < 6 ? { x: 1, y: 21 } : hero;
    }
    target = nearestFloor(state.map, target);
  }
  const distances = bfsDistances(state.map, target);
  const fleeing = actor.state === 'frightened';
  let best = fleeing ? -Infinity : Infinity;
  let ties: Direction[] = [];
  for (const dir of choices) {
    const point = neighbor(state.map, origin, dir)!;
    const value = distances[index(state.map, point)];
    if ((fleeing && value > best) || (!fleeing && value < best)) { best = value; ties = [dir]; }
    else if (value === best) ties.push(dir);
  }
  return ties[fleeing ? Math.floor(random(state) * ties.length) : 0] ?? choices[0];
}

/** Avanza en casillas. Giro almacenado al centro e inversión inmediata entre centros. */
export function moveActor(state: GameState, actor: Actor, distance: number, automatic = false): void {
  if (!(distance > 0) || !Number.isFinite(distance)) return;
  let left = distance;
  if (!automatic && actor.nextDir !== 'none' && actor.nextDir === OPPOSITE[actor.dir] && !centered(actor)) actor.dir = actor.nextDir;
  // La distancia del motor es pequeña; el bucle también soporta helpers de varias casillas.
  for (let guard = 0; left > EPSILON && guard < 1024; guard++) {
    if (centered(actor)) {
      actor.x = Math.round(actor.x); actor.y = Math.round(actor.y);
      if (automatic && actor.state === 'returning' && actor.x === state.map.home.x && actor.y === state.map.home.y) {
        actor.state = state.powerRemainingMs > 0 ? 'frightened' : 'normal';
        actor.stateMs = 0; actor.dir = 'none'; actor.nextDir = 'none';
        break;
      }
      if (automatic) actor.nextDir = aiDirection(state, actor);
      if (available(state.map, actor, actor.nextDir)) actor.dir = actor.nextDir;
      if (!available(state.map, actor, actor.dir)) { actor.dir = 'none'; break; }
    }
    if (actor.dir === 'none') break;
    const vector = VECTORS[actor.dir];
    const coordinate = vector.x ? actor.x : actor.y;
    const sign = vector.x || vector.y;
    const nextCenter = sign > 0 ? Math.floor(coordinate + EPSILON) + 1 : Math.ceil(coordinate - EPSILON) - 1;
    const amount = Math.min(left, Math.abs(nextCenter - coordinate));
    actor.x += vector.x * amount; actor.y += vector.y * amount;
    left -= amount;
    // El tramo 26→27(=0) y 0→−1(=26) mide una casilla, no el ancho del mapa.
    if (actor.y === state.map.tunnelRow) {
      if (actor.x < 0) actor.x += state.map.width;
      if (actor.x >= state.map.width) actor.x -= state.map.width;
    }
    if (Math.abs(actor.x - Math.round(actor.x)) < EPSILON) actor.x = Math.round(actor.x);
    if (Math.abs(actor.y - Math.round(actor.y)) < EPSILON) actor.y = Math.round(actor.y);
  }
}

function makeRules(state: Pick<GameState, 'difficulty' | 'mode' | 'level'>): Rules {
  if (state.mode === 'online') return { heroSpeed: 5.2, ghostSpeed: 4.5, frightenedSpeed: 3.1, returnSpeed: 8, powerMs: 8000, protectionMs: 2000 };
  const base = state.difficulty === 'easy' ? [5.2, 4.1] : state.difficulty === 'hard' ? [6.3, 5.7] : [5.8, 5.0];
  const increase = Math.min(0.8, (state.level - 1) * 0.08);
  return { heroSpeed: base[0] + increase, ghostSpeed: base[1] + increase, frightenedSpeed: 3.1, returnSpeed: 8, powerMs: 6000, protectionMs: 2000 };
}
function cloneMap(map: MapDefinition): MapDefinition {
  return { ...map, rows: [...map.rows], heroSpawn: { ...map.heroSpawn }, ghostSpawns: map.ghostSpawns.map(point => ({ ...point })), home: { ...map.home }, fruitSpawn: { ...map.fruitSpawn } };
}
function emit(state: GameState, type: GameEvent['type'], value?: number, actor?: CharacterId): void {
  const event: GameEvent = { id: state.nextEventId++, type };
  if (value !== undefined) event.value = value;
  if (actor !== undefined) event.actor = actor;
  state.events.push(event);
}
function addScore(state: GameState, value: number): void {
  state.score += value;
  if (state.mode === 'solo' && !state.extraLifeGranted && state.score >= 10000) {
    state.extraLifeGranted = true;
    state.lives++;
  }
}
function resetActors(state: GameState): void {
  state.actors = CHARACTER_IDS.map((id, i) => {
    const point = i === 0 ? state.map.heroSpawn : state.map.ghostSpawns[i - 1];
    return { id, ...point, dir: 'none', nextDir: 'none', state: 'normal', stateMs: 0 };
  });
  state.protectionRemainingMs = state.rules.protectionMs;
}
function setupLevel(state: GameState): void {
  state.map = cloneMap(MAPS[(state.level - 1) % MAPS.length]);
  state.rules = makeRules(state);
  state.pellets = state.map.rows.flatMap(row => [...row].map(cell => cell === '.' || cell === 'o'));
  state.totalDots = state.pellets.filter(Boolean).length;
  state.eatenDots = 0;
  state.powerRemainingMs = 0; state.powerChain = 0; state.capturedThisPower = [];
  state.fruit = { active: false, ...state.map.fruitSpawn, value: Math.min(1000, state.level * 200), remainingMs: 0, spawnCount: 0 };
  resetActors(state);
  state.phase = 'countdown'; state.phaseMs = 3000;
}
export function createGame(options: GameOptions = {}): GameState {
  const state: GameState = {
    version: 1, mode: options.mode ?? 'solo', difficulty: options.difficulty ?? 'normal', seed: (options.seed ?? 0x1ab3c) >>> 0,
    rngStep: 0, tick: 0, elapsedMs: 0, phase: 'countdown', phaseMs: 3000, level: 1, map: cloneMap(MAPS[0]), actors: [],
    pellets: [], totalDots: 0, eatenDots: 0, score: 0, lives: 3, extraLifeGranted: false,
    powerRemainingMs: 0, powerChain: 0, capturedThisPower: [], protectionRemainingMs: 2000,
    fruit: { active: false, x: 0, y: 0, value: 200, remainingMs: 0, spawnCount: 0 }, rules: makeRules({ difficulty: options.difficulty ?? 'normal', mode: options.mode ?? 'solo', level: 1 }), events: [], nextEventId: 1,
  };
  setupLevel(state);
  return state;
}

/** phaseMs conserva reversiblemente la fase suspendida, sin añadir campos ni memoria externa. */
export function pauseGame(state: GameState): void {
  const tag = PAUSABLE.indexOf(state.phase);
  if (tag < 0) return;
  state.phaseMs = -((tag + 1) * 10000 + state.phaseMs);
  state.phase = 'paused';
}
export function resumeGame(state: GameState): void {
  if (state.phase !== 'paused') return;
  const packed = -state.phaseMs;
  const tag = Math.floor(packed / 10000) - 1;
  state.phase = PAUSABLE[tag] ?? 'playing';
  state.phaseMs = tag >= 0 && tag < PAUSABLE.length ? packed % 10000 : 0;
}

function syncGhosts(state: GameState): void {
  for (const actor of state.actors.slice(1)) {
    if (actor.state === 'returning') {
      if (Math.abs(actor.x - state.map.home.x) > EPSILON || Math.abs(actor.y - state.map.home.y) > EPSILON) continue;
      actor.dir = 'none'; actor.nextDir = 'none'; actor.stateMs = 0;
    }
    actor.state = state.powerRemainingMs > 0 ? 'frightened' : 'normal';
  }
}
function startPower(state: GameState): void {
  state.powerRemainingMs = state.rules.powerMs;
  state.powerChain = 0; state.capturedThisPower = [];
  for (const ghost of state.actors.slice(1)) if (ghost.state !== 'returning') {
    ghost.state = 'frightened'; ghost.stateMs = 0;
    ghost.dir = OPPOSITE[ghost.dir]; ghost.nextDir = ghost.dir;
  }
}
function spawnFruit(state: GameState): void {
  // Si se atraviesan ambos umbrales de una vez, el segundo sustituye al primero.
  while (state.fruit.spawnCount < 2 && state.eatenDots >= Math.ceil(state.totalDots * (state.fruit.spawnCount + 1) / 3)) {
    state.fruit.spawnCount++;
    state.fruit.active = true; state.fruit.remainingMs = 10000;
  }
}
function collect(state: GameState): void {
  const hero = state.actors[0];
  const x = Math.round(hero.x); const y = Math.round(hero.y);
  if (Math.hypot(hero.x - x, hero.y - y) > 0.18 || !isWalkable(state.map, x, y)) return;
  const slot = y * state.map.width + x;
  if (state.pellets[slot]) {
    state.pellets[slot] = false; state.eatenDots++;
    const power = state.map.rows[y][x] === 'o';
    const value = power ? 50 : 10;
    addScore(state, value); emit(state, power ? 'power' : 'dot', value, 'miga');
    if (power) startPower(state);
  }
  spawnFruit(state);
  if (state.fruit.active && x === state.fruit.x && y === state.fruit.y) {
    state.fruit.active = false; state.fruit.remainingMs = 0;
    addScore(state, state.fruit.value); emit(state, 'fruit', state.fruit.value, 'miga');
  }
}
function loseLife(state: GameState): void {
  state.lives--;
  state.powerRemainingMs = 0; state.powerChain = 0; state.capturedThisPower = [];
  state.fruit.active = false; state.fruit.remainingMs = 0;
  resetActors(state);
  emit(state, 'life_lost', state.lives, 'miga');
  if (state.lives <= 0) { state.phase = 'game_over'; state.phaseMs = 0; emit(state, 'game_over'); }
  else { state.phase = 'respawn'; state.phaseMs = 1500; }
}
function wrappedDelta(state: GameState, from: Point, to: Point): Point {
  let x = to.x - from.x;
  if (Math.abs(from.y - state.map.tunnelRow) < EPSILON && Math.abs(to.y - state.map.tunnelRow) < EPSILON) {
    if (x > state.map.width / 2) x -= state.map.width;
    if (x < -state.map.width / 2) x += state.map.width;
  }
  return { x, y: to.y - from.y };
}
function sweptContact(state: GameState, heroBefore: Point, ghostBefore: Point, hero: Point, ghost: Point): boolean {
  const start = wrappedDelta(state, ghostBefore, heroBefore);
  const a = wrappedDelta(state, heroBefore, hero);
  const b = wrappedDelta(state, ghostBefore, ghost);
  const velocity = { x: a.x - b.x, y: a.y - b.y };
  const denominator = velocity.x ** 2 + velocity.y ** 2;
  const t = denominator > EPSILON ? Math.max(0, Math.min(1, -(start.x * velocity.x + start.y * velocity.y) / denominator)) : 0;
  return (start.x + velocity.x * t) ** 2 + (start.y + velocity.y * t) ** 2 <= CONTACT_RADIUS ** 2;
}
function contacts(state: GameState, before: Point[]): void {
  if (state.protectionRemainingMs > 0) return;
  const hero = state.actors[0];
  for (let i = 1; i < state.actors.length; i++) {
    const ghost = state.actors[i];
    if (ghost.state === 'returning' || !sweptContact(state, before[0], before[i], hero, ghost)) continue;
    if (state.powerRemainingMs > 0 && ghost.state === 'frightened') {
      if (state.capturedThisPower.includes(ghost.id) || state.powerChain >= 4) continue;
      const value = 200 * 2 ** state.powerChain++;
      state.capturedThisPower.push(ghost.id); ghost.state = 'returning'; ghost.stateMs = 0;
      // Entre centros termina su tramo actual; en el próximo centro el BFS toma el control.
      // Detenerlo aquí con dir=none dejaría los ojos atrapados en mitad del pasillo.
      if (centered(ghost)) ghost.dir = 'none';
      ghost.nextDir = ghost.dir;
      addScore(state, value); emit(state, 'ghost_eaten', value, ghost.id);
    } else { loseLife(state); return; }
  }
}
function advanceLevel(state: GameState): void {
  if (state.mode === 'online' && state.level >= 3) {
    state.phase = 'won'; state.phaseMs = 0; emit(state, 'won'); return;
  }
  state.level++;
  setupLevel(state);
  emit(state, 'level', state.level);
}
function updateTimers(state: GameState, dt: number): void {
  state.protectionRemainingMs = Math.max(0, state.protectionRemainingMs - dt);
  state.powerRemainingMs = Math.max(0, state.powerRemainingMs - dt);
  if (state.powerRemainingMs === 0) { state.powerChain = 0; state.capturedThisPower = []; }
  if (state.fruit.active) {
    state.fruit.remainingMs = Math.max(0, state.fruit.remainingMs - dt);
    if (state.fruit.remainingMs === 0) state.fruit.active = false;
  }
  for (const actor of state.actors) actor.stateMs += dt;
  syncGhosts(state);
}

/** Paso acotado a 100 ms; no recupera tiempo perdido y no usa DOM ni reloj de pared. */
export function stepGame(state: GameState, inputs: Inputs = {}, dtMs = 1000 / 30, humanGhosts: CharacterId[] = [], handoff: { stopAtCenter?: CharacterId[]; humanAtCenter?: CharacterId[]; onHumanControl?: (id: CharacterId) => void } = {}): void {
  state.events = [];
  if (state.phase === 'paused' || state.phase === 'won' || state.phase === 'game_over') return;
  let remaining = Number.isFinite(dtMs) ? Math.min(100, Math.max(0, dtMs)) : 0;
  if (remaining === 0) return;
  state.tick++;
  for (const actor of state.actors) {
    const input = inputs[actor.id];
    if (input && input !== 'none' && (actor.id === 'miga' || humanGhosts.includes(actor.id)) && actor.state !== 'returning' && (!handoff.humanAtCenter?.includes(actor.id) || centered(actor))) actor.nextDir = input;
  }
  while (remaining > EPSILON) {
    if (state.phase !== 'playing') {
      const consumed = Math.min(remaining, state.phaseMs);
      state.phaseMs = Math.max(0, state.phaseMs - consumed);
      state.elapsedMs += consumed; remaining -= consumed;
      if (state.phaseMs > 0) return;
      if (state.phase === 'level_clear' || (state.phase === 'respawn' && state.eatenDots === state.totalDots)) advanceLevel(state);
      else state.phase = 'playing';
      if ((state.phase as GamePhase) === 'won') return;
      continue;
    }
    const dt = Math.min(8, remaining);
    // La recogida ocurre tanto antes del avance como después y siempre antes del contacto.
    collect(state);
    const before = state.actors.map(actor => ({ x: actor.x, y: actor.y }));
    // Contactos iniciales resueltos antes de que la IA pueda abandonar una casilla compartida.
    contacts(state, before);
    if (state.phase !== 'playing') return;
    updateTimers(state, dt);
    for (const actor of state.actors) {
      const waiting = actor.state !== 'returning' && handoff.stopAtCenter?.includes(actor.id);
      const recovering = actor.state !== 'returning' && handoff.humanAtCenter?.includes(actor.id);
      if (waiting && centered(actor)) { actor.dir = 'none'; actor.nextDir = 'none'; continue; }
      if (recovering && centered(actor)) {
        handoff.humanAtCenter!.splice(handoff.humanAtCenter!.indexOf(actor.id), 1);
        handoff.onHumanControl?.(actor.id);
        if (inputs[actor.id] && inputs[actor.id] !== 'none') actor.nextDir = inputs[actor.id]!;
      }
      const automatic = actor.id !== 'miga' && (actor.state === 'returning' || !humanGhosts.includes(actor.id));
      const speed = actor.id === 'miga' ? state.rules.heroSpeed : actor.state === 'returning' ? state.rules.returnSpeed : actor.state === 'frightened' ? state.rules.frightenedSpeed : state.rules.ghostSpeed;
      let distance = speed * dt / 1000;
      if ((waiting || recovering) && !centered(actor) && actor.dir !== 'none') {
        const coordinate = actor.dir === 'left' || actor.dir === 'right' ? actor.x : actor.y;
        const positive = actor.dir === 'right' || actor.dir === 'down';
        distance = Math.min(distance, Math.abs((positive ? Math.floor(coordinate + EPSILON) + 1 : Math.ceil(coordinate - EPSILON) - 1) - coordinate));
        actor.nextDir = actor.dir;
      }
      moveActor(state, actor, distance, automatic);
    }
    collect(state);
    contacts(state, before);
    syncGhosts(state);
    state.elapsedMs += dt; remaining -= dt;
    if (state.phase !== 'playing') return;
    if (state.eatenDots >= state.totalDots) { state.phase = 'level_clear'; state.phaseMs = 1200; }
  }
}
