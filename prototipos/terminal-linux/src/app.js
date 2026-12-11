// SPDX-License-Identifier: GPL-2.0-or-later
import { Terminal } from '../vendor/xterm/xterm.mjs';
import { MACHINE, encodeInput } from './machine.js';
import { replaceTerminal } from './terminal-session.js';
import { lessons, createTutorialState, nextLesson, previousLesson, markPracticed } from './tutorial.js';
import { mountCatalog } from './command-catalog.js';
import { mountGraphics } from './graphics.js';
import { IMAGE_EXAMPLE, PLOT_EXAMPLE } from './graphics-examples.js';
import { mountEducationalSites } from './educational-sites.js';

const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let worker;
let terminal;
let ready = false;
let state = createTutorialState();
let current = 'idle';
let webEnabled = false;
const graphics = mountGraphics(document);

const TERMINAL_OPTIONS = {
  cols: MACHINE.cols, rows: MACHINE.rows,
  fontFamily: '"Courier New", Courier, monospace', fontSize: 15,
  lineHeight: 1.12, cursorBlink: false, cursorStyle: 'block',
  scrollback: 2500, convertEol: false, allowProposedApi: false,
  screenReaderMode: true,
  theme: { background: '#07110c', foreground: '#b2fca4', cursor: '#b2fca4', cursorAccent: '#07110c', selectionBackground: '#34613b', black: '#07110c', red: '#b2fca4', green: '#b2fca4', yellow: '#b2fca4', blue: '#b2fca4', magenta: '#b2fca4', cyan: '#b2fca4', white: '#b2fca4', brightBlack: '#608b59', brightRed: '#d5ffca', brightGreen: '#d5ffca', brightYellow: '#d5ffca', brightBlue: '#d5ffca', brightMagenta: '#d5ffca', brightCyan: '#d5ffca', brightWhite: '#d5ffca' },
};

function fit() {
  const width = Math.max(570, document.querySelector('.screen-scroll').clientWidth);
  const fontSize = Math.min(16, Math.max(11, Math.floor(width / 49)));
  terminal.options.fontSize = fontSize;
  // Let xterm's own 24-row screen determine height; font metrics differ by browser.
  $('terminal').style.height = 'auto';
  $('terminal').style.minWidth = `${Math.ceil(fontSize * .61 * MACHINE.cols)}px`;
}

function createTerminal() {
  terminal = replaceTerminal(terminal, Terminal, TERMINAL_OPTIONS);
  $('terminal').replaceChildren();
  terminal.open($('terminal'));
  terminal.parser.registerOscHandler(1777, data => graphics.handleOSC(data));
  terminal.onData(send);
  terminal.onBinary(data => {
    if (ready) worker.postMessage({ type: 'input', bytes: Uint8Array.from(data, c => c.charCodeAt(0) & 255) });
  });
  fit();
}
createTerminal();
new ResizeObserver(fit).observe(document.querySelector('.screen-scroll'));

function send(text) {
  if (!ready || !worker) return;
  worker.postMessage({ type: 'input', bytes: encodeInput(text) });
}

function setStatus(kind, message) {
  current = kind;
  ready = kind === 'ready';
  graphics.setReady(ready);
  $('status-label').textContent = message;
  $('status-led').className = kind;
  $('terminal').dataset.state = kind;
  document.querySelectorAll('[data-input]').forEach(el => { el.disabled = !ready; });
  $('focus-terminal').disabled = !ready;
  $('restart').disabled = kind === 'idle';
  $('choose-network').disabled = kind === 'idle' || kind === 'loading' || kind === 'booting';
  $('educational-web').disabled = kind === 'loading' || kind === 'booting';
  $('boot-cover').hidden = ready;
  $('start').hidden = kind === 'loading' || kind === 'booting';
  $('download').hidden = kind !== 'loading';
  renderTutorial();
}

function boot() {
  if (current === 'loading' || current === 'booting') return;
  worker?.terminate();
  graphics.clear();
  createTerminal();
  state = createTutorialState();
  webEnabled = $('educational-web').checked;
  $('network-status').textContent = webEnabled ? 'WEB EDUCATIVA ACTIVADA · SÓLO GET' : 'RED DESACTIVADA';
  setStatus('loading', 'DESCARGANDO MÁQUINA…');
  $('boot-title').textContent = 'Preparando la computadora.';
  $('boot-description').textContent = 'Verificamos el núcleo de Linux, la BIOS y el emulador antes del arranque.';
  $('download-progress').value = 0;
  $('session-note').textContent = webEnabled ? 'Acceso de lectura a sitios educativos mediante la pasarela HTTPS del laboratorio.' : 'Los archivos del sistema se descargan desde este sitio. Linux no tiene acceso a Internet.';
  const machineWorker = new Worker(new URL('./linux-worker.js', import.meta.url), { type: 'module', name: 'computo-linux' });
  worker = machineWorker;
  machineWorker.onmessage = ({ data }) => {
    if (worker !== machineWorker) return;
    if (data.type === 'serial') terminal.write(data.bytes);
    if (data.type === 'download') {
      $('download-progress').value = data.percent;
      $('download-label').textContent = `${data.percent}% · ${data.label}`;
    }
    if (data.type === 'booting') {
      setStatus('booting', 'LINUX ESTÁ ARRANCANDO…');
      $('boot-cover').hidden = true;
      $('session-note').textContent = 'La consola muestra los mensajes reales del kernel. Espera a que aparezca la shell.';
    }
    if (data.type === 'ready') {
      setStatus('ready', 'LINUX REAL · CONSOLA LISTA');
      $('session-note').textContent = 'Haz clic en la pantalla y escribe. Ctrl+C interrumpe; Ctrl+L limpia. Reiniciar o recargar elimina tus archivos.';
      terminal.focus();
    }
    if (data.type === 'error') showError(data.message);
  };
  machineWorker.onerror = event => {
    if (worker === machineWorker) showError(event.message || 'No se pudo iniciar el emulador.');
  };
  machineWorker.postMessage({ type: 'boot', webEnabled });
}

function showError(message) {
  worker?.terminate(); worker = undefined;
  setStatus('error', 'NO SE PUDO ARRANCAR');
  $('boot-title').textContent = 'Intentemos de nuevo.';
  $('boot-description').textContent = message;
  $('start').textContent = 'Reintentar arranque';
  $('session-note').textContent = 'No se ha sustituido Linux por un simulador de comandos. Prueba a recargar en un navegador con WebAssembly y Web Workers.';
}

function renderTutorial() {
  const lesson = lessons[state.index];
  const practiced = state.practiced.includes(lesson.id);
  $('lesson-dots').innerHTML = lessons.map((item, i) => `<button type="button" class="${i === state.index ? 'active ' : ''}${state.practiced.includes(item.id) ? 'practiced' : ''}" aria-label="Lección ${i + 1}: ${escapeHTML(item.title)}" aria-current="${i === state.index ? 'step' : 'false'}" data-lesson="${i}"></button>`).join('');
  $('lesson-content').innerHTML = `<span class="step-count">PASO ${String(state.index + 1).padStart(2, '0')} / ${String(lessons.length).padStart(2, '0')}</span><h3>${escapeHTML(lesson.title)}</h3><p>${escapeHTML(lesson.body)}</p><pre><code>${escapeHTML(lesson.command)}</code></pre><div class="lesson-actions"><button id="run-example" ${!ready ? 'disabled' : ''}>Ejecutar en Linux</button><button id="mark-practiced">${practiced ? 'Practicado ✓' : 'Ya lo probé'}</button></div><details><summary>¿Qué está ocurriendo?</summary><p>${escapeHTML(lesson.explanation)}</p></details>${practiced ? '<p class="practiced-message">Marcaste esta lección como practicada.</p>' : ''}<div class="tutorial-navigation"><button id="previous" ${state.index === 0 ? 'disabled' : ''}>← Anterior</button><button id="next" ${state.index === lessons.length - 1 ? 'disabled' : ''}>Siguiente →</button></div>`;
  document.querySelectorAll('[data-lesson]').forEach(button => button.addEventListener('click', () => { state = { ...state, index: Number(button.dataset.lesson) }; renderTutorial(); }));
  $('previous').onclick = () => { state = previousLesson(state); renderTutorial(); };
  $('next').onclick = () => { state = nextLesson(state); renderTutorial(); };
  $('mark-practiced').onclick = () => { state = markPracticed(state); renderTutorial(); };
  $('run-example').onclick = async () => {
    const owner = worker;
    // Clear the current editable line, then send each real shell command separately.
    send('\x15');
    for (const line of lesson.command.split('\n')) {
      if (owner !== worker || !ready) break;
      send(line + '\r');
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    terminal.focus();
  };
}

$('start').onclick = boot;
$('restart').onclick = () => {
  worker?.terminate(); worker = undefined;
  current = 'idle';
  boot();
};
$('choose-network').onclick = () => {
  worker?.terminate(); worker = undefined;
  graphics.clear();
  createTerminal(); state = createTutorialState();
  setStatus('idle', 'ELIGE EL MODO DE RED');
  $('boot-title').textContent = 'La sesión anterior se descartó.';
  $('boot-description').textContent = 'Elige acceso web educativo o deja la red apagada y arranca una nueva máquina.';
  $('session-note').textContent = 'Se borraron los archivos de la sesión. El modo nuevo se aplicará al arrancar.';
  $('network-status').textContent = 'SESIÓN DETENIDA · ELIGE UN MODO';
};
$('focus-terminal').onclick = () => terminal.focus();
const auxiliary = { esc: '\x1b', tab: '\t', ctrlc: '\x03', ctrll: '\x0c' };
document.querySelectorAll('[data-input]').forEach(button => button.onclick = () => { send(auxiliary[button.dataset.input]); terminal.focus(); });
function runGraphicExample(command) {
  if (!ready) return;
  send('\x15' + command + '\r');
  terminal.focus();
}
$('graphics-run-image').onclick = () => runGraphicExample(IMAGE_EXAMPLE);
$('graphics-run-plot').onclick = () => runGraphicExample(PLOT_EXAMPLE);
window.addEventListener('pagehide', () => { worker?.terminate(); worker = undefined; graphics.clear(); });
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    $('educational-web').checked = false;
    $('network-status').textContent = 'RED DESACTIVADA';
    createTerminal(); state = createTutorialState(); setStatus('idle', 'SESIÓN FINALIZADA');
    $('boot-title').textContent = 'La sesión empieza de nuevo.';
    $('boot-description').textContent = 'La sesión anterior se descartó al salir. Arranca Linux para comenzar desde cero.';
  }
});
fetch(new URL('../vendor/assets.json', import.meta.url)).then(response => response.json()).then(assets => {
  const kernel = assets.find(asset => asset.id === 'kernel');
  if (kernel.version) $('kernel-version').textContent = kernel.version;
}).catch(() => {});
$('educational-web').checked = false;
setStatus('idle', 'LISTO PARA ARRANCAR');
mountCatalog(document);
mountEducationalSites(document);
