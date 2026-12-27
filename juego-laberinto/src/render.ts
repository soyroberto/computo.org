import type { Actor, CharacterId, GameEvent, GameState, MapDefinition } from '../shared/types.js';

const CELL = 24;
const WIDTH = 648;
const HEIGHT = 552;
const INK = '#0d202b';
const CREAM = '#fff8e9';
const COLORS: Record<CharacterId, string> = {
  miga: '#df925b', bruma: '#72ccbe', eco: '#b4a4df', nimbo: '#e89c8d', lumbre: '#a4cf74',
};
const MARKS: Record<CharacterId, string> = { miga: 'M', bruma: 'B', eco: 'E', nimbo: 'N', lumbre: 'L' };

type Effect = {
  id: number;
  kind: 'dot' | 'power' | 'ghost_eaten' | 'fruit';
  x: number;
  y: number;
  born: number;
  duration: number;
  color: string;
  label?: string;
};

/** Presentation only: never changes positions, rules, events or the game's RNG. */
export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private ratio = Math.min(window.devicePixelRatio || 1, 2);
  private wallLayer: HTMLCanvasElement | null = null;
  private wallMapKey = '';
  private eventScope: string | undefined;
  private seenEvents = new Set<number>();
  private effects: Effect[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D no está disponible en este navegador.');
    this.ctx = context;
    canvas.width = WIDTH * this.ratio;
    canvas.height = HEIGHT * this.ratio;
    context.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
      this.reduced = event.matches;
      this.effects = [];
      this.wallLayer = null;
    });
  }

  render(state: GameState, options?: { ownCharacter?: CharacterId; eventScope?: string }): void {
    // Online supplies epoch:match; a one-argument solo call remains compatible.
    const scope = options?.eventScope ?? `${state.mode}:${state.seed}`;
    if (scope !== this.eventScope) {
      this.eventScope = scope;
      this.seenEvents.clear();
      this.effects = [];
    }
    const now = performance.now();
    const c = this.ctx;
    const background = c.createLinearGradient(0, 0, WIDTH, HEIGHT);
    background.addColorStop(0, '#102833');
    background.addColorStop(1, '#0a1b26');
    c.fillStyle = background;
    c.fillRect(0, 0, WIDTH, HEIGHT);
    this.walls(state.map);
    this.collectEvents(state, now);
    for (let y = 0; y < state.map.height; y++) {
      for (let x = 0; x < state.map.width; x++) {
        if (!state.pellets[y * state.map.width + x]) continue;
        const power = state.map.rows[y]?.[x] === 'o';
        const px = (x + .5) * CELL, py = (y + .5) * CELL;
        c.save();
        c.fillStyle = power ? '#d2efe3' : '#e9d9af';
        if (power && !this.reduced) { c.shadowColor = '#8ad9b8'; c.shadowBlur = 6; }
        c.beginPath();
        c.arc(px, py, power ? 4.5 : 1.9, 0, Math.PI * 2);
        c.fill();
        if (power) {
          c.shadowBlur = 0;
          c.strokeStyle = '#8ebba8';
          c.lineWidth = 1;
          c.beginPath(); c.arc(px, py, 7, 0, Math.PI * 2); c.stroke();
          c.fillStyle = INK;
          c.fillRect(px - 1, py - 2.5, 2, 5);
          c.fillRect(px - 2.5, py - 1, 5, 2);
        }
        c.restore();
      }
    }
    if (state.fruit.active) this.fruit(state.fruit.x, state.fruit.y);
    const ownCharacter = options?.ownCharacter ?? 'miga';
    // The local marker sits behind the silhouette, never over its eyes.
    const ownActor = state.actors.find((actor) => actor.id === ownCharacter);
    if (ownActor) this.ownHalo(ownActor);
    for (const actor of state.actors) this.actor(actor, state);
    if (!this.reduced) this.drawEffects(now);
  }

  private walls(map: MapDefinition): void {
    const mapKey = `${map.id}:${map.width}:${map.height}:${map.home.x},${map.home.y}:${map.rows.join('|')}`;
    if (this.wallMapKey !== mapKey) {
      this.wallMapKey = mapKey;
      this.wallLayer = null;
      // A new level must not leave pickup particles on the previous corridors.
      this.effects = [];
    }
    if (!this.wallLayer) {
      const layer = document.createElement('canvas');
      layer.width = WIDTH * this.ratio;
      layer.height = HEIGHT * this.ratio;
      const c = layer.getContext('2d');
      if (!c) return;
      c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
      const wall = (x: number, y: number) => map.rows[y]?.[x] === '#';
      const fill = c.createLinearGradient(0, 0, 0, HEIGHT);
      fill.addColorStop(0, '#204553');
      fill.addColorStop(1, '#162f3f');
      c.fillStyle = fill;
      c.beginPath();
      for (let y = 0; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
          if (!wall(x, y)) continue;
          const px = x * CELL, py = y * CELL;
          c.fillRect(px, py, CELL, CELL);
          if (!wall(x, y - 1)) { c.moveTo(px + 1, py + 2); c.lineTo(px + CELL - 1, py + 2); }
          if (!wall(x, y + 1)) { c.moveTo(px + 1, py + CELL - 2); c.lineTo(px + CELL - 1, py + CELL - 2); }
          if (!wall(x - 1, y)) { c.moveTo(px + 2, py + 1); c.lineTo(px + 2, py + CELL - 1); }
          if (!wall(x + 1, y)) { c.moveTo(px + CELL - 2, py + 1); c.lineTo(px + CELL - 2, py + CELL - 1); }
        }
      }
      c.strokeStyle = '#6a98a5';
      c.lineWidth = 1.2;
      c.lineCap = 'round';
      if (!this.reduced) { c.shadowColor = '#70bcae50'; c.shadowBlur = 4; }
      c.stroke();
      c.shadowBlur = 0;
      const homeX = (map.home.x + .5) * CELL, homeY = (map.home.y + .5) * CELL;
      c.strokeStyle = '#456273';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(homeX, homeY - 7); c.lineTo(homeX + 7, homeY);
      c.lineTo(homeX, homeY + 7); c.lineTo(homeX - 7, homeY); c.closePath(); c.stroke();
      c.font = '7px "Courier New", monospace'; c.textAlign = 'center';
      c.fillStyle = '#668391'; c.fillText('[c]', homeX, homeY + 2.5);
      this.wallLayer = layer;
    }
    this.ctx.drawImage(this.wallLayer, 0, 0, WIDTH, HEIGHT);
  }

  private ownHalo(actor: Actor): void {
    const c = this.ctx;
    c.save();
    c.translate((actor.x + .5) * CELL, (actor.y + .5) * CELL);
    if (!this.reduced) {
      const glow = c.createRadialGradient(0, 0, 7, 0, 0, 13);
      glow.addColorStop(0, `${COLORS[actor.id]}00`);
      glow.addColorStop(.6, `${COLORS[actor.id]}28`);
      glow.addColorStop(1, `${COLORS[actor.id]}00`);
      c.fillStyle = glow; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = COLORS[actor.id]; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 0, 10.8, Math.PI * .12, Math.PI * .88); c.stroke();
    c.beginPath(); c.arc(0, 0, 10.8, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
    c.fillStyle = CREAM;
    c.beginPath(); c.moveTo(-2, 13); c.lineTo(0, 11); c.lineTo(2, 13); c.closePath(); c.fill();
    c.restore();
  }

  private actor(actor: Actor, state: GameState): void {
    const c = this.ctx;
    c.save();
    c.translate((actor.x + .5) * CELL, (actor.y + .5) * CELL);
    if (actor.state === 'returning') {
      this.eyes(actor, CREAM);
      this.mark(actor.id, 6, true);
      c.restore();
      return;
    }
    const bob = this.reduced ? 0 : Math.sin(state.elapsedMs / 260) * .35;
    // Power and protection are constant outlines: no blinking, even at expiry.
    if (actor.id === 'miga' && state.powerRemainingMs > 0) {
      c.strokeStyle = '#b5e7d0'; c.lineWidth = 1.3;
      c.beginPath(); c.arc(0, 0, 12.5, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#b5e7d080'; c.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI / 2 + Math.PI / 4;
        c.beginPath(); c.moveTo(Math.cos(angle) * 13, Math.sin(angle) * 13);
        c.lineTo(Math.cos(angle) * 15, Math.sin(angle) * 15); c.stroke();
      }
    }
    if (actor.id === 'miga' && state.protectionRemainingMs > 0) {
      c.strokeStyle = CREAM; c.lineWidth = 1; c.setLineDash([2, 3]);
      c.beginPath(); c.arc(0, 0, 11.5, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }
    c.translate(0, bob);
    const frightened = actor.state === 'frightened';
    c.fillStyle = frightened ? '#f0e8cb' : COLORS[actor.id];
    c.strokeStyle = frightened ? COLORS[actor.id] : '#081c25';
    c.lineWidth = frightened ? 1.8 : 1.1;
    this.silhouette(actor.id);
    c.fill(); c.stroke();
    if (actor.id === 'miga') {
      c.strokeStyle = '#f8c394'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-5, -7); c.lineTo(4, -7); c.quadraticCurveTo(7, -7, 7, -4); c.stroke();
      c.strokeStyle = '#b57545'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-5, 7); c.lineTo(-6, 10); c.moveTo(5, 7); c.lineTo(6, 10); c.stroke();
      this.eyes(actor, '#243c49');
    } else {
      // Eco's aerials and Lumbre's leaf vein remain identifiable when vulnerable.
      c.strokeStyle = frightened ? COLORS[actor.id] : '#192e3870'; c.lineWidth = 1;
      if (actor.id === 'eco') {
        for (const x of [-5, 5]) {
          c.beginPath(); c.moveTo(x, -7); c.lineTo(x, -10); c.stroke();
          c.fillStyle = COLORS.eco; c.beginPath(); c.arc(x, -10, 1.5, 0, Math.PI * 2); c.fill();
        }
      } else if (actor.id === 'lumbre') {
        c.beginPath(); c.moveTo(5, -9); c.lineTo(1, -5); c.moveTo(7, 3); c.lineTo(4, 5); c.stroke();
      }
      this.eyes(actor, frightened ? '#44576a' : CREAM);
      if (frightened) {
        c.strokeStyle = '#44576a'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(-3, 2); c.lineTo(-1.5, 1); c.lineTo(0, 2); c.lineTo(1.5, 1); c.lineTo(3, 2); c.stroke();
      }
    }
    this.mark(actor.id, 6, frightened);
    c.restore();
  }

  private silhouette(id: CharacterId): void {
    const c = this.ctx;
    c.beginPath();
    switch (id) {
      case 'miga':
        // A little copper loaf: flat base, raised crust, never a circular mouth.
        c.moveTo(-8, 6); c.lineTo(-8, -4); c.quadraticCurveTo(-9, -9, -4, -9);
        c.lineTo(4, -9); c.quadraticCurveTo(9, -9, 8, -4); c.lineTo(8, 6);
        c.quadraticCurveTo(8, 8, 5, 8); c.lineTo(-5, 8); c.quadraticCurveTo(-8, 8, -8, 6);
        break;
      case 'bruma':
        // Asymmetric curl of mist with a swept tail, no scalloped ghost hem.
        c.moveTo(3, -10); c.bezierCurveTo(-2, -11, -10, -6, -9, 1);
        c.bezierCurveTo(-10, 8, -3, 10, 2, 8); c.quadraticCurveTo(6, 10, 9, 6);
        c.quadraticCurveTo(5, 6, 7, 2); c.bezierCurveTo(11, -4, 7, -8, 3, -10);
        break;
      case 'eco':
        // A compact sound capsule: bevelled shoulders and two aerials.
        c.moveTo(-5, -8); c.lineTo(5, -8); c.lineTo(9, -4); c.lineTo(9, 4);
        c.lineTo(5, 9); c.lineTo(-5, 9); c.lineTo(-9, 4); c.lineTo(-9, -4);
        break;
      case 'nimbo':
        // Coral kite with two pointed ears and a tapered shield base.
        c.moveTo(-9, -9); c.lineTo(-3, -6); c.quadraticCurveTo(0, -9, 3, -6);
        c.lineTo(9, -9); c.lineTo(8, 3); c.quadraticCurveTo(7, 7, 0, 10);
        c.quadraticCurveTo(-7, 7, -8, 3); c.lineTo(-9, -9);
        break;
      case 'lumbre':
        // A leaf-flame: one tall tip and a short side shoot.
        c.moveTo(5, -11); c.quadraticCurveTo(4, -7, 7, -3);
        c.quadraticCurveTo(10, 0, 7, 3); c.lineTo(10, 6); c.lineTo(6, 7);
        c.quadraticCurveTo(3, 10, -3, 8); c.quadraticCurveTo(-10, 6, -8, -1);
        c.quadraticCurveTo(-8, -5, -3, -7); c.quadraticCurveTo(-4, -3, -1, -3);
        c.quadraticCurveTo(0, -8, 5, -11);
        break;
    }
    c.closePath();
  }

  private mark(id: CharacterId, y: number, outlined: boolean): void {
    const c = this.ctx;
    c.fillStyle = outlined ? COLORS[id] : '#192e38d9';
    c.beginPath(); c.roundRect(-3.5, y - 3, 7, 5.5, 1.2); c.fill();
    c.fillStyle = outlined ? '#192e38' : CREAM;
    c.font = 'bold 5px "Courier New", monospace';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(MARKS[id], 0, y);
  }

  private eyes(actor: Actor, color: string): void {
    const c = this.ctx;
    const dx = actor.dir === 'left' ? -1 : actor.dir === 'right' ? 1 : 0;
    const dy = actor.dir === 'up' ? -.8 : actor.dir === 'down' ? .8 : 0;
    const dark = color === '#243c49' || color === '#44576a';
    for (const x of [-3.5, 3.5]) {
      c.fillStyle = color;
      c.beginPath(); c.ellipse(x, -2, 2.2, 2.7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = dark ? CREAM : '#243c49';
      c.beginPath(); c.arc(x + dx, -2 + dy, 1, 0, Math.PI * 2); c.fill();
    }
  }

  private fruit(x: number, y: number): void {
    const c = this.ctx;
    c.save(); c.translate((x + .5) * CELL, (y + .5) * CELL);
    c.fillStyle = '#eaa26c'; c.strokeStyle = '#f5c79d'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(0, 2, 6, 7.5, -.15, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#a4cf74'; c.beginPath(); c.ellipse(4, -7, 4, 2, -.6, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#bcd6a7'; c.beginPath(); c.moveTo(0, -3); c.lineTo(1, -9); c.stroke();
    c.fillStyle = '#ffe6c7'; c.beginPath(); c.ellipse(-2, 0, 1, 2, .1, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  private collectEvents(state: GameState, now: number): void {
    for (const event of state.events) {
      if (this.seenEvents.has(event.id)) continue;
      this.seenEvents.add(event.id);
      // Still consume IDs with reduced motion, so old effects cannot replay.
      if (this.reduced) continue;
      this.addEffect(event, state, now);
    }
    this.effects = this.effects.filter((effect) => now - effect.born < effect.duration).slice(-48);
  }

  private addEffect(event: GameEvent, state: GameState, now: number): void {
    if (event.type !== 'dot' && event.type !== 'power' && event.type !== 'ghost_eaten' && event.type !== 'fruit') return;
    const target = state.actors.find((actor) => actor.id === (event.type === 'ghost_eaten' ? event.actor : 'miga'));
    if (!target) return;
    const kind = event.type;
    this.effects.push({
      id: event.id, kind,
      x: (target.x + .5) * CELL, y: (target.y + .5) * CELL,
      born: now,
      duration: kind === 'dot' ? 230 : kind === 'ghost_eaten' ? 620 : 480,
      color: kind === 'power' ? '#b5e7d0' : kind === 'ghost_eaten' ? COLORS[event.actor ?? 'miga'] : '#f3c595',
      label: kind === 'ghost_eaten' || kind === 'fruit' ? `+${event.value ?? (kind === 'ghost_eaten' ? 200 : state.fruit.value)}` : undefined,
    });
  }

  private drawEffects(now: number): void {
    const c = this.ctx;
    for (const effect of this.effects) {
      const t = Math.min(1, Math.max(0, (now - effect.born) / effect.duration));
      const fade = (1 - t) * (1 - t);
      c.save(); c.translate(effect.x, effect.y);
      c.strokeStyle = effect.color; c.fillStyle = effect.color;
      c.globalAlpha = fade * .7;
      const count = effect.kind === 'dot' ? 3 : 6;
      const reach = effect.kind === 'dot' ? 8 : 17;
      // An event ID selects a fixed pattern; no random calls touch game state.
      const offset = (effect.id % 12) * Math.PI / 6;
      for (let i = 0; i < count; i++) {
        const angle = offset + i * Math.PI * 2 / count;
        const radius = 4 + t * reach;
        const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius;
        c.beginPath();
        c.moveTo(px - Math.cos(angle) * 1.5, py - Math.sin(angle) * 1.5);
        c.lineTo(px + Math.cos(angle) * 1.5, py + Math.sin(angle) * 1.5);
        c.lineWidth = effect.kind === 'dot' ? 1 : 1.5; c.stroke();
      }
      if (effect.kind !== 'dot') {
        c.globalAlpha = fade * .35; c.lineWidth = 1;
        c.beginPath(); c.arc(0, 0, 7 + t * 12, 0, Math.PI * 2); c.stroke();
      }
      if (effect.label) {
        c.globalAlpha = Math.min(1, fade * 2);
        c.font = 'bold 10px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 3; c.strokeStyle = INK;
        const textY = -13 - t * 11;
        c.strokeText(effect.label, 0, textY); c.fillText(effect.label, 0, textY);
      }
      c.restore();
    }
  }
}
