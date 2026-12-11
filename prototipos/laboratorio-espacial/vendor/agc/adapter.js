/* SPDX-License-Identifier: GPL-2.0-or-later
 * Browser/Node API for the real Virtual AGC CPU running Apollo 11 LM Luminary099.
 * No display values or verb responses are synthesized here.
 */
import createVirtualAGCModule from './virtual-agc.js';

export const CHANNELS = Object.freeze({ DSKY: 0o10, LAMPS: 0o11, KEY: 0o15, PRO: 0o32, DSKY_STATUS: 0o163 });
export const KEY_CODES = Object.freeze({
  '0': 0o20, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 0o10, '9': 0o11,
  VERB: 0o21, V: 0o21, NOUN: 0o37, N: 0o37, '+': 0o32, '-': 0o33,
  CLR: 0o36, KEYREL: 0o31, 'KEY REL': 0o31, ENTR: 0o34, ENTER: 0o34, E: 0o34,
  RSET: 0o22, RESET: 0o22,
});
// Relay display digit codes, NOT input key codes. 0 means a blank position.
export const DIGIT_CODES = Object.freeze({ 0: 0o25, 1: 0o03, 2: 0o31, 3: 0o33, 4: 0o17, 5: 0o36, 6: 0o34, 7: 0o23, 8: 0o35, 9: 0o37 });
export const DIGIT_FROM_CODE = Object.freeze(Object.fromEntries(Object.entries(DIGIT_CODES).map(([digit, code]) => [code, digit]).concat([[0, ' ']])));
export const ROPE = Object.freeze({
  name: 'Luminary099', mission: 'Apollo 11', vehicle: 'Lunar Module', bytes: 73728,
  sha256: '1f5326e038de5b741b2f27b01ec949dbd688cf1906994e997402587c8628f40e',
  upstreamCommit: '64b069088ee842b1852b6530ef4ce2d6e7e21cd4',
});
const MCT_PER_MS = 1024 / 12; // 1.024 MHz / 12; one call to agc_engine per MCT.

async function readBytes(url) {
  if (url.protocol === 'file:' && typeof process !== 'undefined' && process.versions?.node) {
    return new Uint8Array(await (await import('node:fs/promises')).readFile(url));
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo cargar ${url}: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}
function integer(value, min, max, name) {
  if (!Number.isInteger(value) || value < min || value > max) throw new RangeError(`${name}: entero ${min}..${max}`);
  return value;
}

/**
 * async createAGC({onChannel, ropeURL?, wasmURL?}) -> CPU instance.
 * onChannel(channel:Number, value:Number, timing:{cycle,milliseconds}) is synchronous.
 * Channels/values are numeric; use JS 0oNN literals for octal. All outputs are real
 * ChannelOutput events, including Virtual AGC's documented synthetic peripherals.
 * key() and pro() do NOT advance time. Call advance(50..150) between human keys.
 * advance(ms) is synchronous and deterministic. Prefer ~20 ms frames or a Worker.
 * readMemory(addr) reads PHYSICAL linear erasable RAM 0000..03777, including regs.
 * readFixed(bank,offset) reads fixed ROM; this is NOT logical switched addressing.
 * reset() is a cold reset of the real AGC, not a simulated RSET key.
 */
export async function createAGC({ onChannel = () => {}, ropeURL, wasmURL } = {}) {
  if (typeof onChannel !== 'function') throw new TypeError('onChannel debe ser una función');
  const rope = await readBytes(new URL(ropeURL || './Luminary099.bin', import.meta.url));
  if (rope.byteLength !== ROPE.bytes) throw new Error(`Rope incorrecto: ${rope.byteLength} bytes`);
  if (!globalThis.crypto?.subtle) throw new Error('SHA-256 requiere HTTPS/localhost o Node moderno');
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', rope)), b => b.toString(16).padStart(2, '0')).join('');
  if (digest !== ROPE.sha256) throw new Error(`El rope no es el Luminary099 verificado: ${digest}`);
  const wasm = await readBytes(new URL(wasmURL || './virtual-agc.wasm', import.meta.url));
  const module = await createVirtualAGCModule({ wasmBinary: wasm });
  module.FS.writeFile('/Luminary099.bin', rope);
  let requestedCycles = 0;
  let inAdvance = false;
  function drain() {
    while (module._bridge_event_pending()) {
      const channel = module._bridge_event_channel();
      const value = module._bridge_event_value();
      const cycle = module._bridge_event_cycle();
      module._bridge_event_pop();
      onChannel(channel, value, { cycle, milliseconds: cycle / MCT_PER_MS });
    }
    if (module._bridge_dropped()) throw new Error('Desbordamiento de eventos de canal');
  }
  function getState() {
    const flags = module._bridge_flags();
    return {
      rope: ROPE, cycles: module._bridge_cycle_count(), elapsedMilliseconds: module._bridge_cycle_count() / MCT_PER_MS,
      registers: Object.fromEntries(['A', 'L', 'Q', 'EB', 'FB', 'Z', 'BB', 'ZERO'].map((name, address) => [name, module._bridge_read_memory(address)])),
      allowInterrupt: !!(flags & 1), inISR: !!(flags & 2), standby: !!(flags & 4), restartLight: !!(flags & 8),
      parityFail: !!(flags & 16), parityChecking: !!(flags & 32),
      channel10: Array.from({ length: 16 }, (_, row) => module._bridge_latch(row)),
      channel11: module._bridge_read_channel(0o11), channel163: module._bridge_read_channel(0o163),
      radarRequests: module._bridge_radar_requests(), droppedEvents: module._bridge_dropped(),
    };
  }
  const api = {
    key(code) {
      const value = typeof code === 'string' ? KEY_CODES[code.toUpperCase()] : code;
      integer(value, 1, 0o37, 'código de tecla (PRO se llama por separado)');
      module._bridge_write_channel(CHANNELS.KEY, value);
    },
    pro(pressed) { module._bridge_pro(pressed ? 1 : 0); },
    advance(milliseconds) {
      if (!Number.isFinite(milliseconds) || milliseconds < 0 || milliseconds > 60000) throw new RangeError('advance: 0..60000 milisegundos');
      if (inAdvance) throw new Error('advance no es reentrante');
      inAdvance = true;
      try {
        requestedCycles += milliseconds * MCT_PER_MS;
        const target = Math.floor(requestedCycles + 1e-7);
        while (module._bridge_cycle_count() < target) {
          const chunk = Math.min(target - module._bridge_cycle_count(), 4096);
          module._bridge_cycles(chunk);
          drain();
        }
        drain();
        return getState();
      } finally { inAdvance = false; }
    },
    reset() {
      if (inAdvance) throw new Error('No se puede resetear dentro de onChannel');
      const status = module._bridge_init();
      if (status) throw new Error(`agc_engine_init: error ${status}`);
      requestedCycles = 0;
      return getState();
    },
    readMemory(address) { return module._bridge_read_memory(integer(address, 0, 0o3777, 'dirección física erasable')); },
    readFixed(bank, offset) { return module._bridge_read_fixed(integer(bank, 0, 0o43, 'banco ROM'), integer(offset, 0, 0o1777, 'offset ROM')); },
    writeChannel(channel, value) {
      integer(channel, 0, 0o777, 'canal'); integer(value, 0, 0o77777, 'valor 15 bits');
      if (module._bridge_write_channel(channel, value)) throw new RangeError('Canal fuera del espacio de yaAGC');
    },
    readChannel(channel) {
      integer(channel, 0, 0o777, 'canal');
      const value = module._bridge_read_channel(channel);
      if (value < 0) throw new RangeError('Canal fuera del espacio de yaAGC');
      return value;
    },
    incrementCounter(counter, type = 0) {
      integer(counter, 0o32, 0o60, 'contador'); integer(type, 0, 6, 'tipo de incremento');
      if (module._bridge_counter_increment(counter, type)) throw new Error('Cola de incrementos llena');
    },
    setRadarData(value) { module._bridge_radar_data(integer(value, 0, 0o77777, 'dato radar')); },
    getState,
  };
  api.reset();
  return api;
}
export default createAGC;
