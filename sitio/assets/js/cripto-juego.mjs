import {ALPHABET, MISSION_TYPES, GameRound, caesar, challengeFor,
  decodeSubstitution, frequencies, sha256Text, validateMap, normalizeLetters} from './cripto-motor.mjs';

const byId = id => document.getElementById(id);
const ui = Object.fromEntries(['game-load-note', 'game-setup', 'setup-controls', 'setup-form',
  'start-game', 'game-board', 'mission-title', 'mission-instruction', 'mission-number',
  'total-score', 'clock-label', 'game-clock', 'pause-game', 'pause-notice', 'classic-message',
  'cipher-text', 'caesar-controls', 'shift-range', 'shift-output', 'substitution-controls',
  'letter-map', 'mapping-error', 'decoded-panel', 'decoded-text', 'decoded-help',
  'integrity-controls', 'hash-original', 'hash-original-digest', 'hash-candidate',
  'hash-candidate-digest', 'hash-status', 'frequency-panel', 'frequency-list',
  'verify-answer', 'get-hint', 'reveal-answer', 'hint-output', 'game-feedback',
  'next-mission', 'reset-game', 'game-complete', 'final-score', 'complete-title', 'play-again']
  .map(id => [id, byId(id)]));

let round = null;
let mission = 0;
let variant = 0;
let timed = false;
let total = 0;
let results = [];
let recorded = false;
let digestVersion = 0;
let hashReady = false;
let lastTime = performance.now();
const mapping = {};

function feedback(text) {
  ui['game-feedback'].textContent = text;
  ui['game-feedback'].dataset.result = round?.status || 'playing';
}
function updateClock() {
  ui['clock-label'].textContent = timed ? 'Tiempo restante' : 'Ritmo';
  const seconds = Math.max(0, Math.ceil(round.limit - round.elapsed));
  ui['game-clock'].textContent = timed ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'Sin límite';
}
function recordRound() {
  if (!recorded && round.status !== 'playing') {
    total += round.points;
    results.push({status: round.status, points: round.points});
    recorded = true;
  }
  ui['total-score'].textContent = `${total} / 300`;
}
function controls() {
  const active = round.active;
  for (const id of ['caesar-controls', 'substitution-controls', 'integrity-controls']) ui[id].disabled = !active;
  ui['verify-answer'].disabled = !active || (round.challenge.type === 'integrity' && !hashReady);
  ui['get-hint'].disabled = !active || round.hintsUsed >= round.challenge.hints.length;
  ui['get-hint'].textContent = `Pista ${Math.min(round.hintsUsed + 1, 2)} / 2 · −20 puntos`;
  ui['reveal-answer'].disabled = round.paused || ['solved', 'revealed'].includes(round.status);
  ui['pause-game'].disabled = round.status !== 'playing';
  ui['pause-game'].textContent = round.paused ? 'Continuar' : 'Pausar';
  ui['pause-game'].setAttribute('aria-pressed', String(round.paused));
  ui['pause-notice'].hidden = !round.paused;
  ui['next-mission'].hidden = round.status === 'playing';
  ui['next-mission'].textContent = mission === 2 ? 'Cerrar el expediente →' : 'Siguiente misión →';
  recordRound();
}
function syncTime() {
  const now = performance.now();
  const before = round?.status;
  if (round) round.advance(Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (!round) return;
  updateClock();
  if (before === 'playing' && round.status === 'expired') {
    feedback('Tiempo agotado. Puedes consultar la solución o pasar a la siguiente misión; esta misión suma 0 puntos.');
    controls();
  }
}
function drawFrequencies(text) {
  ui['frequency-list'].replaceChildren();
  for (const row of frequencies(text).filter(item => item.count > 0)) {
    const li = document.createElement('li');
    const letter = document.createElement('span');
    letter.textContent = row.letter;
    const track = document.createElement('span');
    track.className = 'crypto-bar-track';
    track.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    bar.className = 'crypto-bar';
    bar.style.width = `${row.percent}%`;
    track.append(bar);
    const count = document.createElement('span');
    count.textContent = `${row.count} · ${row.percent.toFixed(1)}%`;
    li.append(letter, track, count);
    ui['frequency-list'].append(li);
  }
}
function updateDecoded() {
  if (!round) return;
  if (round.challenge.type === 'caesar') {
    const shift = Number(ui['shift-range'].value);
    ui['shift-output'].textContent = String(shift);
    ui['decoded-text'].textContent = caesar(round.challenge.cipher, -shift);
    return;
  }
  const valid = validateMap(mapping);
  ui['mapping-error'].textContent = valid ? '' : 'Hay una letra repetida como destino. Cada equivalencia debe ser única.';
  const values = Object.values(mapping).filter(Boolean);
  for (const input of ui['letter-map'].querySelectorAll('input')) {
    const duplicate = input.value && values.filter(value => value === input.value).length > 1;
    input.setAttribute('aria-invalid', String(Boolean(duplicate)));
  }
  ui['decoded-text'].textContent = valid ? decodeSubstitution(round.challenge.cipher, mapping) : 'Corrige las equivalencias repetidas para ver la lectura.';
}
function buildMapping() {
  for (const key of Object.keys(mapping)) delete mapping[key];
  ui['letter-map'].replaceChildren();
  const present = new Set(round.challenge.cipher.match(/[A-Z]/g));
  for (const letter of ALPHABET) {
    if (!present.has(letter)) continue;
    const label = document.createElement('label');
    const caption = document.createElement('span');
    caption.textContent = `${letter} →`;
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 1;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.autocapitalize = 'characters';
    input.setAttribute('aria-label', `La letra cifrada ${letter} se lee como`);
    input.setAttribute('aria-describedby', 'mapping-help mapping-error');
    input.dataset.cipher = letter;
    input.addEventListener('input', () => {
      input.value = normalizeLetters(input.value).replace(/[^A-Z]/g, '').slice(0, 1);
      mapping[letter] = input.value;
      updateDecoded();
    });
    label.append(caption, input);
    ui['letter-map'].append(label);
  }
}
async function updateDigests() {
  const current = ++digestVersion;
  const owner = round;
  const candidate = ui['hash-candidate'].value;
  hashReady = false;
  controls();
  ui['hash-status'].textContent = 'Calculando SHA-256 localmente…';
  try {
    const [originalHash, candidateHash] = await Promise.all([
      sha256Text(owner.challenge.original), sha256Text(candidate)]);
    if (current !== digestVersion || owner !== round) return;
    ui['hash-original-digest'].textContent = originalHash;
    ui['hash-candidate-digest'].textContent = candidateHash;
    const byteCount = new TextEncoder().encode(candidate).length;
    ui['hash-status'].textContent = `Copia: ${byteCount} bytes UTF-8. Huellas actualizadas en tu dispositivo.`;
    hashReady = true;
  } catch (error) {
    if (current !== digestVersion || owner !== round) return;
    ui['hash-status'].textContent = 'Este navegador no ofrece Web Crypto en esta conexión. Abre el juego con HTTPS o localhost. Puedes consultar la solución para continuar sin puntos.';
    ui['hash-original-digest'].textContent = 'No disponible en esta conexión.';
    ui['hash-candidate-digest'].textContent = 'No disponible en esta conexión.';
  }
  controls();
}
function loadMission() {
  digestVersion += 1;
  hashReady = false;
  round = new GameRound(challengeFor(MISSION_TYPES[mission], variant), {timed});
  recorded = false;
  lastTime = performance.now();
  const type = round.challenge.type;
  const classic = type !== 'integrity';
  ui['mission-number'].textContent = `${mission + 1} / 3`;
  ui['mission-title'].textContent = round.challenge.title;
  for (const li of document.querySelectorAll('[data-mission]')) {
    if (Number(li.dataset.mission) === mission) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  }
  ui['classic-message'].hidden = !classic;
  ui['decoded-panel'].hidden = !classic;
  ui['frequency-panel'].hidden = !classic;
  ui['caesar-controls'].hidden = type !== 'caesar';
  ui['substitution-controls'].hidden = type !== 'substitution';
  ui['integrity-controls'].hidden = type !== 'integrity';
  ui['decoded-help'].hidden = type !== 'substitution';
  ui['hint-output'].textContent = '';
  ui['mapping-error'].textContent = '';
  if (classic) {
    ui['cipher-text'].textContent = round.challenge.cipher;
    drawFrequencies(round.challenge.cipher);
    if (type === 'caesar') {
      ui['mission-instruction'].textContent = 'Recupera el mensaje del archivo. Cambia el desplazamiento y observa la lectura; verifica cuando tenga sentido.';
      ui['shift-range'].value = '0';
    } else {
      ui['mission-instruction'].textContent = 'Reconstruye el mensaje completo. Una misma letra cifrada conserva siempre su equivalencia; usa las pistas si hace falta.';
      buildMapping();
    }
    updateDecoded();
  } else {
    ui['mission-instruction'].textContent = 'Compara el original y la copia. Puedes editar la copia: SHA-256 se recalcula al instante. Decide si conserva los mismos bytes.';
    ui['hash-original'].textContent = round.challenge.original;
    ui['hash-candidate'].value = round.challenge.candidate;
    ui['hash-original-digest'].textContent = 'Calculando…';
    ui['hash-candidate-digest'].textContent = 'Calculando…';
    for (const radio of document.querySelectorAll('[name="integrity-answer"]')) radio.checked = false;
    updateDigests();
  }
  feedback('Prueba una hipótesis. Puedes pedir dos pistas o mostrar la solución sin puntos.');
  controls();
  updateClock();
  ui['mission-title'].focus();
}
function showSolution() {
  const challenge = round.challenge;
  round.reveal();
  if (challenge.type === 'caesar') {
    ui['shift-range'].value = String(challenge.shift);
    updateDecoded();
    feedback(`Solución: retroceder ${challenge.shift} posiciones. Mensaje: ${challenge.plain}. Esta misión suma 0 puntos.`);
  } else if (challenge.type === 'substitution') {
    for (const input of ui['letter-map'].querySelectorAll('input')) {
      const plain = ALPHABET[challenge.alphabet.indexOf(input.dataset.cipher)];
      mapping[input.dataset.cipher] = plain;
      input.value = plain;
    }
    updateDecoded();
    feedback(`Solución: ${challenge.plain}. Una sustitución conserva los patrones del lenguaje. Esta misión suma 0 puntos.`);
  } else {
    const same = challenge.original === ui['hash-candidate'].value;
    feedback(`Solución: ${same ? 'los mensajes tienen los mismos bytes UTF-8' : 'los mensajes tienen bytes distintos'}. El hash no es una firma. Esta misión suma 0 puntos.`);
  }
  controls();
}
function verify() {
  syncTime();
  if (!round.active) return;
  let answer;
  if (round.challenge.type === 'caesar') answer = Number(ui['shift-range'].value);
  else if (round.challenge.type === 'substitution') {
    if (!validateMap(mapping)) { feedback('Corrige las letras repetidas antes de verificar. No se descuentan puntos por esta comprobación.'); return; }
    answer = ui['decoded-text'].textContent;
  } else {
    if (!hashReady) return;
    const choice = document.querySelector('[name="integrity-answer"]:checked');
    if (!choice) { feedback('Elige «Sí» o «No» antes de verificar. Todavía no cuenta como intento.'); return; }
    answer = {same: choice.value === 'same', candidate: ui['hash-candidate'].value};
  }
  if (round.verify(answer)) {
    feedback(`Respuesta correcta. +${round.points} puntos. ${round.challenge.type === 'integrity' ? 'Una huella necesita un origen confiable para servir como referencia.' : 'Has recuperado la frase del expediente.'}`);
  } else feedback('Todavía no coincide. Este intento resta 5 puntos al máximo de la misión; revisa tu hipótesis o pide una pista.');
  controls();
}
function reset() {
  round = null;
  digestVersion += 1;
  total = 0;
  results = [];
  ui['game-board'].hidden = true;
  ui['game-complete'].hidden = true;
  ui['game-setup'].hidden = false;
  ui['start-game'].focus();
}
ui['setup-form'].addEventListener('submit', event => {
  event.preventDefault();
  timed = document.querySelector('[name="pace"]:checked').value === 'timed';
  mission = 0;
  variant = Math.floor(Math.random() * 3); // Variación docente; no genera claves criptográficas.
  total = 0;
  results = [];
  ui['game-setup'].hidden = true;
  ui['game-complete'].hidden = true;
  ui['game-board'].hidden = false;
  loadMission();
});
ui['shift-range'].addEventListener('input', updateDecoded);
ui['hash-candidate'].addEventListener('input', updateDigests);
ui['verify-answer'].addEventListener('click', verify);
ui['get-hint'].addEventListener('click', () => {
  syncTime();
  const hint = round.hint();
  if (hint) ui['hint-output'].textContent = hint;
  controls();
});
ui['reveal-answer'].addEventListener('click', () => { syncTime(); showSolution(); });
ui['pause-game'].addEventListener('click', () => {
  syncTime();
  round.togglePause();
  feedback(round.paused ? 'Partida en pausa. El reloj y los controles están detenidos.' : 'Partida reanudada. Continúa con tu hipótesis.');
  controls();
});
ui['next-mission'].addEventListener('click', () => {
  if (round.status === 'playing') return;
  if (mission < 2) { mission += 1; loadMission(); return; }
  ui['game-board'].hidden = true;
  ui['game-complete'].hidden = false;
  const solved = results.filter(result => result.status === 'solved').length;
  ui['final-score'].textContent = `Puntuación: ${total} / 300. Has resuelto ${solved} de 3 misiones sin mostrar su solución. Las demás se han revisado o terminaron por tiempo.`;
  round = null;
  ui['complete-title'].focus();
});
ui['reset-game'].addEventListener('click', reset);
ui['play-again'].addEventListener('click', reset);
document.addEventListener('visibilitychange', () => {
  syncTime();
  if (document.hidden && round?.active) {
    round.togglePause();
    feedback('Pausa automática al ocultar la pestaña. Pulsa «Continuar» cuando regreses.');
    controls();
  }
});
setInterval(syncTime, 250);
ui['setup-controls'].disabled = false;
ui['game-load-note'].hidden = true;
