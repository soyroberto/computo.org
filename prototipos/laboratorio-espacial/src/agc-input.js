// SPDX-License-Identifier: GPL-2.0-or-later
// El latch del teclado AGC no es un parser: exige CPU entre pulsaciones.
export function createAGCInput(engine, { spacing = 150 } = {}) {
  let queue = [];
  let wait = 0;
  let proRemaining = 0;
  return {
    key(name) {
      if (queue.length >= 64) return false;
      queue.push(name);
      return true;
    },
    reset() { queue = []; wait = 0; proRemaining = 0; engine.pro(false); },
    get pending() { return queue.length; },
    advance(milliseconds) {
      let remaining = milliseconds;
      while (remaining > 1e-8) {
        if (proRemaining <= 1e-8) engine.pro(false);
        if (wait <= 1e-8 && queue.length) {
          const name = queue.shift();
          if (name === 'PRO') { engine.pro(true); proRemaining = 100; }
          else engine.key(name);
          wait = spacing;
        }
        const h = Math.min(remaining, wait > 1e-8 ? wait : remaining, proRemaining > 1e-8 ? proRemaining : remaining);
        engine.advance(h);
        remaining -= h;
        wait = Math.max(0, wait - h);
        proRemaining = Math.max(0, proRemaining - h);
      }
      if (proRemaining <= 1e-8) engine.pro(false);
    }
  };
}
