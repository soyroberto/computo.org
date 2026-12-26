import type { Actor, CharacterId, GameState, MapDefinition } from '../shared/types.js';

const CELL = 24;
const INK = '#0d202b';
const COLORS: Record<CharacterId, string> = {
  miga: '#df925b', bruma: '#72ccbe', eco: '#b4a4df', nimbo: '#e89c8d', lumbre: '#a4cf74',
};

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D no está disponible en este navegador.');
    this.ctx = context;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 648 * ratio;
    canvas.height = 552 * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  render(state: GameState): void {
    const c = this.ctx;
    c.fillStyle = INK;
    c.fillRect(0, 0, 648, 552);
    this.walls(state.map);
    for (let y = 0; y < state.map.height; y++) {
      for (let x = 0; x < state.map.width; x++) {
        if (!state.pellets[y * state.map.width + x]) continue;
        const power = state.map.rows[y]?.[x] === 'o';
        c.beginPath();
        c.arc((x + .5) * CELL, (y + .5) * CELL, power ? 5 : 2, 0, Math.PI * 2);
        c.fillStyle = power ? '#d2efe3' : '#e9d9af';
        c.fill();
        if (power) {
          c.strokeStyle = '#6aaf99';
          c.lineWidth = 1;
          c.beginPath();
          c.arc((x + .5) * CELL, (y + .5) * CELL, 8, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
    if (state.fruit.active) this.fruit(state.fruit.x, state.fruit.y);
    for (const actor of state.actors) this.actor(actor, state);
  }

  private walls(map: MapDefinition): void {
    const c = this.ctx;
    const wall = (x: number, y: number) => map.rows[y]?.[x] === '#';
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        if (!wall(x, y)) continue;
        const px = x * CELL, py = y * CELL;
        c.fillStyle = '#183847';
        c.fillRect(px, py, CELL, CELL);
        c.strokeStyle = '#4f8191';
        c.lineWidth = 1.5;
        c.beginPath();
        if (!wall(x, y - 1)) { c.moveTo(px, py + 2); c.lineTo(px + CELL, py + 2); }
        if (!wall(x, y + 1)) { c.moveTo(px, py + CELL - 2); c.lineTo(px + CELL, py + CELL - 2); }
        if (!wall(x - 1, y)) { c.moveTo(px + 2, py); c.lineTo(px + 2, py + CELL); }
        if (!wall(x + 1, y)) { c.moveTo(px + CELL - 2, py); c.lineTo(px + CELL - 2, py + CELL); }
        c.stroke();
      }
    }
    const homeX = (map.home.x + .5) * CELL;
    const homeY = (map.home.y + .5) * CELL;
    c.strokeStyle = '#3e5764';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(homeX, homeY, 8, 0, Math.PI * 2);
    c.stroke();
  }

  private actor(actor: Actor, state: GameState): void {
    const c = this.ctx;
    c.save();
    c.translate((actor.x + .5) * CELL, (actor.y + .5) * CELL);
    if (actor.state === 'returning') {
      this.eyes(actor, '#fff8e9');
      c.restore();
      return;
    }
    const bob = this.reduced ? 0 : Math.sin(state.elapsedMs / 110) * .7;
    if (actor.id === 'miga') {
      c.translate(0, bob);
      c.strokeStyle = '#8c572f';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-5, 6); c.lineTo(-5, 10 - bob);
      c.moveTo(5, 6); c.lineTo(5, 10 + bob);
      c.stroke();
      c.fillStyle = COLORS.miga;
      c.beginPath(); c.roundRect(-8, -8, 16, 16, 4); c.fill();
      c.strokeStyle = '#f8c394'; c.lineWidth = 1;
      c.beginPath(); c.roundRect(-7, -7, 14, 14, 3); c.stroke();
      this.eyes(actor, '#1d3840');
      c.fillStyle = '#f7d3ac';
      c.fillRect(-4, 4, 8, 1);
      if (state.protectionRemainingMs > 0) {
        c.setLineDash([2, 3]); c.strokeStyle = '#fff8e9';
        c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
      }
    } else {
      c.translate(0, bob);
      const frightened = actor.state === 'frightened';
      c.fillStyle = frightened ? '#f0e8cb' : COLORS[actor.id];
      c.beginPath();
      if (actor.id === 'bruma') {
        c.moveTo(0, -11); c.quadraticCurveTo(10, -7, 9, 4);
      } else if (actor.id === 'nimbo') {
        c.moveTo(-8, 4); c.lineTo(-9, -8); c.lineTo(-4, -5);
        c.quadraticCurveTo(0, -10, 4, -5); c.lineTo(9, -8); c.lineTo(9, 4);
      } else {
        c.moveTo(-9, 4); c.lineTo(-9, -1); c.quadraticCurveTo(-8, -10, 0, -10);
        c.quadraticCurveTo(10, -10, 9, 4);
      }
      c.lineTo(8, 9); c.lineTo(4, 6); c.lineTo(0, 9);
      c.lineTo(-4, 6); c.lineTo(-8, 9); c.lineTo(-9, 0);
      c.quadraticCurveTo(-9, -7, 0, -11); c.closePath(); c.fill();
      if (actor.id === 'eco') {
        c.strokeStyle = COLORS.eco; c.lineWidth = 2;
        for (const x of [-5, 5]) { c.beginPath(); c.arc(x, -12, 2, 0, Math.PI * 2); c.stroke(); }
      }
      if (actor.id === 'lumbre') {
        c.fillStyle = frightened ? '#f0e8cb' : COLORS.lumbre;
        c.beginPath(); c.moveTo(7, 3); c.lineTo(13, 8); c.lineTo(6, 8); c.fill();
      }
      if (frightened) {
        c.strokeStyle = '#7c7660'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-4, 4); c.lineTo(-2, 2); c.lineTo(0, 4); c.lineTo(2, 2); c.lineTo(4, 4); c.stroke();
      }
      this.eyes(actor, frightened ? '#44576a' : '#fff8e9');
    }
    c.restore();
  }

  private eyes(actor: Actor, color: string): void {
    const c = this.ctx;
    const dx = actor.dir === 'left' ? -1.2 : actor.dir === 'right' ? 1.2 : 0;
    const dy = actor.dir === 'up' ? -1 : actor.dir === 'down' ? 1 : 0;
    c.fillStyle = color;
    for (const x of [-3.5, 3.5]) {
      c.beginPath(); c.ellipse(x, -1, 2.4, 3, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = color === '#1d3840' ? '#fff8e9' : '#243c49';
      c.beginPath(); c.arc(x + dx, -1 + dy, 1.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = color;
    }
  }

  private fruit(x: number, y: number): void {
    const c = this.ctx;
    c.save(); c.translate((x + .5) * CELL, (y + .5) * CELL);
    c.fillStyle = '#eaa26c'; c.beginPath(); c.ellipse(0, 2, 6, 8, -.15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#a4cf74'; c.beginPath(); c.ellipse(4, -7, 4, 2, -.6, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#bcd6a7'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -3); c.lineTo(1, -9); c.stroke();
    c.restore();
  }
}
