// SPDX-License-Identifier: GPL-2.0-or-later
export const KEY_CODES = Object.freeze({ '0': 16, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, VERB: 17, RSET: 18, 'KEY REL': 25, '+': 26, '-': 27, ENTR: 28, CLR: 30, NOUN: 31 });
const digitCodes = { 0: ' ', 21: '0', 3: '1', 25: '2', 27: '3', 15: '4', 30: '5', 28: '6', 19: '7', 29: '8', 31: '9' };
const lampNames = ['UPLINK ACTY', 'TEMP', 'NO ATT', 'GIMBAL LOCK', 'STBY', 'PROG', 'KEY REL', 'RESTART', 'OPR ERR', 'TRACKER', '', 'ALT', '', 'VEL'];

export function createDSKYState() {
  return { program: '  ', verb: '  ', noun: '  ', registers: ['     ', '     ', '     '], signs: ['', '', ''], lights: {}, channels: {}, relays: {}, comp: false, blink: false, elOff: false };
}

export function decodeChannel(state, channel, value) {
  const next = { ...state, registers: [...state.registers], signs: [...state.signs], lights: { ...state.lights }, channels: { ...state.channels, [channel]: value }, relays: { ...state.relays } };
  if (channel === 0o10) {
    const relay = (value >> 11) & 15;
    const sign = (value >> 10) & 1;
    const left = digitCodes[(value >> 5) & 31] ?? ' ';
    const right = digitCodes[value & 31] ?? ' ';
    next.relays[relay] = value;
    const set = (r, pos, text) => { next.registers[r] = next.registers[r].slice(0, pos) + text + next.registers[r].slice(pos + text.length); };
    if (relay === 11) next.program = left + right;
    if (relay === 10) next.verb = left + right;
    if (relay === 9) next.noun = left + right;
    if (relay === 8) set(0, 0, right);
    if (relay === 7) set(0, 1, left + right);
    if (relay === 6) set(0, 3, left + right);
    if (relay === 5) set(1, 0, left + right);
    if (relay === 4) set(1, 2, left + right);
    if (relay === 3) { set(1, 4, left); set(2, 0, right); }
    if (relay === 2) set(2, 1, left + right);
    if (relay === 1) set(2, 3, left + right);
    if (relay === 12) {
      next.lights['VEL'] = Boolean(value & 0o4);
      next.lights['NO ATT'] = Boolean(value & 0o10);
      next.lights['ALT'] = Boolean(value & 0o20);
      next.lights['GIMBAL LOCK'] = Boolean(value & 0o40);
      next.lights['TRACKER'] = Boolean(value & 0o200);
      next.lights['PROG'] = Boolean(value & 0o400);
    }
    const plus = [7, 5, 2];
    const minus = [6, 4, 1];
    for (let i = 0; i < 3; i++) {
      const positive = Boolean((next.relays[plus[i]] ?? 0) & 0o2000);
      const negative = Boolean((next.relays[minus[i]] ?? 0) & 0o2000);
      next.signs[i] = positive ? '+' : negative ? '-' : '';
    }
  }
  if (channel === 0o11) {
    next.comp = Boolean(value & 0o2);
    next.lights['UPLINK ACTY'] = Boolean(value & 0o4);
  }
  if (channel === 0o163) {
    // Canal sintético de Virtual AGC: ya incluye la fase de parpadeo hardware.
    next.lights['TEMP'] = Boolean(value & 0o10);
    next.lights['KEY REL'] = Boolean(value & 0o20);
    next.blink = Boolean(value & 0o40);
    next.lights['OPR ERR'] = Boolean(value & 0o100);
    next.lights['RESTART'] = Boolean(value & 0o200);
    next.lights['STBY'] = Boolean(value & 0o400);
    next.elOff = Boolean(value & 0o1000);
  }
  return next;
}

const segmentMap = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', ' ': '' };
export function digitHTML(value) {
  return [...String(value)].map(char => `<span class="digit" aria-hidden="true">${[...'abcdefg'].map(s => `<i class="segment ${s}${(segmentMap[char] ?? '').includes(s) ? ' lit' : ''}"></i>`).join('')}</span>`).join('');
}

export function instrumentHTML() {
  const keys = [
    ['VERB', 1, 1], ['+', 2, 1], ['7', 3, 1], ['8', 4, 1], ['9', 5, 1], ['CLR', 6, 1],
    ['NOUN', 1, 2], ['-', 2, 2], ['4', 3, 2], ['5', 4, 2], ['6', 5, 2], ['PRO', 6, 2],
    ['0', 2, 3], ['1', 3, 3], ['2', 4, 3], ['3', 5, 3], ['KEY REL', 6, 3]
  ];
  return `<div class="dsky" aria-label="DSKY del módulo lunar de Apollo, recreación 2D">
    <i class="screw tl"></i><i class="screw tr"></i><i class="screw bl"></i><i class="screw br"></i>
    <div class="dsky-top"><div class="annunciators">${lampNames.map(name => `<div class="lamp ${name ? '' : 'blank'}" data-lamp="${name}">${name || '&nbsp;'}</div>`).join('')}</div>
    <div class="display-glass"><div class="display-head"><span class="comp-light" id="comp">COMP<br>ACTY</span><div><div class="display-label">PROG</div><div class="digitline" id="d-program"></div></div></div>
      <div class="verbnoun"><div><div class="display-label">VERB</div><div class="digitline" id="d-verb"></div></div><div><div class="display-label">NOUN</div><div class="digitline" id="d-noun"></div></div></div>
      <div class="registers">${[0, 1, 2].map(i => `<div class="digitline" id="d-r${i}" aria-label="Registro ${i + 1}"></div>`).join('')}</div></div></div>
    <div class="dsky-keys" aria-label="Teclado DSKY">${keys.map(([key, col, row]) => `<button class="dsky-key ${key.length > 1 ? 'word' : ''}" data-key="${key}" style="grid-column:${col};grid-row:${row}" title="${key}">${key === 'KEY REL' ? 'KEY<br>REL' : key}</button>`).join('')}<button class="dsky-key word enter" data-key="ENTR">ENTR</button><button class="dsky-key word rset" data-key="RSET">RSET</button></div>
    <div class="plate">DISPLAY AND KEYBOARD ASSEMBLY<br>APOLLO GUIDANCE COMPUTER · BLOCK II</div></div>`;
}

export function paintDSKY(state) {
  for (const field of ['program', 'verb', 'noun']) {
    const el = document.getElementById('d-' + field);
    const blank = state.elOff || (field !== 'program' && state.blink);
    if (el) { el.innerHTML = digitHTML(blank ? '  ' : state[field]); el.setAttribute('aria-label', field + ' ' + state[field]); }
  }
  state.registers.forEach((value, i) => {
    const el = document.getElementById('d-r' + i);
    if (el) { el.innerHTML = `<span class="digit-sign">${state.elOff ? '' : state.signs[i]}</span>` + digitHTML(state.elOff ? '     ' : value); el.setAttribute('aria-label', `Registro ${i + 1}: ${state.signs[i]}${value}`); }
  });
  document.querySelectorAll('[data-lamp]').forEach(el => el.classList.toggle('on', Boolean(state.lights[el.dataset.lamp])));
  document.getElementById('comp')?.classList.toggle('on', state.comp && !state.elOff);
}

export function createTrainer() {
  let state = createDSKYState();
  let lampActive = false;
  let field = null;
  let buffer = '';
  let awaitingProgram = false;
  return {
    getState: () => state,
    reset() { state = createDSKYState(); lampActive = false; field = null; buffer = ''; awaitingProgram = false; },
    key(key) {
      if (lampActive) { state = createDSKYState(); lampActive = false; }
      if (key === 'RSET') { state.lights = {}; return null; }
      if (key === 'CLR') { buffer = ''; return null; }
      if (key === 'VERB' || key === 'NOUN') { field = key.toLowerCase(); buffer = ''; return null; }
      if (/^\d$/.test(key)) {
        buffer = (buffer + key).slice(-2);
        if (field) state[field] = buffer.padStart(2, '0');
        return null;
      }
      if (key !== 'ENTR') return null;
      if (awaitingProgram) { state.program = buffer.padStart(2, '0'); awaitingProgram = false; field = null; return { kind: 'program', value: state.program }; }
      if (state.verb === '35') {
        state.program = '88'; state.verb = '88'; state.noun = '88'; state.registers = ['88888', '88888', '88888']; state.signs = ['+', '+', '+']; state.comp = true;
        state.lights = Object.fromEntries(lampNames.filter(Boolean).map(n => [n, true]));
        lampActive = true;
        return { kind: 'command', value: '35', lampTest: true };
      }
      if (state.verb === '37') { awaitingProgram = true; buffer = ''; field = null; return { kind: 'command', value: '37' }; }
      if (['06', '16'].includes(state.verb) && state.noun === '60') return { kind: 'command', value: state.verb + 'N60' };
      state.lights['OPR ERR'] = true;
      return { kind: 'error', value: 'unsupported' };
    },
    finishLampTest() { if (lampActive) { state = createDSKYState(); lampActive = false; } }
  };
}
