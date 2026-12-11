// SPDX-License-Identifier: GPL-2.0-or-later
import { createDSKYState, decodeChannel, instrumentHTML, paintDSKY, createTrainer } from './dsky.js';
import { createFlight, stepFlight } from './flight.js';
import { apolloLessons, soyuzLessons, lessonSatisfied } from './tutorial.js';
import { createNeptunState, stepNeptun, setMode, setChannelFault, commandNeptun } from './neptun-model.js';
import { createAGCInput } from './agc-input.js';

const $ = id => document.getElementById(id);
const app = $('app');
let mission = 'apollo';
let mode = 'real';
let section = 'workbench';
let dsky = createDSKYState();
let trainer = createTrainer();
let flight = createFlight();
let soyuz = createNeptunState();
let engine = null;
let agcInput = null;
let pendingConfirmation = null;
let engineError = '';
let engineReady = false;
let cpuPaused = false;
let lastFrame = performance.now();
let paintTime = 0;
let step = 0;
let achieved = false;
let tutorialOpen = true;
let commandText = '';
let observerField = null;
let observerDigits = '';
let observerVerb = '';
let observerAwaitProgram = false;
let log = [{ time: '00:00', message: 'Laboratorio iniciado. Selecciona una misión y sigue el tutorial.' }];
let lampTimer = null;
let lastFlightStatus = '';
let lastSoyuzMessage = '';

function esc(text) { return String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function format(value, digits = 0) { return Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : '—'; }
function addLog(message) {
  const t = Math.floor(mission === 'apollo' ? mode === 'real' ? (engine?.getState().elapsedMilliseconds ?? 0) / 1000 : flight.time : soyuz.elapsed);
  log = [{ time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, message }, ...log].slice(0, 40);
  paintLog();
}
function event(kind, value) {
  const lesson = lessons()[step];
  if (!achieved && lessonSatisfied(lesson, { kind, value })) { achieved = true; paintTutorial(); }
}
function lessons() { return mission === 'apollo' ? apolloLessons : soyuzLessons; }
function missionHeader() {
  return `<section class="intro"><div><p class="eyebrow">EXPLORAR · OPERAR · COMPRENDER</p><h1>La computadora, en tus manos.</h1></div><p>Aprende el lenguaje de los instrumentos que llevaron el cálculo al espacio. Una tecla a la vez.</p></section>
  <div class="missionbar"><div class="missiontabs"><button class="missiontab ${mission === 'apollo' ? 'selected' : ''}" data-mission="apollo">Apollo 11 <small>1969 · DSKY</small></button><button class="missiontab ${mission === 'soyuz' ? 'selected' : ''}" data-mission="soyuz">Soyuz T-2 <small>1980 · NEPTUN</small></button></div><div class="missionmeta">${mission === 'apollo' ? 'MÓDULO LUNAR · EAGLE / LM-5' : 'APROXIMACIÓN · SOYUZ-T / ARGON-16'}</div></div>`;
}
function tutorialHTML() {
  return `<aside class="sidebar"><div class="side-title">Tu guía de operaciones <button id="toggle-tutorial" class="btn small">${tutorialOpen ? 'Ocultar' : 'Mostrar'}</button></div><div id="tutorial-content"></div><details class="learn-note"><summary>Teclado y accesibilidad</summary><p class="keyboard-hint">En Apollo usa <kbd>V</kbd> para VERB, <kbd>N</kbd> para NOUN, cifras y <kbd>Enter</kbd>. <kbd>R</kbd> restablece alarmas; <kbd>C</kbd> borra; <kbd>P</kbd> es PRO; <kbd>K</kbd> libera teclado. Tab permite recorrer todos los botones.</p></details><p class="hint">Las ayudas están fuera del panel histórico. Puedes ocultarlas y practicar sin instrucciones.</p></aside>`;
}
function apolloHTML() {
  return `<section class="instrument-stage"><div class="instrument-heading"><strong>DISPLAY & KEYBOARD</strong><span class="mode-chip" id="engine-badge">CARGANDO CPU…</span></div><div class="mode-switch" aria-label="Motor de simulación"><button id="real-mode" data-mode="real" class="${mode === 'real' ? 'active' : ''}">CPU histórica</button><button data-mode="trainer" class="${mode === 'trainer' ? 'active' : ''}">Práctica de teclado</button><button id="flight-mode" data-mode="flight" class="${mode === 'flight' ? 'active' : ''}">Vuelo docente</button></div>
  <div class="console-wrap">${instrumentHTML()}<div class="console-caption"><span>RÓTULOS ORIGINALES · INTERFAZ 2D</span><span>AGC BLOCK II</span></div></div><div class="command-strip"><small>Últimas teclas · V = VERB / E = ENTR</small><code id="command-output">Esperando entrada…</code></div><p class="status-message" id="status-message" role="status">Conectando con la CPU histórica…</p><div class="button-row"><button class="btn" id="cpu-pause">Pausar CPU</button><button class="btn" id="cpu-reset">Reiniciar CPU</button></div>
  <details class="inside-panel" id="io-details"><summary>Ver canales de entrada / salida</summary><p>La CPU recibe el teclado por el canal <code>015</code> octal. Las palabras del canal <code>010</code> seleccionan relés de cifras y luces. Esta vista muestra las últimas palabras recibidas.</p><code id="io-view">Sin salida todavía.</code></details></section>`;
}
function soyuzHTML() {
  const cells = count => Array.from({ length: count }, () => '<i></i>').join('');
  return `<section class="instrument-stage"><div class="instrument-heading"><strong>НЕПТУН · NEPTUN</strong><span class="mode-chip">MODELO EDUCATIVO · NO EMULADO</span></div><div class="notice">Esquema de distribución basado en Neptun de Soyuz-T, no réplica exacta de T-2. Los mandos y rótulos rusos del ejercicio son adaptaciones didácticas.</div><div class="console-wrap"><div class="neptun-historical" role="img" aria-label="Esquema del panel Neptun: grupos de indicadores a izquierda y derecha, instrumento circular derecho y abertura inferior central"><div class="neptun-surface"><div class="mini-bank bank-a">${cells(12)}</div><div class="mini-bank bank-b">${cells(20)}</div><div class="central-window"></div><div class="mini-bank bank-c">${cells(14)}</div><div class="attitude-ball"></div><div class="mini-bank bank-d">${cells(24)}</div><div class="mini-bank bank-e">${cells(24)}</div><div class="panel-notch"></div></div></div><div class="console-caption"><span>ESQUEMA HISTÓRICO · SIN FUNCIONES ATRIBUIDAS</span><span>SOYUZ-T</span></div></div><section class="inside-panel"><h3>Simulación educativa · aproximación 1D</h3><div class="educational-readout"><span>Distancia <strong id="n-distance">1000.0</strong> m</span><span>Velocidad <strong id="n-speed">1.00</strong> m/s</span><span id="n-mode">AUTO</span><span id="n-status">PAUSA</span></div><div class="neptun-buttonbank"><button id="soyuz-auto" class="neptun-button" data-soyuzmode="auto">АВТО<small>Automático</small></button><button id="soyuz-manual" class="neptun-button" data-soyuzmode="manual">РУЧНОЙ<small>Manual</small></button><button id="soyuz-brake" class="neptun-button" data-soyuzcommand="brake">ТОРМ.<small>Frenar</small></button><button class="neptun-button" data-soyuzcommand="approach">СБЛИЖ.<small>Aproximar</small></button><button class="neptun-button" data-soyuzcommand="hold">ПАУЗА<small>Pausar</small></button><button id="soyuz-run" class="neptun-button">ПУСК<small>Iniciar / pausar</small></button><button id="soyuz-reset" class="neptun-button">СБРОС<small>Reiniciar</small></button><button id="soyuz-help" class="neptun-button">ИНФО<small>Ayuda</small></button></div><p class="small-note">Estos botones están fuera del esquema histórico. «Pausa» congela el simulador, no frena físicamente la nave.</p></section><section class="inside-panel"><h3>Dentro de Argon · experimento triplex</h3><div class="channel-grid">${[0, 1, 2].map((_, i) => `<div class="channel-card" id="channel-${i}"><small>CANAL ${'ABC'[i]}</small><strong id="channel-value-${i}">0.00</strong><small id="channel-status-${i}">ACUERDO</small></div>`).join('')}</div><div class="fault-row">${[0, 1, 2].map((_, i) => `<label><input type="checkbox" id="fault-${i}" data-fault="${i}"> Sesgo ${'ABC'[i]}</label>`).join('')}</div><p id="vote-result">Votación 2 de 3 disponible.</p><p class="small-note">Dos de tres tolera una discrepancia aislada; un error común puede afectar a los tres. Los sesgos no reconstruyen el incidente de T-2.</p></section></section>`;
}
function telemetryHTML() {
  return `<aside class="rightbar"><div class="side-title">${mission === 'apollo' ? 'Entorno de vuelo docente' : 'Telemetría del ejercicio'}<span>TIEMPO REAL</span></div><div class="metric-card"><div class="metric-grid"><div class="metric"><small id="metric-label-a">Altitud</small><strong id="metric-a">120<em>m</em></strong></div><div class="metric"><small id="metric-label-b">Vel. vertical</small><strong id="metric-b">−7.0<em>m/s</em></strong></div><div class="metric"><small id="metric-label-c">Combustible</small><strong id="metric-c">900<em>kg</em></strong></div><div class="metric"><small id="metric-label-d">Tiempo</small><strong id="metric-d">00:00</strong></div></div><canvas class="scene" id="scene" width="540" height="330" aria-label="Vista esquemática del entorno de vuelo"></canvas><div id="flight-controls">${mission === 'apollo' ? `<div class="controls"><div><label class="control-label" for="throttle">Empuje <span id="throttle-value">32%</span></label><input id="throttle" type="range" min="0" max="100" value="32"></div><div><label class="control-label" for="pitch">Inclinación <span id="pitch-value">0°</span></label><input id="pitch" type="range" min="-25" max="25" value="0"></div><label class="check-label"><input id="autopilot" type="checkbox"> Asistencia docente</label><div class="button-row"><button class="btn primary" id="flight-run">Iniciar descenso</button><button class="btn" id="flight-reset">Reiniciar</button></div></div><p class="small-note">Dinámica simplificada propia. No controlada por Luminary. Inicio a 120 m de altura; posición lateral y velocidades ilustrativas.</p>` : `<div class="button-row"><button class="btn primary" id="soyuz-run-right">Iniciar aproximación</button><button class="btn" id="soyuz-reset-right">Reiniciar</button></div><p class="small-note">Modelo 1D de distancia y velocidad relativa. No simula órbitas, Igla ni todas las funciones de la nave.</p>`}</div></div><div class="log-box"><div class="side-title">Bitácora <button class="btn small" id="export-log">Exportar</button></div><ul class="log-list" id="log-list" aria-live="polite"></ul></div></aside>`;
}
function architectureHTML() {
  return `<section class="architecture" id="architecture"><p class="eyebrow">DEL CÁLCULO AL MOVIMIENTO</p><h2>¿Cómo se conecta el AGC a una nave?</h2><p>El DSKY introduce órdenes y muestra resultados. Para que Luminary gobierne un aterrizaje, el emulador debe recibir las mismas señales que sus sensores y emitir órdenes que un modelo físico convierta en movimiento. No basta con cambiar las cifras de la pantalla.</p><div class="pipeline"><div class="node"><strong>Dinámica</strong><small>Posición, velocidad y masa</small></div><span class="arrow">→</span><div class="node pending"><strong>Sensores</strong><small>IMU · PIPA/CDU · radar</small></div><span class="arrow">→</span><div class="node"><strong>AGC + Luminary</strong><small>CPU e imagen histórica</small></div><span class="arrow">→</span><div class="node pending"><strong>Actuadores</strong><small>Motor de descenso · RCS</small></div><span class="arrow">↺</span></div><div class="fidelity-grid"><article><h3>Implementado en este prototipo</h3><p>Teclado y decodificación de canales DSKY, tutorial, bitácora y controles del entorno docente. La etiqueta del panel indica si la CPU histórica está cargada. El vuelo docente y el ejercicio de Soyuz funcionan con sus propios modelos.</p></article><article><h3>Para un alunizaje cerrado con Luminary</h3><p>Sincronizar un paso físico fijo con los ciclos de CPU. Inicializar época, vector de estado, orientación y parámetros de misión. Convertir fuerzas y ángulos en pulsos y contadores de sensores con unidades verificadas.</p></article><article><h3>Validación que falta para esa fidelidad</h3><p>Modelar las señales y temporización de radar, motor y controles de cabina. Ensayar P63/P64/P66 con listas de comprobación y contrastar telemetría con documentación. Hasta entonces, el vuelo no se presenta como gobernado por el AGC.</p></article></div><p><a href="https://www.ibiblio.org/apollo/" target="_blank" rel="noopener">Virtual AGC</a> documenta la CPU y sus componentes. Para una nave completa, su integración con <a href="https://github.com/orbiternassp/NASSP" target="_blank" rel="noopener">NASSP</a> es una referencia de arquitectura, no una dependencia de este ejercicio.</p></section>`;
}
function sourcesHTML() {
  return `<section class="sources" id="sources"><p class="eyebrow">QUÉ ES HISTÓRICO · QUÉ ES DIDÁCTICO</p><h2>La fidelidad también se explica.</h2><details open><summary>Apollo 11 · panel, CPU y entorno</summary><p>El DSKY reproduce la organización de campos y teclado de Block II. La CPU real utiliza Virtual AGC y una imagen Luminary de Apollo 11 cuando la carga se confirma. El modo de práctica solo reproduce algunas órdenes para aprender. El vuelo y su asistencia son modelos docentes separados: no ejecutan un descenso histórico ni provocan las alarmas reales de 1969.</p><div class="source-links"><a href="https://www.ibiblio.org/apollo/" target="_blank" rel="noopener">Virtual AGC · emulación, documentación y programas</a><a href="https://www.ibiblio.org/apollo/Luminary.html" target="_blank" rel="noopener">Versiones históricas de Luminary</a><a href="https://www.ibiblio.org/apollo/Documents/R-700.pdf" target="_blank" rel="noopener">MIT · R-700, subsistema de cómputo</a><a href="https://airandspace.si.edu/collection-objects/keyboard-display-dsky-apollo-guidance-computer/nasm_A19730053000" target="_blank" rel="noopener">Smithsonian · instrumento DSKY</a></div></details><details><summary>Soyuz-T · Neptun y redundancia</summary><p>La referencia de Neptun documenta el panel para Soyuz-T. Esta interfaz no se presenta como réplica exacta de una revisión de T-2. Se conserva una estética instrumental, con pantallas y mandos adaptados. La aproximación 1D y la inyección de fallos son experimentos educativos. No se ejecuta código original Argon-16.</p><div class="source-links"><a href="https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm" target="_blank" rel="noopener">Yurii Tiapchenko · Neptun para Soyuz-T</a><a href="https://www.computer-museum.ru/english/argon16.htm" target="_blank" rel="noopener">Museo de Computación · Argon-16</a><a href="https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part1.pdf" target="_blank" rel="noopener">NASA · historia de Soyuz y misión T-2</a></div></details><details><summary>Autorías y licencias</summary><p>Virtual AGC es software libre; sus avisos, fuentes y licencia se conservan en el paquete. La interfaz educativa, los tutoriales y el personaje de Roberto son materiales originales preparados para computo.org. Las fotografías de referencia no se incorporan como fondos de los instrumentos. Consulta el README y las licencias incluidas antes de redistribuir el paquete.</p><a href="./README.md">Leer documentación técnica y de uso</a></details></section>`;
}
function render() {
  app.innerHTML = missionHeader() + `<section class="workbench" id="workbench">${tutorialHTML()}${mission === 'apollo' ? apolloHTML() : soyuzHTML()}${telemetryHTML()}</section><div class="below-strip"><span><strong>Aprende operando.</strong> Los botones del panel responden al ratón, al tacto y al teclado.</span><span>Fidelidad explícita · Sin cuentas · Sin telemetría personal</span></div>` + architectureHTML() + sourcesHTML();
  bind(); paintTutorial(); paintAll(); applyHighlights();
  if (section !== 'workbench') $(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function paintTutorial() {
  const container = $('tutorial-content');
  if (!container) return;
  const lesson = lessons()[step];
  container.classList.toggle('hidden', !tutorialOpen);
  container.innerHTML = `<div class="tutorial-card"><div class="guide-top"><img src="./assets/roberto.png" alt="Roberto, tu guía"><div><strong>Roberto te acompaña</strong><small>${mission === 'apollo' ? 'OPERAR EL DSKY' : 'EXPLORAR NEPTUN'}</small></div></div><div class="progress"><div style="width:${(step + (achieved ? 1 : 0)) / lessons().length * 100}%"></div></div><span class="step-count">PASO ${String(step + 1).padStart(2, '0')} / ${String(lessons().length).padStart(2, '0')}</span><h2>${esc(lesson.title)}</h2><p>${esc(lesson.body)}</p><div class="action-box">${esc(lesson.action)}</div><details class="learn-note"><summary>¿Qué está ocurriendo?</summary><p>${esc(lesson.explanation)}</p></details>${achieved ? '<div class="toast-success">Acción completada. Puedes continuar.</div>' : ''}<div class="tutorial-buttons"><button class="btn" id="previous-step" ${step === 0 ? 'disabled' : ''}>Anterior</button><button class="btn primary" id="next-step">${step === lessons().length - 1 ? 'Repetir' : achieved ? 'Continuar →' : 'Explorar →'}</button></div><p class="small-note">Puedes avanzar para leer sin completar la acción. El indicador verde solo aparece cuando realizas el paso.</p></div>`;
  $('previous-step')?.addEventListener('click', () => { step = Math.max(0, step - 1); achieved = false; paintTutorial(); });
  $('next-step')?.addEventListener('click', () => { step = (step + 1) % lessons().length; achieved = false; paintTutorial(); });
  applyHighlights();
}
function applyHighlights() {
  document.querySelectorAll('.tutorial-target').forEach(el => el.classList.remove('tutorial-target'));
  if (!tutorialOpen) return;
  lessons()[step].highlight.forEach(key => {
    const el = $(key) ?? [...document.querySelectorAll('[data-key]')].find(el => el.dataset.key === key);
    el?.classList.add('tutorial-target');
  });
}
function paintLog() {
  if ($('log-list')) $('log-list').innerHTML = log.slice(0, 12).map(item => `<li><time>${esc(item.time)}</time><span>${esc(item.message)}</span></li>`).join('');
}
function flightDisplay() {
  const signed = n => `${n < 0 ? '-' : '+'}${Math.min(99999, Math.abs(Math.round(n))).toString().padStart(5, '0')}`;
  return { ...createDSKYState(), program: flight.status === 'ready' ? '00' : '66', verb: '16', noun: '60', registers: [signed(flight.vx).slice(1), signed(flight.vy).slice(1), signed(flight.h).slice(1)], signs: [flight.vx < 0 ? '-' : '+', flight.vy < 0 ? '-' : '+', '+'], comp: flight.running, lights: { ALT: flight.h < 15, VEL: Math.abs(flight.vy) > 5 } };
}
function paintAll() {
  if (mission === 'apollo') {
    const display = mode === 'real' ? dsky : mode === 'flight' ? flightDisplay() : trainer.getState();
    paintDSKY(display);
    if (pendingConfirmation === '35' && display.program === '88' && display.registers.every(r => r === '88888')) { event('command', '35'); pendingConfirmation = null; }
    if (pendingConfirmation === '00' && display.program === '00' && (mode !== 'real' || agcInput?.pending === 0)) { event('program', '00'); pendingConfirmation = null; }
    const badge = $('engine-badge');
    if (badge) badge.textContent = mode === 'real' ? engineReady ? 'CPU REAL · LUMINARY 099' : engineError ? 'CPU NO DISPONIBLE' : 'CARGANDO CPU…' : mode === 'flight' ? 'DINÁMICA DOCENTE · NO AGC' : 'TECLADO DOCENTE · NO CPU';
    if ($('command-output')) $('command-output').textContent = commandText || 'Esperando entrada…';
    if ($('status-message')) $('status-message').textContent = mode === 'real' ? engineReady ? `Virtual AGC ejecuta Luminary. ${cpuPaused ? 'CPU pausada.' : 'Pulsa VERB 3 5 ENTR para probar las lámparas.'}` : engineError ? `No se pudo cargar la CPU: ${engineError}. Puedes usar «Práctica de teclado» y el vuelo docente.` : 'Descargando e inicializando la imagen de memoria histórica…' : mode === 'flight' ? 'Registros del ejercicio: R1 = velocidad lateral, R2 = velocidad vertical, R3 = altura; cifras redondeadas en unidades SI. P66 es una referencia visual, no su ejecución.' : 'Práctica independiente: V35E y V37E00E. Las demás órdenes no están implementadas en este modo.';
    if ($('io-view')) $('io-view').textContent = Object.entries(dsky.channels).map(([k, v]) => `${Number(k).toString(8).padStart(3, '0')}: ${Number(v).toString(8).padStart(5, '0')}`).join(' · ') || 'Sin salida todavía.';
    if ($('cpu-pause')) { $('cpu-pause').textContent = cpuPaused ? 'Reanudar CPU' : 'Pausar CPU'; $('cpu-pause').disabled = mode !== 'real' || !engineReady; }
    if ($('cpu-reset')) $('cpu-reset').disabled = mode !== 'real' || !engineReady;
    $('metric-a').innerHTML = `${format(flight.h)}<em>m</em>`;
    $('metric-b').innerHTML = `${format(flight.vy, 1)}<em>m/s</em>`;
    $('metric-c').innerHTML = `${format(flight.fuel)}<em>kg</em>`;
    $('metric-d').textContent = `${String(Math.floor(flight.time / 60)).padStart(2, '0')}:${String(Math.floor(flight.time % 60)).padStart(2, '0')}`;
    $('throttle-value').textContent = `${Math.round(flight.throttle * 100)}%`;
    $('pitch-value').textContent = `${format(flight.pitch, 1)}°`;
    $('autopilot').checked = flight.auto;
    if (document.activeElement !== $('throttle')) $('throttle').value = String(flight.throttle * 100);
    if (document.activeElement !== $('pitch')) $('pitch').value = String(flight.pitch);
    $('flight-run').textContent = flight.running ? 'Pausar descenso' : ['landed', 'crashed'].includes(flight.status) ? 'Ejercicio terminado' : flight.time ? 'Reanudar descenso' : 'Iniciar descenso';
    $('flight-run').disabled = ['landed', 'crashed'].includes(flight.status);
  } else paintSoyuz();
  drawScene(); paintLog();
}
function normalizedSoyuz() {
  return { distance: soyuz.distance, speed: soyuz.velocity, mode: soyuz.mode, running: soyuz.status === 'enmarcha', status: soyuz.status, channels: soyuz.channels, vote: soyuz.vote };
}
function paintSoyuz() {
  const n = normalizedSoyuz();
  $('n-distance').textContent = format(n.distance, 1);
  $('n-speed').textContent = format(n.speed, 2);
  $('n-mode').textContent = n.mode === 'auto' ? 'АВТОМАТ · AUTO' : 'РУЧНОЙ · MANUAL';
  const statusNames = { pausado: 'ПАУЗА · PAUSA', enmarcha: 'В РАБОТЕ · EN MARCHA', acoplado: 'СОСТЫКОВАНО · CONTACTO', abortado: 'ПРЕРВАНО · ABORTADO' };
  $('n-status').textContent = statusNames[n.status] ?? n.status;
  document.querySelectorAll('[data-soyuzmode]').forEach(el => el.classList.toggle('active', el.dataset.soyuzmode === n.mode));
  $('metric-label-a').textContent = 'Distancia'; $('metric-label-b').textContent = 'Vel. acercamiento'; $('metric-label-c').textContent = 'Margen de frenado';
  $('metric-a').innerHTML = `${format(n.distance, 1)}<em>m</em>`;
  $('metric-b').innerHTML = `${format(n.speed, 2)}<em>m/s</em>`;
  $('metric-c').innerHTML = `${format(soyuz.margin, 1)}<em>m</em>`;
  $('metric-d').textContent = `${format(soyuz.elapsed)} s`;
  n.channels.forEach((channel, i) => {
    if (i > 2) return;
    const fault = channel.faultEnabled;
    const value = channel.value;
    $('channel-value-' + i).textContent = format(value, 3);
    $('channel-status-' + i).textContent = `${fault ? 'SESGO · ' : ''}${channel.voted ? 'SELECCIONADO' : 'NO SELECCIONADO'}`;
    $('channel-' + i).classList.toggle('fault', fault);
    $('fault-' + i).checked = fault;
  });
  const agreement = n.vote.count === 3 ? '3 coinciden' : n.vote.valid ? '2 coinciden' : 'Sin mayoría';
  const source = soyuz.result.source === 'vote' ? 'mayoría' : soyuz.result.source === 'manual' ? 'manual' : 'en pausa';
  $('vote-result').textContent = (!n.vote.valid ? `Sin mayoría. ${n.mode === 'auto' ? 'Auto pausado: selecciona Manual y luego Frenar o Aproximar.' : 'Mando manual disponible; el voto sigue sin acuerdo.'}` : `${agreement}. Valor votado: ${format(n.vote.value, 3)} m/s².`) + ` Aplicado: ${format(soyuz.result.applied, 3)} m/s² (${source}).`;
  $('soyuz-run-right').textContent = n.running ? 'Pausar aproximación' : 'Iniciar / reanudar';
  $('soyuz-run-right').disabled = ['acoplado', 'abortado'].includes(n.status);
}
function drawScene() {
  const canvas = $('scene'); if (!canvas) return;
  const c = canvas.getContext('2d'); const w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h); c.fillStyle = '#182b30'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#9bac9d'; [[22, 40], [90, 70], [215, 30], [325, 55], [400, 20], [510, 90], [465, 170], [135, 135]].forEach(([x, y]) => c.fillRect(x, y, 2, 2));
  c.font = '14px monospace'; c.fillStyle = '#9cae9e'; c.fillText(mission === 'apollo' ? 'VISTA DOCENTE · NO A ESCALA' : 'APROXIMACIÓN 1D · ILUSTRATIVA', 18, 25);
  if (mission === 'apollo') {
    c.fillStyle = '#6b766e'; c.beginPath(); c.moveTo(0, h - 45); [[0, h - 50], [70, h - 62], [130, h - 47], [230, h - 55], [290, h - 45], [400, h - 58], [540, h - 45]].forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.setLineDash([4, 5]); c.strokeStyle = '#709487'; c.beginPath(); c.moveTo(w / 2, 45); c.lineTo(w / 2, h - 45); c.stroke(); c.setLineDash([]);
    const x = w / 2 + Math.max(-200, Math.min(200, flight.x)) * 0.9;
    const y = h - 67 - Math.min(150, flight.h) * 1.3;
    c.save(); c.translate(x, y); c.rotate(flight.pitch * Math.PI / 180); c.fillStyle = '#dfc28a'; c.fillRect(-17, -19, 34, 24); c.fillStyle = '#b1c7bc'; c.fillRect(-13, -31, 26, 13); c.strokeStyle = '#e4d4a8'; c.lineWidth = 3; c.beginPath(); c.moveTo(-15, 3); c.lineTo(-27, 16); c.lineTo(-33, 16); c.moveTo(15, 3); c.lineTo(27, 16); c.lineTo(33, 16); c.stroke();
    if (flight.running && flight.fuel > 0 && flight.throttle > 0.02) { c.fillStyle = '#efb36a'; c.beginPath(); c.moveTo(-8, 6); c.lineTo(0, 14 + flight.throttle * 40); c.lineTo(8, 6); c.fill(); } c.restore();
    if (['landed', 'crashed'].includes(flight.status)) { c.fillStyle = flight.status === 'landed' ? '#b8edbe' : '#f0bb82'; c.font = '18px monospace'; c.fillText(flight.status === 'landed' ? 'CONTACTO SUAVE' : 'IMPACTO · REINICIA', 18, h - 12); }
  } else {
    const n = normalizedSoyuz(); const x = 60 + (1 - Math.min(1, n.distance / 1000)) * 310;
    c.strokeStyle = '#8faaa0'; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(35, 165); c.lineTo(w - 40, 165); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#a1b9b0'; c.fillRect(w - 100, 135, 60, 60); c.fillStyle = '#7897a4'; c.fillRect(w - 145, 95, 24, 140); c.fillRect(w - 20, 95, 15, 140);
    c.fillStyle = '#d4d4bb'; c.beginPath(); c.ellipse(x, 165, 25, 17, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - 33, 153, 12, 24); c.fillStyle = '#7897a4'; c.fillRect(x - 15, 118, 12, 25); c.fillRect(x - 15, 188, 12, 25);
    c.fillStyle = '#bdd9c5'; c.font = '15px monospace'; c.fillText(`${format(n.distance, 1)} m`, 18, h - 25);
  }
}
function observeKey(key) {
  event('key', key);
  commandText = (commandText + ' ' + (key === 'VERB' ? 'V' : key === 'NOUN' ? 'N' : key === 'ENTR' ? 'E' : key)).trim().slice(-90);
  if (key === 'VERB' || key === 'NOUN') { observerField = key; observerDigits = ''; observerVerb = ''; if (key === 'VERB') observerAwaitProgram = false; }
  else if (/^\d$/.test(key)) observerDigits = (observerDigits + key).slice(-2);
  else if (key === 'CLR') observerDigits = '';
  else if (key === 'ENTR') {
    if (observerAwaitProgram) { if (observerDigits === '00') pendingConfirmation = '00'; observerAwaitProgram = false; }
    else {
      if (observerField === 'VERB') observerVerb = observerDigits.padStart(2, '0');
      if (observerVerb === '35') pendingConfirmation = '35';
      if (observerVerb === '37') { observerAwaitProgram = true; observerDigits = ''; }
    }
    observerField = null; observerVerb = '';
    addLog(`Teclado: ${commandText.slice(-35)}${mode === 'real' ? ' → CPU real' : ' → modelo docente'}`);
  }
}
function pressKey(key) {
  if (mission !== 'apollo') return;
  const button = [...document.querySelectorAll('[data-key]')].find(el => el.dataset.key === key);
  button?.classList.add('pressed'); setTimeout(() => button?.classList.remove('pressed'), 100);
  if (mode === 'flight') { addLog('Los registros de vuelo son docentes. Usa los controles de empuje; para órdenes cambia de modo.'); return; }
  if (mode === 'real') {
    if (!engineReady) { addLog('CPU todavía no disponible; puedes practicar en el modo de teclado.'); return; }
    if (cpuPaused) { addLog('Reanuda la CPU antes de enviar teclas.'); return; }
    try {
      if (!agcInput.key(key)) { addLog('Cola de teclado llena. Espera unos segundos.'); return; }
    } catch (error) { addLog(`Entrada no aceptada por CPU: ${error.message}`); return; }
  } else {
    const result = trainer.key(key);
    if (result?.lampTest) { clearTimeout(lampTimer); lampTimer = setTimeout(() => { trainer.finishLampTest(); paintAll(); }, 4500); }
    if (result?.kind === 'error') addLog('Práctica: orden no implementada. Usa V35E o V37E00E.');
  }
  observeKey(key); paintAll();
}
function selectMode(value) {
  if (value === mode) return;
  mode = value; observerField = null; observerAwaitProgram = false; pendingConfirmation = null; commandText = ''; agcInput?.reset();
  if (mode !== 'flight') flight.running = false;
  event('mode', value); addLog(`Modo: ${value === 'real' ? 'CPU histórica' : value === 'trainer' ? 'práctica de teclado' : 'vuelo docente separado del AGC'}.`); render();
}
function toggleFlight() {
  if (mode !== 'flight') selectMode('flight');
  if (['landed', 'crashed'].includes(flight.status)) return;
  flight.running = !flight.running;
  if (flight.running) { if (flight.auto) event('flight', 'assisted-running'); addLog('Descenso docente en marcha.'); } else addLog('Vuelo docente pausado.');
  paintAll();
}
function mutateSoyuz(fn) { const result = fn(); if (result && typeof result === 'object') soyuz = result; }
function soyuzMode(value) { mutateSoyuz(() => setMode(soyuz, value)); event('soyuz-mode', value); addLog(`Soyuz: modo ${value === 'auto' ? 'automático' : 'manual'} del ejercicio.`); paintAll(); }
function soyuzCommand(value) { mutateSoyuz(() => commandNeptun(soyuz, value)); if (soyuz.mode === 'manual' && soyuz.channels[0].faultEnabled && soyuz.channels[1].faultEnabled && value === 'brake' && soyuz.status === 'enmarcha') event('supervision', 'manual-brake'); addLog(`Soyuz: ${value}. Comando docente.`); paintAll(); }
function toggleSoyuz() {
  const n = normalizedSoyuz();
  if (['acoplado', 'abortado'].includes(n.status)) return;
  mutateSoyuz(() => commandNeptun(soyuz, n.running ? 'hold' : 'approach'));
  if (soyuz.status === 'enmarcha') event('soyuz-run', 'running');
  addLog(n.running ? 'Aproximación pausada.' : soyuz.status === 'enmarcha' ? 'Aproximación docente en marcha.' : 'Auto bloqueado: falta una mayoría válida.'); paintAll();
}
function resetSoyuz() { soyuz = createNeptunState(); event('soyuz-reset', 'reset'); addLog('Ejercicio Soyuz reiniciado.'); paintAll(); }
function bind() {
  document.querySelectorAll('[data-mission]').forEach(el => el.addEventListener('click', () => { mission = el.dataset.mission; flight.running = false; soyuz = commandNeptun(soyuz, 'hold'); step = 0; achieved = false; section = 'workbench'; addLog(`Misión seleccionada: ${mission === 'apollo' ? 'Apollo 11' : 'Soyuz T-2'}.`); render(); }));
  document.querySelectorAll('[data-mode]').forEach(el => el.addEventListener('click', () => selectMode(el.dataset.mode)));
  document.querySelectorAll('[data-key]').forEach(el => el.addEventListener('click', () => pressKey(el.dataset.key)));
  $('toggle-tutorial')?.addEventListener('click', () => { tutorialOpen = !tutorialOpen; $('toggle-tutorial').textContent = tutorialOpen ? 'Ocultar' : 'Mostrar'; paintTutorial(); });
  $('cpu-pause')?.addEventListener('click', () => { cpuPaused = !cpuPaused; paintAll(); });
  $('cpu-reset')?.addEventListener('click', () => { try { dsky = createDSKYState(); agcInput.reset(); engine.reset(); engine.advance(3000); commandText = ''; observerAwaitProgram = false; observerField = null; pendingConfirmation = null; addLog('CPU histórica reiniciada; arranque de 3 s ejecutado.'); paintAll(); } catch (error) { addLog(error.message); } });
  $('flight-run')?.addEventListener('click', toggleFlight);
  $('flight-reset')?.addEventListener('click', () => { flight = createFlight(); $('autopilot').checked = false; addLog('Vuelo docente reiniciado.'); paintAll(); });
  $('throttle')?.addEventListener('input', e => { if (mode !== 'flight') selectMode('flight'); flight.throttle = Number(e.target.value) / 100; flight.auto = false; $('autopilot').checked = false; event('throttle', 'changed'); paintAll(); });
  $('pitch')?.addEventListener('input', e => { if (mode !== 'flight') selectMode('flight'); flight.pitch = Number(e.target.value); flight.auto = false; $('autopilot').checked = false; paintAll(); });
  $('autopilot')?.addEventListener('change', e => { const checked = e.target.checked; if (mode !== 'flight') selectMode('flight'); flight.auto = checked; $('autopilot').checked = checked; if (flight.auto && flight.running) event('flight', 'assisted-running'); addLog(checked ? 'Asistencia docente activada; regulador propio, no Luminary.' : 'Control docente manual.'); });
  document.querySelectorAll('[data-soyuzmode]').forEach(el => el.addEventListener('click', () => soyuzMode(el.dataset.soyuzmode)));
  document.querySelectorAll('[data-soyuzcommand]').forEach(el => el.addEventListener('click', () => soyuzCommand(el.dataset.soyuzcommand)));
  $('soyuz-run')?.addEventListener('click', toggleSoyuz); $('soyuz-run-right')?.addEventListener('click', toggleSoyuz);
  $('soyuz-reset')?.addEventListener('click', resetSoyuz); $('soyuz-reset-right')?.addEventListener('click', resetSoyuz);
  $('soyuz-help')?.addEventListener('click', () => { tutorialOpen = true; paintTutorial(); });
  document.querySelectorAll('[data-fault]').forEach(el => el.addEventListener('change', () => { mutateSoyuz(() => setChannelFault(soyuz, Number(el.dataset.fault), el.checked)); if (el.dataset.fault === '0' && el.checked) event('fault', 'one'); addLog(`Sesgo del canal ${'ABC'[Number(el.dataset.fault)]}: ${el.checked ? 'activado' : 'desactivado'}.`); paintAll(); }));
  $('export-log')?.addEventListener('click', () => { const blob = new Blob([JSON.stringify({ mission, mode, log, flight, soyuz }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'computo-bitacora.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
}
document.querySelectorAll('[data-section]').forEach(el => el.addEventListener('click', () => { section = el.dataset.section; document.querySelectorAll('[data-section]').forEach(item => item.classList.toggle('nav-active', item === el)); $(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
document.addEventListener('keydown', e => {
  if (mission !== 'apollo' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const map = { v: 'VERB', n: 'NOUN', r: 'RSET', c: 'CLR', k: 'KEY REL', p: 'PRO', Enter: 'ENTR', Backspace: 'CLR', '+': '+', '-': '-' };
  const key = /^\d$/.test(e.key) ? e.key : map[e.key] ?? map[e.key.toLowerCase()];
  if (key) { e.preventDefault(); pressKey(key); }
});

async function loadEngine() {
  try {
    const { createAGC } = await import('../vendor/agc/adapter.js');
    engine = await createAGC({ onChannel: (channel, value) => { if ([0o10, 0o11, 0o163].includes(channel)) dsky = decodeChannel(dsky, channel, value); } });
    agcInput = createAGCInput(engine);
    engine.advance(3000);
    engineReady = true; addLog('CPU real cargada: Virtual AGC + Luminary 099.');
  } catch (error) { engineError = error.message; addLog('CPU real no disponible. El vuelo y el teclado docentes siguen disponibles.'); }
  paintAll();
}
function frame(now) {
  const elapsed = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
  if (engineReady && mode === 'real' && mission === 'apollo' && !cpuPaused) {
    try { agcInput.advance(elapsed * 1000); } catch (error) { engineError = error.message; engineReady = false; addLog('La CPU se detuvo: ' + error.message); }
  }
  if (mission === 'apollo' && flight.running) {
    let remaining = elapsed;
    while (remaining > 0) { const dt = Math.min(0.025, remaining); flight = stepFlight(flight, dt); remaining -= dt; }
    if (flight.status !== lastFlightStatus) { if (['landed', 'crashed'].includes(flight.status)) addLog(flight.status === 'landed' ? `Contacto suave. Velocidad vertical ${format(flight.vy, 2)} m/s.` : `Impacto. Velocidad vertical ${format(flight.vy, 2)} m/s. Reinicia para practicar.`); lastFlightStatus = flight.status; }
  }
  if (mission === 'soyuz') { mutateSoyuz(() => stepNeptun(soyuz, elapsed)); const message = `${soyuz.status}${soyuz.autoBlocked ? ' · sin mayoría' : ''}`; if (message !== lastSoyuzMessage) { lastSoyuzMessage = message; addLog('Soyuz: ' + message); } }
  if (now - paintTime > 100) { paintAll(); paintTime = now; }
  requestAnimationFrame(frame);
}
render(); loadEngine(); requestAnimationFrame(frame);
