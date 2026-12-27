import { moveActor } from '../shared/engine.js';
import type { Actor, CharacterId, Direction, GameState } from '../shared/types.js';
import type { OnlineSnapshot } from '../shared/protocol.js';

export const MAX_PROJECTION_MS = 150;
export const CORRECTION_DEADZONE = .04;
interface PendingInput { seq: number; direction: Direction; at: number; }

function speed(state: GameState, actor: Actor): number {
  return actor.id === 'miga' ? state.rules.heroSpeed : actor.state === 'returning' ? state.rules.returnSpeed : actor.state === 'frightened' ? state.rules.frightenedSpeed : state.rules.ghostSpeed;
}
function delta(state: GameState, from: Actor, to: Actor): { x: number; y: number } {
  let x = to.x - from.x;
  if (Math.abs(from.y - state.map.tunnelRow) < 1e-6 && Math.abs(to.y - state.map.tunnelRow) < 1e-6) {
    if (x > state.map.width / 2) x -= state.map.width;
    if (x < -state.map.width / 2) x += state.map.width;
  }
  return { x, y: to.y - from.y };
}
/** A fractional point must lie on a traversable edge, not just near a floor tile. */
function onCorridor(state: GameState, actor: Actor): boolean {
  const { map } = state;
  const floor = (x: number, y: number): boolean => {
    if (y === map.tunnelRow) x = (x + map.width) % map.width;
    return y >= 0 && y < map.height && x >= 0 && x < map.width && map.rows[y][x] !== '#';
  };
  const integerX = Math.abs(actor.x - Math.round(actor.x)) < 1e-6;
  const integerY = Math.abs(actor.y - Math.round(actor.y)) < 1e-6;
  if (!integerX && !integerY) return false;
  return floor(Math.floor(actor.x + 1e-7), Math.floor(actor.y + 1e-7)) && floor(Math.ceil(actor.x - 1e-7), Math.ceil(actor.y - 1e-7));
}

/** Presentation only: no stepGame, collection, contacts, score or result simulation. */
export class MovementPrediction {
  private snapshot: OnlineSnapshot | null = null;
  private receivedAt = 0;
  private own: CharacterId | undefined;
  private playerId = '';
  private pending: PendingInput[] = [];
  private lastView: GameState | null = null;
  private correction = { x: 0, y: 0, at: 0, deadzone: false };

  reset(): void {
    this.snapshot = null;
    this.pending = [];
    this.lastView = null;
    this.correction = { x: 0, y: 0, at: 0, deadzone: false };
  }

  accept(snapshot: OnlineSnapshot, own: CharacterId | undefined, playerId: string, receivedAt: number): void {
    const previous = this.snapshot;
    const oldView = this.lastView;
    this.snapshot = snapshot;
    this.receivedAt = receivedAt;
    this.own = own;
    this.playerId = playerId;
    const boundary = previous && (previous.epoch !== snapshot.epoch || previous.matchId !== snapshot.matchId || previous.game?.map.id !== snapshot.game?.map.id || previous.game?.level !== snapshot.game?.level || previous.game?.phase !== snapshot.game?.phase);
    const captured = snapshot.events.some(event => event.type === 'life_lost' || (event.type === 'ghost_eaten' && event.actor === own));
    this.pending = boundary || captured ? [] : this.pending.filter(input => input.seq > (snapshot.ack[playerId] ?? 0));
    this.correction = { x: 0, y: 0, at: receivedAt, deadzone: false };
    const game = snapshot.game;
    if (!game || !previous?.game || !oldView || !own || previous.epoch !== snapshot.epoch || previous.matchId !== snapshot.matchId || previous.game.map.id !== game.map.id || previous.game.level !== game.level || previous.game.phase !== game.phase || game.phase !== 'playing') return;
    const before = oldView.actors.find(actor => actor.id === own);
    const after = this.project(receivedAt)?.actors.find(actor => actor.id === own);
    if (!before || !after || before.state !== after.state || snapshot.events.some(event => event.type === 'life_lost' || event.type === 'level' || (event.type === 'ghost_eaten' && event.actor === own))) return;
    const difference = delta(game, after, before);
    const distance = Math.hypot(difference.x, difference.y);
    // Never interpolate across corners, teleports, phases or more than one tile.
    if (distance > 1 || (Math.abs(difference.x) > 1e-6 && Math.abs(difference.y) > 1e-6)) return;
    this.correction = { ...difference, at: receivedAt, deadzone: distance <= CORRECTION_DEADZONE };
  }

  input(seq: number, direction: Direction, at: number): void {
    if (!Number.isSafeInteger(seq) || seq <= 0 || direction === 'none') return;
    this.pending.push({ seq, direction, at });
    if (this.pending.length > 128) this.pending.splice(0, this.pending.length - 128);
  }

  project(now: number): GameState | null {
    const snapshot = this.snapshot;
    if (!snapshot?.game) return null;
    const source = snapshot.game;
    const view: GameState = { ...source, actors: source.actors.map(actor => ({ ...actor })) };
    if (source.phase !== 'playing' || snapshot.room.phase !== 'playing') { this.lastView = view; return view; }
    const elapsed = Math.min(MAX_PROJECTION_MS, Math.max(0, now - this.receivedAt));
    for (const actor of view.actors) {
      const controlled = actor.id === this.own && actor.state !== 'returning';
      const pending = controlled ? this.pending.filter(input => input.seq > (snapshot.ack[this.playerId] ?? 0)) : [];
      // Other humans and AI continue only their known edge/direction, without inventing turns.
      if (!controlled && actor.state !== 'returning') actor.nextDir = actor.dir;
      let cursor = 0;
      const advance = (until: number): void => {
        while (cursor < until - 1e-7) {
          const dt = Math.min(8, until - cursor);
          moveActor(view, actor, speed(source, actor) * dt / 1000, actor.state === 'returning');
          cursor += dt;
        }
      };
      for (const input of pending) {
        const moment = Math.max(0, input.at - this.receivedAt);
        if (moment > elapsed) break;
        advance(moment);
        actor.nextDir = input.direction;
      }
      advance(elapsed);
      if (controlled && (this.correction.x || this.correction.y)) {
        const age = Math.max(0, now - this.correction.at);
        const factor = this.correction.deadzone && age < 40 ? 1 : Math.exp(-age / 45);
        const adjusted = { ...actor, x: actor.x + this.correction.x * factor, y: actor.y + this.correction.y * factor };
        if (adjusted.y === source.map.tunnelRow) adjusted.x = (adjusted.x + source.map.width) % source.map.width;
        if (onCorridor(view, adjusted)) { actor.x = adjusted.x; actor.y = adjusted.y; }
      }
    }
    this.lastView = view;
    return view;
  }
}
