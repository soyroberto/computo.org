// SPDX-License-Identifier: GPL-2.0-or-later
export const PARAMETERS = Object.freeze({ gravity: 1.62, dryMass: 5500, exhaustVelocity: 3000, maxThrust: 45000 });

export function createFlight() {
  return { time: 0, x: 140, h: 120, vx: -2, vy: -7, fuel: 900, throttle: 0.32, pitch: 0, running: false, status: 'ready', auto: false, trail: [] };
}

export function stepFlight(state, elapsed) {
  if (!state.running || ['landed', 'crashed'].includes(state.status)) return state;
  const dt = Math.max(0, Math.min(0.05, elapsed));
  const next = { ...state, status: 'flying', time: state.time + dt };
  if (next.auto) {
    const desiredVy = -Math.min(7, Math.max(0.65, next.h / 18));
    const acceleration = PARAMETERS.gravity + (desiredVy - next.vy) * 0.75;
    const mass = PARAMETERS.dryMass + next.fuel;
    next.throttle = Math.max(0, Math.min(1, acceleration * mass / PARAMETERS.maxThrust));
    next.pitch = Math.max(-12, Math.min(12, (-next.vx * 0.6 - next.x * 0.015) * 8));
  }
  const mass = PARAMETERS.dryMass + next.fuel;
  const desiredThrust = next.throttle * PARAMETERS.maxThrust;
  const consumption = desiredThrust / PARAMETERS.exhaustVelocity * dt;
  const thrust = next.fuel > 0 ? desiredThrust * Math.min(1, next.fuel / Math.max(consumption, 1e-12)) : 0;
  const angle = next.pitch * Math.PI / 180;
  next.vx += Math.sin(angle) * thrust / mass * dt;
  next.vy += (Math.cos(angle) * thrust / mass - PARAMETERS.gravity) * dt;
  next.x += next.vx * dt;
  next.h += next.vy * dt;
  next.fuel = Math.max(0, next.fuel - consumption);
  if (next.h <= 0) {
    next.h = 0;
    next.running = false;
    next.status = Math.abs(next.vy) <= 2 && Math.abs(next.vx) <= 2 && Math.abs(next.pitch) <= 12 ? 'landed' : 'crashed';
    next.throttle = 0;
  }
  if (Math.floor(next.time * 4) !== Math.floor(state.time * 4)) {
    next.trail = [...state.trail.slice(-80), [next.x, next.h]];
  }
  return next;
}

export function simulateFlight(state, seconds) {
  let result = { ...state };
  for (let t = 0; t < seconds; t += 0.025) result = stepFlight(result, Math.min(0.025, seconds - t));
  return result;
}
