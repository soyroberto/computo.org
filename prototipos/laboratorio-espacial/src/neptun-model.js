// SPDX-License-Identifier: GPL-2.0-or-later
/**
 * Neptun / Argon-16 — modelo EDUCATIVO, no software histórico de vuelo.
 * Unidades: metros, segundos, m/s y m/s². Velocidad positiva = acercamiento.
 * Todas las funciones públicas devuelven estados nuevos; no mutan el argumento.
 * Ver neptun-diseno.md para fuentes, rótulos y límites de la representación.
 */
export const NEPTUN_LIMITS = Object.freeze({
  maxDistance: 5000,
  minVelocity: -5,
  maxVelocity: 10,
  maxAcceleration: 0.25,
  dockingVelocity: 0.2,
  voteTolerance: 0.005,
  maxStepSeconds: 60,
  integrationStepSeconds: 0.05,
  defaultDistance: 1000,
  defaultVelocity: 1,
});

const STATUSES = ['pausado', 'enmarcha', 'acoplado', 'abortado'];
const METHODS = ['hold', 'approach', 'brake'];
const MODES = ['auto', 'manual'];
const FAULT_BIASES = Object.freeze([0.4, -0.4, 0.55]);
const EPS = 1e-10;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const terminal = (s) => s.status === 'acoplado' || s.status === 'abortado';

function finiteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} debe ser un número finito`);
  }
}

function inRange(value, lo, hi, name) {
  finiteNumber(value, name);
  if (value < lo || value > hi) throw new RangeError(`${name} fuera de [${lo}, ${hi}]`);
}

function assertState(s) {
  if (!s || s.version !== 1 || !MODES.includes(s.mode)
      || !STATUSES.includes(s.status) || !METHODS.includes(s.method)
      || !Array.isArray(s.channels) || s.channels.length !== 3) {
    throw new TypeError('Estado Neptun inválido');
  }
  inRange(s.distance, 0, NEPTUN_LIMITS.maxDistance, 'distance');
  inRange(s.velocity, NEPTUN_LIMITS.minVelocity, NEPTUN_LIMITS.maxVelocity, 'velocity');
  inRange(s.commonBias, -NEPTUN_LIMITS.maxAcceleration,
    NEPTUN_LIMITS.maxAcceleration, 'commonBias');
  inRange(s.elapsed, 0, Number.MAX_SAFE_INTEGER, 'elapsed');
  if (s.channels.some((c, i) => !c || c.index !== i || typeof c.faultEnabled !== 'boolean')) {
    throw new TypeError('Canales Neptun inválidos');
  }
}

function copyState(s) {
  assertState(s);
  return {
    ...s,
    channels: s.channels.map((c) => ({ ...c, values: { ...c.values } })),
    vote: { ...s.vote, members: [...s.vote.members], excluded: [...s.vote.excluded] },
    result: { ...s.result },
    warnings: [...s.warnings],
  };
}

/**
 * Votación didáctica de tres valores escalares. Dos dentro de tolerance forman
 * mayoría. Se rechaza una cadena ambigua A≈B≈C cuando A y C no coinciden.
 * No consulta banderas de fallo ni compara con un valor verdadero.
 */
export function voteNeptunValues(values, tolerance = NEPTUN_LIMITS.voteTolerance) {
  if (!Array.isArray(values) || values.length !== 3) {
    throw new TypeError('La votación necesita exactamente tres valores');
  }
  values.forEach((v) => finiteNumber(v, 'value'));
  inRange(tolerance, 0, 1, 'tolerance');
  const spread = Math.max(...values) - Math.min(...values);
  const pairs = [[0, 1], [0, 2], [1, 2]].filter(
    ([a, b]) => Math.abs(values[a] - values[b]) <= tolerance + EPS,
  );
  let members = [];
  let reason = 'no-majority';
  if (spread <= tolerance + EPS) {
    members = [0, 1, 2];
    reason = 'unanimous';
  } else if (pairs.length === 1) {
    members = pairs[0];
    reason = 'two-agree';
  } else if (pairs.length > 1) {
    reason = 'ambiguous-majority';
  }
  const valid = members.length >= 2;
  return {
    valid,
    rule: '2-of-3',
    members: [...members],
    excluded: [0, 1, 2].filter((i) => !members.includes(i)),
    count: members.length,
    value: valid ? members.reduce((sum, i) => sum + values[i], 0) / members.length : null,
    spread,
    reason,
  };
}

function brakeAcceleration(velocity) {
  if (Math.abs(velocity) <= EPS) return 0;
  return -Math.sign(velocity) * NEPTUN_LIMITS.maxAcceleration;
}

function channelCalculation(s) {
  if (s.method === 'hold' || terminal(s)) return 0;
  if (s.method === 'brake') return brakeAcceleration(s.velocity);
  // Regulador inventado para la lección: no es un algoritmo de Argon/Igla.
  const targetVelocity = Math.min(3, 0.08 + 0.03 * s.distance);
  return clamp(0.6 * (targetVelocity - s.velocity),
    -NEPTUN_LIMITS.maxAcceleration, NEPTUN_LIMITS.maxAcceleration);
}

function refresh(s) {
  const base = channelCalculation(s);
  s.channels = s.channels.map((c) => {
    const bias = c.faultEnabled ? FAULT_BIASES[c.index] : 0;
    const acceleration = base + s.commonBias + bias;
    return {
      ...c,
      bias,
      values: { distance: s.distance, velocity: s.velocity, acceleration },
      value: acceleration,
    };
  });
  s.vote = voteNeptunValues(s.channels.map((c) => c.value));
  s.channels = s.channels.map((c) => ({
    ...c,
    voted: s.vote.members.includes(c.index),
    excluded: !s.vote.members.includes(c.index),
  }));
  s.autoBlocked = !s.vote.valid;
  s.supervisionRequired = s.autoBlocked;
  if (s.mode === 'auto' && s.autoBlocked && !terminal(s)) {
    s.status = 'pausado';
  }

  let applied = 0;
  let source = 'none';
  if (s.status === 'enmarcha') {
    if (s.mode === 'auto' && s.vote.valid) {
      applied = clamp(s.vote.value,
        -NEPTUN_LIMITS.maxAcceleration, NEPTUN_LIMITS.maxAcceleration);
      source = 'vote';
    } else if (s.mode === 'manual') {
      applied = s.method === 'brake' ? brakeAcceleration(s.velocity)
        : s.method === 'approach' ? NEPTUN_LIMITS.maxAcceleration : 0;
      source = 'manual';
    }
  }
  s.result = { value: s.vote.value, applied, source };
  s.stoppingDistance = Math.max(0, s.velocity) ** 2 / (2 * NEPTUN_LIMITS.maxAcceleration);
  s.margin = s.distance - s.stoppingDistance;
  s.warnings = ['EDUCATIONAL_1D', 'COMMON_MODE_NOT_PROTECTED'];
  if (s.vote.valid && s.vote.count === 2) s.warnings.push('CHANNEL_EXCLUDED');
  if (!s.vote.valid) s.warnings.push('NO_MAJORITY_MANUAL_SUPERVISION');
  if (s.margin < -EPS && !terminal(s)) s.warnings.push('NEGATIVE_BRAKING_MARGIN');
  if (s.status === 'abortado') s.warnings.push('ABORTED');
  return s;
}

/**
 * Estado inicial pausado. Opciones solo para escenarios de la lección:
 * { distance, velocity, commonBias }. commonBias suma el MISMO sesgo a los
 * tres cálculos y permite demostrar el error común no detectable por mayoría.
 */
export function createNeptunState(options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('Las opciones deben ser un objeto');
  }
  const distance = options.distance ?? NEPTUN_LIMITS.defaultDistance;
  const velocity = options.velocity ?? NEPTUN_LIMITS.defaultVelocity;
  const commonBias = options.commonBias ?? 0;
  inRange(distance, 0, NEPTUN_LIMITS.maxDistance, 'distance');
  inRange(velocity, NEPTUN_LIMITS.minVelocity, NEPTUN_LIMITS.maxVelocity, 'velocity');
  inRange(commonBias, -NEPTUN_LIMITS.maxAcceleration,
    NEPTUN_LIMITS.maxAcceleration, 'commonBias');
  let status = 'pausado';
  let abortReason = null;
  if (distance === 0) {
    status = Math.abs(velocity) <= NEPTUN_LIMITS.dockingVelocity + EPS ? 'acoplado' : 'abortado';
    if (status === 'abortado') abortReason = 'impact-speed';
  }
  return refresh({
    version: 1,
    educational: true,
    model: 'neptun-triplex-1d-educational',
    mode: 'auto',
    status,
    method: 'hold',
    distance,
    velocity: distance === 0 ? 0 : velocity,
    elapsed: 0,
    commonBias,
    impactVelocity: distance === 0 ? velocity : null,
    abortReason,
    channels: [0, 1, 2].map((index) => ({
      index, id: `channel-${index + 1}`, faultEnabled: false,
    })),
  });
}

/** Cambiar modo no reanuda un estado pausado ni revive un estado terminal. */
export function setMode(state, mode) {
  if (!MODES.includes(mode)) throw new RangeError('mode debe ser auto o manual');
  const s = copyState(state);
  s.mode = mode;
  return refresh(s);
}

/** index es 0, 1 o 2; enabled activa/desactiva un sesgo determinista didáctico. */
export function setChannelFault(state, index, enabled) {
  if (!Number.isInteger(index) || index < 0 || index > 2) {
    throw new RangeError('index debe ser 0, 1 o 2');
  }
  if (typeof enabled !== 'boolean') throw new TypeError('enabled debe ser booleano');
  const s = copyState(state);
  s.channels[index].faultEnabled = enabled;
  return refresh(s);
}

/**
 * approach: auto = regulador, manual = aceleración positiva sostenida.
 * brake: contrarrestar velocidad; al llegar a cero, pausar sin invertirla.
 * hold: PAUSA de la simulación, conservando velocidad; no mantenimiento orbital.
 * reset: escenario inicial estándar, todos los fallos y sesgos eliminados.
 */
export function commandNeptun(state, command) {
  if (!['brake', 'approach', 'hold', 'reset'].includes(command)) {
    throw new RangeError('Comando Neptun desconocido');
  }
  assertState(state);
  if (command === 'reset') return createNeptunState();
  const s = copyState(state);
  if (terminal(s)) return refresh(s);
  s.method = command;
  s.status = command === 'hold' ? 'pausado' : 'enmarcha';
  if (command === 'brake' && Math.abs(s.velocity) <= EPS) s.status = 'pausado';
  return refresh(s);
}

// Primer contacto exacto bajo aceleración constante durante un subpaso.
function timeToContact(distance, velocity, acceleration, h) {
  if (Math.abs(acceleration) <= EPS) return clamp(distance / velocity, 0, h);
  const discriminant = velocity ** 2 + 2 * acceleration * distance;
  const denominator = velocity + Math.sqrt(Math.max(0, discriminant));
  return clamp(2 * distance / denominator, 0, h);
}

function finishAbort(s, reason) {
  s.status = 'abortado';
  s.abortReason = reason;
  s.velocity = 0;
}

/**
 * Avanza solo enmarcha; pausa y terminales no consumen tiempo simulado.
 * dt debe estar en [0, 60], sin truncación silenciosa. Subpasos ≤ 0.05 s.
 * La pérdida de mayoría pausa el reloj/escenario: no representa inercia real.
 */
export function stepNeptun(state, dt) {
  inRange(dt, 0, NEPTUN_LIMITS.maxStepSeconds, 'dt');
  const s = refresh(copyState(state));
  if (dt === 0 || s.status !== 'enmarcha') return s;
  if (s.elapsed + dt > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Tiempo simulado fuera de rango');
  }
  let remaining = dt;
  while (remaining > EPS && s.status === 'enmarcha') {
    refresh(s);
    if (s.status !== 'enmarcha') break;
    const acceleration = s.result.applied;
    let h = Math.min(remaining, NEPTUN_LIMITS.integrationStepSeconds);
    const canStop = s.method === 'brake' && s.velocity * acceleration < 0;
    const stopTime = canStop ? Math.abs(s.velocity / acceleration) : Infinity;
    h = Math.min(h, stopTime);
    const nextDistance = s.distance - s.velocity * h - 0.5 * acceleration * h ** 2;
    const nextVelocity = s.velocity + acceleration * h;
    if (nextDistance <= 0) {
      const contactTime = timeToContact(s.distance, s.velocity, acceleration, h);
      const impactVelocity = s.velocity + acceleration * contactTime;
      s.elapsed += contactTime;
      s.distance = 0;
      s.impactVelocity = impactVelocity;
      s.velocity = 0;
      if (Math.abs(impactVelocity) <= NEPTUN_LIMITS.dockingVelocity + EPS) {
        s.status = 'acoplado';
      } else {
        finishAbort(s, 'impact-speed');
      }
      break;
    }
    s.elapsed += h;
    s.distance = clamp(nextDistance, 0, NEPTUN_LIMITS.maxDistance);
    s.velocity = clamp(nextVelocity, NEPTUN_LIMITS.minVelocity, NEPTUN_LIMITS.maxVelocity);
    remaining -= h;
    if (nextDistance > NEPTUN_LIMITS.maxDistance + EPS) {
      finishAbort(s, 'distance-limit');
    } else if (nextVelocity > NEPTUN_LIMITS.maxVelocity + EPS
        || nextVelocity < NEPTUN_LIMITS.minVelocity - EPS) {
      finishAbort(s, 'velocity-limit');
    } else if (canStop && stopTime <= h + EPS) {
      s.velocity = 0;
      s.status = 'pausado';
    }
  }
  return refresh(s);
}
