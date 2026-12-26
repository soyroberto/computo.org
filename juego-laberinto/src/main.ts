import { createGame, pauseGame, resumeGame, stepGame } from '../shared/engine.js';
import type { Difficulty, Direction, GameState, Inputs } from '../shared/types.js';
import { Renderer } from './render.js';

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Falta el elemento ${id}`);
  return found as T;
}
const canvas = element<HTMLCanvasElement>('game');
const menu = element('menu');
const pausePanel = element('pause-panel');
const resultPanel = element('result-panel');
const phaseNote = element('phase-note');
const helpDialog = element<HTMLDialogElement>('help-dialog');
const pauseButton = element<HTMLButtonElement>('pause-button');
const soundButton = element<HTMLButtonElement>('sound-button');
const difficultySelect = element<HTMLSelectElement>('difficulty');
const score = element('score');
const level = element('level');
const lives = element('lives');
const remaining = element('remaining');
const progressFill = element('progress-fill');
const powerStatus = element('power-status');
const mapName = element('map-name');
const renderer = new Renderer(canvas);
let state: GameState = createGame({ difficulty: 'normal', seed: 1234 });
let started = false;
let ended = false;
let inputs: Inputs = {};
let previousTime = 0;
let accumulator = 0;
let lastHud = '';
let soundOn = false;
let audio: AudioContext | null = null;
let lastBeep = 0;
const STEP = 1000 / 30;
const keyDirections: Record<string, Direction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', W: 'up', s: 'down', S: 'down', a: 'left', A: 'left', d: 'right', D: 'right',
};

function visibility(node: HTMLElement, visible: boolean): void {
  node.classList.toggle('hidden', !visible);
  node.setAttribute('aria-hidden', String(!visible));
}

function activateAudio(): void {
  if (!soundOn) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => { soundOn = false; updateSound(); });
  } catch {
    soundOn = false;
    updateSound();
    soundButton.textContent = 'Sonido no disponible';
  }
}

function updateSound(): void {
  soundButton.textContent = `Sonido: ${soundOn ? 'sí' : 'no'}`;
  soundButton.setAttribute('aria-pressed', String(soundOn));
}

function beep(type: string): void {
  if (!soundOn || !audio || audio.state !== 'running') return;
  const now = audio.currentTime;
  if (type === 'dot' && now - lastBeep < .065) return;
  lastBeep = now;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const frequency = type === 'power' ? 660 : type === 'ghost_eaten' ? 880 : type === 'life_lost' ? 130 : type === 'level' ? 780 : type === 'fruit' ? 520 : 360;
  oscillator.type = type === 'life_lost' ? 'triangle' : 'sine';
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * .65), now + .12);
  gain.gain.setValueAtTime(.045, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .13);
  oscillator.connect(gain); gain.connect(audio.destination);
  oscillator.start(now); oscillator.stop(now + .14);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
}

function startGame(): void {
  const difficulty = difficultySelect.value as Difficulty;
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  state = createGame({ difficulty, seed: random[0] });
  started = true;
  ended = false;
  inputs = {};
  accumulator = 0;
  previousTime = 0;
  lastHud = '';
  visibility(menu, false);
  visibility(pausePanel, false);
  visibility(resultPanel, false);
  pauseButton.disabled = false;
  pauseButton.textContent = 'Pausar';
  activateAudio();
  canvas.focus({ preventScroll: true });
  updateHud();
}

function pause(reason = 'Tómate un momento y vuelve al laberinto.'): void {
  if (!started || ended || state.phase === 'paused') return;
  pauseGame(state);
  inputs = {};
  accumulator = 0;
  element('pause-reason').textContent = reason;
  visibility(pausePanel, true);
  visibility(phaseNote, false);
  pauseButton.textContent = 'Continuar';
  element<HTMLButtonElement>('resume-button').focus({ preventScroll: true });
}

function resume(): void {
  if (!started || ended || state.phase !== 'paused') return;
  resumeGame(state);
  inputs = {};
  accumulator = 0;
  previousTime = 0;
  visibility(pausePanel, false);
  pauseButton.textContent = 'Pausar';
  activateAudio();
  canvas.focus({ preventScroll: true });
}

function openHelp(): void {
  if (started && !ended) pause('La partida se ha detenido mientras consultas la ayuda.');
  if (!helpDialog.open) helpDialog.showModal();
}

function closeHelp(): void {
  helpDialog.close();
  if (started && !ended) element<HTMLButtonElement>('resume-button').focus();
  else element<HTMLButtonElement>('play-button').focus();
}

function showResult(): void {
  if (ended) return;
  ended = true;
  inputs = {};
  pauseButton.disabled = true;
  visibility(phaseNote, false);
  visibility(pausePanel, false);
  visibility(resultPanel, true);
  element('result-title').textContent = state.phase === 'won' ? '¡Laberinto completado!' : 'El próximo giro será mejor';
  element('result-copy').textContent = `Llegaste al nivel ${state.level}. Los cuatro fantasmas te esperan para otra partida.`;
  element('result-score').textContent = state.score.toLocaleString('es');
  element<HTMLButtonElement>('again-button').focus({ preventScroll: true });
}

function updateHud(): void {
  const count = state.totalDots - state.eatenDots;
  const power = Math.ceil(state.powerRemainingMs / 1000);
  const key = `${state.score}:${state.level}:${state.lives}:${count}:${power}:${state.map.id}`;
  if (key === lastHud) return;
  lastHud = key;
  score.textContent = String(state.score).padStart(6, '0');
  level.textContent = String(state.level).padStart(2, '0');
  lives.textContent = `${state.lives} ◆`;
  lives.setAttribute('aria-label', `${state.lives} vidas`);
  remaining.textContent = String(count);
  progressFill.style.width = `${state.totalDots ? 100 * state.eatenDots / state.totalDots : 0}%`;
  powerStatus.textContent = power > 0 ? `Poder activo · ${power} s para capturar` : 'Busca los cuatro poderes del mapa.';
  powerStatus.classList.toggle('active', power > 0);
  mapName.textContent = `${state.map.name} · nivel ${state.level}`;
}

function updatePhase(): void {
  if (!started || ended || state.phase === 'paused') return;
  if (state.phase === 'game_over' || state.phase === 'won') { showResult(); return; }
  const note = state.phase === 'countdown' ? `Prepárate · ${Math.max(1, Math.ceil(state.phaseMs / 1000))}` : state.phase === 'respawn' ? 'Una vida, otro camino.' : state.phase === 'level_clear' ? '¡Nivel completado!' : '';
  if (note) phaseNote.textContent = note;
  visibility(phaseNote, Boolean(note));
}

function frame(time: number): void {
  if (!previousTime) previousTime = time;
  const elapsed = Math.min(time - previousTime, 100);
  previousTime = time;
  if (started && !ended && state.phase !== 'paused' && !document.hidden) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepGame(state, inputs, STEP);
      for (const event of state.events) beep(event.type);
      accumulator -= STEP;
      if (state.phase === 'game_over' || state.phase === 'won') { accumulator = 0; break; }
    }
  } else accumulator = 0;
  renderer.render(state);
  updateHud();
  updatePhase();
  requestAnimationFrame(frame);
}

document.addEventListener('keydown', (event) => {
  if (helpDialog.open) return;
  const target = event.target as HTMLElement | null;
  if (target?.matches('input, select, textarea')) return;
  if (event.key === 'm' || event.key === 'M') {
    if (!event.repeat) { soundOn = !soundOn; updateSound(); activateAudio(); }
    return;
  }
  if ((event.key === 'p' || event.key === 'P' || event.key === 'Escape') && started && !ended) {
    event.preventDefault();
    if (!event.repeat) { if (state.phase === 'paused') resume(); else pause(); }
    return;
  }
  const direction = keyDirections[event.key];
  if (direction && document.activeElement === canvas && started && !ended && state.phase !== 'paused') {
    event.preventDefault();
    if (!event.repeat) inputs.miga = direction;
  }
});
window.addEventListener('blur', () => { inputs = {}; pause('Cambiaste de ventana. La partida no avanza hasta que decidas continuar.'); });
document.addEventListener('visibilitychange', () => {
  previousTime = 0;
  accumulator = 0;
  if (document.hidden) pause('Cambiaste de pestaña. Tus vidas y los poderes quedan en pausa.');
});
function focusActiveGame(): void {
  if (started && !ended && state.phase !== 'paused' && !helpDialog.open) {
    canvas.focus({ preventScroll: true });
  }
}
canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
element('play-button').addEventListener('click', startGame);
element('again-button').addEventListener('click', startGame);
element('pause-restart').addEventListener('click', startGame);
element('resume-button').addEventListener('click', resume);
pauseButton.addEventListener('click', () => state.phase === 'paused' ? resume() : pause());
soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  updateSound();
  activateAudio();
  focusActiveGame();
});
element('help-button').addEventListener('click', openHelp);
element('close-help').addEventListener('click', closeHelp);
element('help-done').addEventListener('click', closeHelp);
element('menu-button').addEventListener('click', () => {
  started = false; ended = false; inputs = {}; accumulator = 0;
  visibility(resultPanel, false); visibility(menu, true); visibility(phaseNote, false);
  pauseButton.disabled = true;
  element<HTMLButtonElement>('play-button').focus();
});
const fullscreenButton = element<HTMLButtonElement>('fullscreen-button');
if (!document.fullscreenEnabled) { fullscreenButton.disabled = true; fullscreenButton.textContent = 'Vista normal'; }
fullscreenButton.addEventListener('click', () => {
  const shell = element('board-shell');
  const promise = document.fullscreenElement ? document.exitFullscreen() : shell.requestFullscreen();
  focusActiveGame();
  void promise.then(focusActiveGame).catch(() => { fullscreenButton.textContent = 'No se pudo ampliar'; });
});
updateHud();
requestAnimationFrame(frame);
