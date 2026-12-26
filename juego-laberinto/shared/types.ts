export type Direction = 'up' | 'down' | 'left' | 'right' | 'none';
export type CharacterId = 'miga' | 'bruma' | 'eco' | 'nimbo' | 'lumbre';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type GameMode = 'solo' | 'online';
export type GamePhase = 'countdown' | 'playing' | 'paused' | 'respawn' | 'level_clear' | 'game_over' | 'won';
export interface Point { x: number; y: number; }
export interface MapDefinition {
  id: string;
  name: string;
  width: number;
  height: number;
  rows: string[];
  heroSpawn: Point;
  ghostSpawns: Point[];
  home: Point;
  fruitSpawn: Point;
  tunnelRow: number;
}
export interface Actor extends Point {
  id: CharacterId;
  dir: Direction;
  nextDir: Direction;
  state: 'normal' | 'frightened' | 'returning';
  stateMs: number;
}
export interface GameEvent {
  id: number;
  type: 'dot' | 'power' | 'ghost_eaten' | 'life_lost' | 'level' | 'fruit' | 'game_over' | 'won';
  actor?: CharacterId;
  value?: number;
}
export interface Rules {
  heroSpeed: number;
  ghostSpeed: number;
  frightenedSpeed: number;
  returnSpeed: number;
  powerMs: number;
  protectionMs: number;
}
export interface GameState {
  version: 1;
  mode: GameMode;
  difficulty: Difficulty;
  seed: number;
  rngStep: number;
  tick: number;
  elapsedMs: number;
  phase: GamePhase;
  phaseMs: number;
  level: number;
  map: MapDefinition;
  actors: Actor[];
  pellets: boolean[];
  totalDots: number;
  eatenDots: number;
  score: number;
  lives: number;
  extraLifeGranted: boolean;
  powerRemainingMs: number;
  powerChain: number;
  capturedThisPower: CharacterId[];
  protectionRemainingMs: number;
  fruit: { active: boolean; x: number; y: number; value: number; remainingMs: number; spawnCount: number; };
  rules: Rules;
  events: GameEvent[];
  nextEventId: number;
}
export interface GameOptions { mode?: GameMode; difficulty?: Difficulty; seed?: number; }
export const CHARACTER_IDS: CharacterId[] = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
export const CHARACTER_NAMES: Record<CharacterId, string> = { miga: 'Miga', bruma: 'Bruma', eco: 'Eco', nimbo: 'Nimbo', lumbre: 'Lumbre' };
export type Inputs = Partial<Record<CharacterId, Direction>>;
