import { createGame, pauseGame, resumeGame, stepGame } from '../shared/engine.js';
import { CHARACTER_NAMES } from '../shared/types.js';
import type { CharacterId, Difficulty, Direction, GameState, Inputs } from '../shared/types.js';
import type { OnlineSnapshot } from '../shared/protocol.js';
import { Renderer } from './render.js';
import { OnlineClient, parseInvitation } from './online.js';
import type { ConnectionStatus, OnlineFailure, RoomAction } from './online.js';
import { MovementPrediction } from './prediction.js';
import { LocalSound } from './sound.js';
import { canAdministerRoom, canRemovePlayer, isWaitingLobby, lobbyReadiness, ownLobbyState, playerConnection, roomExpiry, roomPresence } from './lobby.js';

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Falta el elemento ${id}`);
  return found as T;
}
const canvas = element<HTMLCanvasElement>('game');
const menu = element('menu');
const pausePanel = element('pause-panel');
const resultPanel = element('result-panel');
const resultNotice = element('result-notice');
const menuButton = element<HTMLButtonElement>('menu-button');
const phaseNote = element('phase-note');
const helpDialog = element<HTMLDialogElement>('help-dialog');
const pauseButton = element<HTMLButtonElement>('pause-button');
const soundButton = element<HTMLButtonElement>('sound-button');
const volumeInput = element<HTMLInputElement>('volume');
const difficultySelect = element<HTMLSelectElement>('difficulty');
const score = element('score');
const level = element('level');
const lives = element('lives');
const remaining = element('remaining');
const progressFill = element('progress-fill');
const powerStatus = element('power-status');
const mapName = element('map-name');
const onlinePanel = element('online-panel');
const onlineEntry = element('online-entry');
const onlineLobby = element('online-lobby');
const onlineStatus = element('online-status');
const connectionStatus = element('connection-status');
const ownCharacter = element('own-character');
const nickname = element<HTMLInputElement>('nickname');
const inviteLink = element<HTMLInputElement>('invite-link');
const createButton = element<HTMLButtonElement>('online-create');
const joinButton = element<HTMLButtonElement>('online-join');
const readyButton = element<HTMLButtonElement>('ready-button');
const roomStartButton = element<HTMLButtonElement>('start-room');
const againButton = element<HTMLButtonElement>('again-button');
const resumeButton = element<HTMLButtonElement>('resume-button');
const restartButton = element<HTMLButtonElement>('pause-restart');
const keepWaitingButton = element<HTMLButtonElement>('keep-waiting');
const closeRoomButton = element<HTMLButtonElement>('close-room-button');
const connectionCloseRoomButton = element<HTMLButtonElement>('connection-close-room');
const closeRoomDialog = element<HTMLDialogElement>('close-room-dialog');
const confirmCloseRoomButton = element<HTMLButtonElement>('confirm-close-room');
const cancelCloseRoomButton = element<HTMLButtonElement>('cancel-close-room');
const characterButtons = Array.from(element('character-choices').querySelectorAll<HTMLButtonElement>('[data-character]'));
const renderer = new Renderer(canvas);
const prediction = new MovementPrediction();
const sound = new LocalSound();
let state: GameState = createGame({ difficulty: 'normal', seed: 1234 });
let mode: 'solo' | 'online' = 'solo';
let onlineEntryMode: 'create' | 'join' = 'join';
let snapshot: OnlineSnapshot | null = null;
let own: CharacterId | undefined;
let playerId = '';
let started = false;
let ended = false;
let technicalEnd = false;
// Transport resets and room closure never revoke an authoritative natural result.
let confirmedResult: { matchId: number; game: GameState; own: CharacterId | undefined } | null = null;
let authoritativeMatchId: number | null = null;
let resultUnavailable = '';
let inputs: Inputs = {};
let previousTime = 0;
let accumulator = 0;
let lastHud = '';
let lastLobby = '';
let lastCountdown = '';
let connection: ConnectionStatus = 'idle';
let pendingControl = 0;
let pendingRevision = -1;
let rematchRequested = false;
let lastPresence: boolean | null = null;
let phaseKnown = false;
let snapshotReceivedAt = 0;
let lastExpiry = '';
let restorationWarning = '';
let warning = '';
let statusText = '';
let errorText = '';
const STEP = 1000 / 30;
const keyDirections: Record<string, Direction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', W: 'up', s: 'down', S: 'down', a: 'left', A: 'left', d: 'right', D: 'right',
};
function visibility(node: HTMLElement, visible: boolean): void {
  node.classList.toggle('hidden', !visible);
  node.setAttribute('aria-hidden', String(!visible));
}
function updateOnlineStatus(): void {
  onlineStatus.textContent = [statusText, errorText, warning, restorationWarning].filter(Boolean).join(' ');
  onlineStatus.setAttribute('role', errorText ? 'alert' : 'status');
  if (mode === 'online' && started && (warning || restorationWarning)) connectionStatus.textContent = onlineStatus.textContent;
}
const online = new OnlineClient({
  status(status, message) {
    connection = status; statusText = message;
    if (status === 'connected') errorText = '';
    connectionStatus.textContent = mode === 'online' ? message : 'Individual · sin red';
    connectionStatus.dataset.state = status;
    updateOnlineStatus(); updateOnlineControls();
  },
  identity(id) { playerId = id; lastPresence = null; syncPresence(); },
  reset() { prediction.reset(); lastPresence = null; phaseKnown = false; pendingControl = 0; },
  warning(message) { warning = message; updateOnlineStatus(); },
  error(message, terminal, failure) {
    errorText = message; pendingControl = 0; rematchRequested = false; updateOnlineStatus(); updateOnlineControls();
    connectionStatus.dataset.failureScope = onlineStatus.dataset.failureScope = failure?.scope ?? 'connection';
    connectionStatus.dataset.failureCode = onlineStatus.dataset.failureCode = failure?.code ?? 'UNKNOWN';
    if (!terminal) { if (mode === 'online') connectionStatus.textContent = message; return; }
    finishOnlineFailure(message, failure);
  },
  snapshot(next, events) {
    if (mode !== 'online') return;
    const previous = snapshot;
    const olderMatch = authoritativeMatchId !== null && next.matchId < authoritativeMatchId;
    const newMatch = !!next.game && (authoritativeMatchId === null || next.matchId > authoritativeMatchId);
    snapshot = next; phaseKnown = true; snapshotReceivedAt = performance.now();
    if (!next.game || newMatch) restorationWarning = '';
    if (next.game && next.restored && (!previous || previous.epoch !== next.epoch)) restorationWarning = 'El servidor recuperó un punto de control; puede haber un pequeño retroceso de la partida.';
    updateOnlineStatus();
    const me = next.room.players.find(player => player.playerId === playerId);
    if (newMatch) {
      authoritativeMatchId = next.matchId; confirmedResult = null; resultUnavailable = '';
      ended = false; technicalEnd = false; rematchRequested = false; lastCountdown = ''; lastHud = '';
      visibility(resultPanel, false); visibility(resultNotice, false); visibility(menuButton, true);
    }
    own = olderMatch ? own ?? confirmedResult?.own : me?.character ?? confirmedResult?.own;
    ownCharacter.textContent = own ? CHARACTER_NAMES[own] : 'Elige en el vestíbulo';
    if (pendingControl <= (next.ack[playerId] ?? 0) || next.revision > pendingRevision) pendingControl = 0;
    const invitation = online.invite;
    if (invitation && location.hash !== new URL(invitation).hash) history.replaceState(null, '', invitation);
    const authoritative = next.game && !olderMatch ? { ...next.game, events } : null;
    prediction.accept({ ...next, game: authoritative, events }, own, playerId, performance.now());
    const hadResult = !!confirmedResult;
    if (!confirmedResult && authoritative && (authoritative.phase === 'won' || authoritative.phase === 'game_over')) {
      confirmedResult = { matchId: next.matchId, game: authoritative, own };
    }
    if (authoritative || confirmedResult || (olderMatch && started)) {
      state = confirmedResult?.game ?? authoritative ?? state; started = true;
      visibility(menu, false); visibility(onlinePanel, false);
      if (newMatch && !helpDialog.open) canvas.focus({ preventScroll: true });
      for (const event of hadResult || olderMatch ? [] : events) {
        if (event.type === 'won' || event.type === 'game_over') {
          const migaWins = event.type === 'won';
          sound.play((own === 'miga') === migaWins ? 'victory' : 'defeat');
        } else sound.play(event.type);
      }
      updateHud(); updatePhase();
    } else {
      started = false; ended = false;
      visibility(menu, false); visibility(resultPanel, false); visibility(pausePanel, false); visibility(phaseNote, false);
      visibility(onlinePanel, true); visibility(onlineEntry, false); visibility(onlineLobby, true);
      element('online-title').textContent = 'Tu sala privada';
    }
    if (!errorText) {
      const connected = next.room.players.filter(player => player.connected).length;
      const absent = next.room.players.filter(player => player.connected && player.present === false).length;
      const ai = next.room.roles.filter(role => role.controller === 'ai').length;
      connectionStatus.textContent = `En línea · ${connected}/${next.room.players.length} personas conectadas${absent ? ` · ${absent} ausentes de control` : ''} · ${ai} fantasmas IA.${warning ? ' ' + warning : ''}${restorationWarning ? ' ' + restorationWarning : ''}`;
    }
    updateLobby(); updateOnlineControls(); updateRoomExpiry(performance.now()); syncPresence();
  },
}, { locationHref: location.href });

function updateResultAvailability(): void {
  if (mode !== 'online' || !ended) return;
  const terminal = technicalEnd || !!resultUnavailable;
  const matchingResult = !confirmedResult || snapshot?.matchId === confirmedResult.matchId;
  visibility(menuButton, !terminal);
  againButton.disabled = !terminal && (!online.connected || !phaseKnown || !matchingResult || rematchRequested || snapshot?.room.phase === 'closed' || snapshot?.room.hostPlayerId !== playerId);
  againButton.textContent = terminal ? 'Volver al menú' : rematchRequested ? 'Revancha solicitada' : snapshot?.room.hostPlayerId === playerId ? 'Solicitar revancha' : 'Esperando al anfitrión';
  const notice = resultUnavailable || (!online.connected ? `${statusText} La revancha no está disponible mientras no haya conexión.` : !phaseKnown ? 'Esperando el estado confirmado de la sala para habilitar la revancha.' : !matchingResult ? 'El servidor está recuperando un estado anterior. Se conserva el resultado confirmado; la revancha espera la partida correspondiente.' : '');
  resultNotice.textContent = notice;
  visibility(resultNotice, !!notice);
}

function finishOnlineFailure(message: string, failure?: OnlineFailure): void {
  const title = failure?.scope === 'room' ? 'Sala cerrada · sin vencedor' : failure?.scope === 'player' ? failure.code === 'SOCKET_REPLACED' ? 'Sesión sustituida' : 'Tu plaza ya no está disponible' : 'Conexión interrumpida';
  resultUnavailable = `${failure?.scope === 'room' ? 'La sala está cerrada.' : failure?.scope === 'player' ? 'Tu sesión en la sala ha terminado.' : 'La conexión se ha interrumpido.'} ${message} La revancha ya no está disponible.`;
  connectionStatus.textContent = resultUnavailable;
  if (started || snapshot?.game || confirmedResult) {
    inputs = {}; accumulator = 0;
    if (confirmedResult) {
      state = confirmedResult.game; updateHud();
      if (!ended) showResult();
    } else {
      technicalEnd = true; ended = true;
      element('result-title').textContent = title;
      element('result-copy').textContent = `${message} No hay un resultado confirmado para esta partida.`;
      element('result-score').textContent = state.score.toLocaleString('es');
    }
    started = false; pauseButton.disabled = true;
    visibility(onlinePanel, false); visibility(pausePanel, false); visibility(phaseNote, false); visibility(resultPanel, true);
    if (closeRoomDialog.open) closeRoomDialog.close();
    updateResultAvailability(); againButton.focus({ preventScroll: true });
  } else {
    visibility(onlinePanel, true); visibility(onlineEntry, true); visibility(onlineLobby, false);
  }
}

function updateSound(): void {
  soundButton.textContent = `Sonido: ${sound.on ? 'sí' : 'no'}`;
  soundButton.setAttribute('aria-pressed', String(sound.on));
  volumeInput.setAttribute('aria-valuetext', `${sound.volumePercent}%`);
}
async function toggleSound(): Promise<void> {
  const enabled = await sound.toggleFromGesture();
  updateSound(); if (enabled) sound.play('click'); focusActiveGame();
}
function startGame(): void {
  online.leave(); mode = 'solo'; snapshot = null; own = undefined; playerId = '';
  confirmedResult = null; authoritativeMatchId = null; resultUnavailable = '';
  const difficulty = difficultySelect.value as Difficulty;
  const random = new Uint32Array(1); crypto.getRandomValues(random);
  state = createGame({ difficulty, seed: random[0] });
  started = true; ended = false; technicalEnd = false; inputs = {}; accumulator = 0; previousTime = 0; lastHud = ''; lastCountdown = '';
  visibility(menu, false); visibility(onlinePanel, false); visibility(pausePanel, false); visibility(resultPanel, false);
  pauseButton.disabled = false; pauseButton.textContent = 'Pausar';
  resumeButton.disabled = false; resumeButton.textContent = 'Continuar'; restartButton.disabled = false;
  againButton.textContent = 'Otra partida'; againButton.disabled = false;
  visibility(menuButton, true); visibility(resultNotice, false);
  connectionStatus.textContent = 'Individual · sin red'; ownCharacter.textContent = 'Miga';
  sound.play('click'); canvas.focus({ preventScroll: true }); updateHud();
}
function pause(reason = 'Tómate un momento y vuelve al laberinto.'): void {
  if (mode === 'online') { votePause(); return; }
  if (!started || ended || state.phase === 'paused') return;
  pauseGame(state); inputs = {}; accumulator = 0;
  element('pause-reason').textContent = reason;
  visibility(pausePanel, true); visibility(phaseNote, false);
  pauseButton.textContent = 'Continuar'; resumeButton.focus({ preventScroll: true });
}
function resume(): void {
  if (mode === 'online') { votePause(); return; }
  if (!started || ended || state.phase !== 'paused') return;
  resumeGame(state); inputs = {}; accumulator = 0; previousTime = 0;
  visibility(pausePanel, false); pauseButton.textContent = 'Pausar'; canvas.focus({ preventScroll: true });
}
function votePause(): void {
  if (!started || ended || !online.connected) return;
  if (state.phase === 'paused' || snapshot?.room.phase === 'paused' || snapshot?.pause.votes.includes(playerId)) return;
  const seq = online.action({ type: 'pause_request' });
  if (seq !== null) { connectionStatus.textContent = 'Voto enviado. La pausa y la continuación las decide el servidor.'; sound.play('click'); }
  focusActiveGame();
}
function openHelp(): void {
  if (mode === 'solo' && started && !ended) pause('La partida se ha detenido mientras consultas la ayuda.');
  else if (mode === 'online' && started) connectionStatus.textContent = 'La ayuda no detiene la partida online.';
  if (!helpDialog.open) helpDialog.showModal();
}
function closeHelp(): void {
  helpDialog.close();
  if (mode === 'online') { if (started && !ended) canvas.focus({ preventScroll: true }); else nickname.focus(); }
  else if (started && !ended) resumeButton.focus();
  else element<HTMLButtonElement>('play-button').focus();
}
function showResult(): void {
  if (ended) return;
  ended = true; inputs = {}; pauseButton.disabled = true;
  visibility(phaseNote, false); visibility(pausePanel, false); visibility(resultPanel, true);
  visibility(menuButton, true); visibility(resultNotice, false);
  if (mode === 'online') {
    const migaWins = state.phase === 'won';
    const ownWins = (own === 'miga') === migaWins;
    element('result-title').textContent = ownWins ? '¡Tu equipo gana!' : 'Una buena partida. ¿Revancha?';
    element('result-copy').textContent = `${migaWins ? 'Miga completó los tres niveles.' : 'Los fantasmas agotaron las vidas de Miga.'} La revancha conserva los personajes y el presupuesto de la sala.`;
    againButton.textContent = snapshot?.room.hostPlayerId === playerId ? 'Solicitar revancha' : 'Esperando al anfitrión';
    againButton.disabled = !online.connected || snapshot?.room.hostPlayerId !== playerId;
  } else {
    element('result-title').textContent = state.phase === 'won' ? '¡Laberinto completado!' : 'El próximo giro será mejor';
    element('result-copy').textContent = `Llegaste al nivel ${state.level}. Los cuatro fantasmas te esperan para otra partida.`;
    againButton.textContent = 'Otra partida'; againButton.disabled = false;
  }
  element('result-score').textContent = state.score.toLocaleString('es');
  updateResultAvailability();
  againButton.focus({ preventScroll: true });
}
function updateHud(): void {
  const count = state.totalDots - state.eatenDots;
  const power = Math.ceil(state.powerRemainingMs / 1000);
  const key = `${state.score}:${state.level}:${state.lives}:${count}:${power}:${state.map.id}`;
  if (key === lastHud) return;
  lastHud = key;
  score.textContent = String(state.score).padStart(6, '0'); level.textContent = String(state.level).padStart(2, '0');
  lives.textContent = `${state.lives} ◆`; lives.setAttribute('aria-label', `${state.lives} vidas`);
  remaining.textContent = String(count); progressFill.style.width = `${state.totalDots ? 100 * state.eatenDots / state.totalDots : 0}%`;
  powerStatus.textContent = power > 0 ? `Poder activo · ${power} s para capturar` : 'Busca los cuatro poderes del mapa.';
  powerStatus.classList.toggle('active', power > 0); mapName.textContent = `${state.map.name} · nivel ${state.level}`;
}
function updatePhase(): void {
  if (!started || ended) return;
  if (state.phase === 'game_over' || state.phase === 'won') { showResult(); return; }
  if (mode === 'online') {
    const paused = state.phase === 'paused' || snapshot?.room.phase === 'paused';
    visibility(pausePanel, paused);
    const voted = snapshot?.pause.votes.includes(playerId) ?? false;
    pauseButton.textContent = paused ? 'Pausa del servidor' : voted ? 'Voto enviado' : 'Votar pausa';
    pauseButton.disabled = !online.connected || paused || voted || (snapshot?.pause.used ?? 0) >= 2;
    resumeButton.textContent = 'La pausa sigue al servidor';
    resumeButton.disabled = true; restartButton.disabled = true;
    if (paused) {
      const reason = snapshot?.room.pauseReasons.includes('protagonist_offline') ? 'Miga está ausente. El servidor espera su recuperación.' : snapshot?.room.pauseReasons.includes('all_offline') ? 'El servidor espera a las personas de la sala.' : `Pausa acordada${snapshot?.pause.until ? ' · hasta ' + new Date(snapshot.pause.until).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''}. La continuación depende del servidor.`;
      element('pause-reason').textContent = reason; visibility(phaseNote, false); return;
    }
  } else if (state.phase === 'paused') return;
  const note = state.phase === 'countdown' ? `Prepárate · ${Math.max(1, Math.ceil(state.phaseMs / 1000))}` : state.phase === 'respawn' ? 'Una vida, otro camino.' : state.phase === 'level_clear' ? '¡Nivel completado!' : '';
  if (state.phase === 'countdown') {
    const countdown = `${mode}:${snapshot?.matchId ?? 'solo'}:${state.level}:${Math.ceil(state.phaseMs / 1000)}`;
    if (countdown !== lastCountdown) { sound.play('countdown'); lastCountdown = countdown; }
  }
  if (note) phaseNote.textContent = note;
  visibility(phaseNote, Boolean(note));
}
function frame(time: number): void {
  if (!previousTime) previousTime = time;
  const elapsed = Math.min(time - previousTime, 100); previousTime = time;
  if (mode === 'solo' && started && !ended && state.phase !== 'paused' && !document.hidden) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepGame(state, inputs, STEP);
      for (const event of state.events) sound.play(event.type);
      accumulator -= STEP;
      if (state.phase === 'game_over' || state.phase === 'won') { accumulator = 0; break; }
    }
  } else accumulator = 0;
  const view = mode === 'online' && !ended ? prediction.project(time) ?? state : state;
  renderer.render(view, { ownCharacter: mode === 'online' ? own : 'miga', eventScope: mode === 'online' ? `${snapshot?.epoch ?? 'disconnected'}:${snapshot?.matchId ?? 0}` : `solo:${state.seed}` });
  updateHud(); updatePhase(); updateRoomExpiry(time); requestAnimationFrame(frame);
}
function updateOnlineControls(): void {
  const busy = connection === 'checking' || connection === 'connecting' || connection === 'reconnecting' || connection === 'connected';
  nickname.disabled = busy; inviteLink.disabled = busy;
  createButton.disabled = busy || onlineEntryMode !== 'create'; joinButton.disabled = busy || onlineEntryMode !== 'join';
  const me = snapshot?.room.players.find(player => player.playerId === playerId);
  const lobby = snapshot && isWaitingLobby(snapshot.room);
  const available = online.connected && phaseKnown && !!lobby && !!me?.connected && pendingControl === 0;
  for (const button of characterButtons) {
    const character = button.dataset.character as CharacterId;
    const taken = snapshot?.room.players.some(player => player.character === character && player.playerId !== playerId) ?? false;
    button.disabled = !available || taken;
    button.setAttribute('aria-pressed', String(me?.character === character));
    button.classList.toggle('selected', me?.character === character);
  }
  readyButton.disabled = !available || !me?.character;
  readyButton.textContent = me?.ready ? 'Retirar preparación' : 'Estoy preparado';
  readyButton.setAttribute('aria-pressed', String(me?.ready ?? false));
  const canStart = snapshot ? lobbyReadiness(snapshot.room, playerId).canStart : false;
  roomStartButton.disabled = !available || snapshot?.room.hostPlayerId !== playerId || !canStart;
  roomStartButton.textContent = snapshot?.room.hostPlayerId === playerId ? 'Iniciar partida' : 'Inicia el anfitrión';
  keepWaitingButton.disabled = !available;
  visibility(keepWaitingButton, !!lobby);
  const host = mode === 'online' && !!snapshot && phaseKnown && canAdministerRoom(snapshot.room, playerId, online.connected);
  visibility(closeRoomButton, host && !!lobby);
  visibility(connectionCloseRoomButton, host && !lobby);
  closeRoomButton.disabled = connectionCloseRoomButton.disabled = confirmCloseRoomButton.disabled = !host || pendingControl !== 0;
  if (!host && closeRoomDialog.open) closeRoomDialog.close();
  for (const button of Array.from(element('room-players').querySelectorAll<HTMLButtonElement>('[data-remove-player]'))) button.disabled = !host || pendingControl !== 0;
  const leaveLabel = snapshot && online.connected ? 'Salir sólo yo ×' : 'Volver al menú ×';
  element('online-close').textContent = leaveLabel;
  element('online-close').setAttribute('aria-label', snapshot && online.connected ? 'Salir de la sala sólo para ti y volver al menú' : 'Volver al menú');
  element<HTMLButtonElement>('copy-invite').disabled = !online.invite;
  if (mode === 'online') {
    pauseButton.disabled = !started || ended || !online.connected || state.phase === 'paused' || snapshot?.room.phase === 'paused' || !!snapshot?.pause.votes.includes(playerId) || (snapshot?.pause.used ?? 0) >= 2;
    resumeButton.disabled = true; restartButton.disabled = true;
    updateResultAvailability();
  }
}
function updateLobby(): void {
  if (!snapshot) return;
  const key = JSON.stringify([snapshot.room, own, playerId, online.connected, phaseKnown]);
  if (key === lastLobby) return; lastLobby = key;
  const host = snapshot.room.players.find(player => player.playerId === snapshot!.room.hostPlayerId);
  const people = snapshot.room.players;
  element('room-info').textContent = `${people.length}/5 plazas registradas · ${people.filter(person => person.connected).length} conectadas · ${people.filter(person => person.ready).length} preparadas. Anfitrión: ${host?.nickname ?? 'esperando'}.`;
  const list = element('room-players'); list.replaceChildren();
  for (const person of people) {
    const row = document.createElement('li');
    row.classList.toggle('room-player', true);
    row.classList.toggle('disconnected', !person.connected);
    row.classList.toggle('control-absent', person.connected && person.present === false);
    row.classList.toggle('own-player', person.playerId === playerId);
    const detail = document.createElement('span');
    detail.textContent = `${person.nickname}${person.playerId === playerId ? ' (tú)' : ''}${person.playerId === snapshot.room.hostPlayerId ? ' · anfitrión' : ''} · ${person.character ? CHARACTER_NAMES[person.character] : 'sin personaje'} · ${playerConnection(person)} · ${person.ready ? 'preparado' : 'sin preparar'}`;
    row.append(detail);
    if (phaseKnown && canRemovePlayer(snapshot.room, playerId, person, online.connected)) {
      const remove = document.createElement('button'); remove.type = 'button';
      remove.classList.toggle('text-button', true); remove.classList.toggle('danger', true);
      remove.dataset.removePlayer = person.playerId; remove.textContent = 'Quitar ausente';
      remove.setAttribute('aria-label', `Quitar a ${person.nickname}, participante ausente`);
      remove.addEventListener('click', () => {
        const target = snapshot?.room.players.find(player => player.playerId === person.playerId);
        if (snapshot && target && phaseKnown && pendingControl === 0 && canRemovePlayer(snapshot.room, playerId, target, online.connected)) sendControl({ type: 'remove_player', playerId: target.playerId });
      });
      row.append(remove);
    }
    list.append(row);
  }
  element('own-lobby-state').textContent = ownLobbyState(snapshot.room, playerId);
  const ai = snapshot.room.roles.filter(role => role.controller === 'ai').map(role => CHARACTER_NAMES[role.character]);
  const free = snapshot.room.roles.filter(role => !role.playerId && role.controller !== 'ai').map(role => CHARACTER_NAMES[role.character]);
  element('room-role-summary').textContent = [ai.length ? `Fantasmas IA: ${ai.join(', ')}.` : '', free.length ? `Sin ocupar: ${free.join(', ')}.` : '', 'Tu personaje se conserva en la revancha.'].filter(Boolean).join(' ');
  const readiness = lobbyReadiness(snapshot.room, playerId);
  const requirements = element('start-requirements'); requirements.replaceChildren();
  for (const text of readiness.blockers.length ? readiness.blockers : ['Todo listo: Miga, fantasma humano y todas las personas conectadas, con personaje y preparadas.']) {
    const item = document.createElement('li'); item.textContent = text; requirements.append(item);
  }
  element('host-instruction').textContent = readiness.hostMessage;
}
function updateRoomExpiry(now: number): void {
  const expiry = mode === 'online' && connection !== 'closed' && snapshot && snapshot.room.phase !== 'closed' ? roomExpiry(snapshot.room, snapshot.serverTime, snapshotReceivedAt, now) : null;
  const key = expiry ? `${expiry.text}:${expiry.warning}` : '';
  if (key === lastExpiry) return; lastExpiry = key;
  visibility(element('room-expiry'), !!expiry);
  visibility(element('connection-expiry'), !!expiry);
  element('room-countdown').textContent = expiry?.text ?? '';
  element('room-expiry-warning').textContent = expiry?.warning ?? '';
  element('room-expiry').classList.toggle('urgent', expiry?.urgent ?? false);
  element('connection-expiry').textContent = expiry ? `${expiry.text}${expiry.warning ? ' · ' + expiry.warning : ''}` : '';
  element('connection-expiry').classList.toggle('urgent', expiry?.urgent ?? false);
}
function openCloseRoom(): void {
  if (!snapshot || !phaseKnown || pendingControl !== 0 || !canAdministerRoom(snapshot.room, playerId, online.connected)) return;
  if (!closeRoomDialog.open) closeRoomDialog.showModal();
  cancelCloseRoomButton.focus({ preventScroll: true });
}
function sendControl(action: RoomAction): void {
  const seq = online.action(action);
  if (seq !== null) { pendingControl = seq; pendingRevision = snapshot?.revision ?? -1; errorText = ''; sound.play(action.type === 'ready' ? 'ready' : 'click'); updateOnlineStatus(); updateOnlineControls(); }
}
function openOnline(entryMode: 'create' | 'join'): void {
  if (started && mode === 'solo') return;
  online.leave(); mode = 'online'; onlineEntryMode = entryMode;
  started = false; ended = false; technicalEnd = false; snapshot = null; own = undefined; playerId = ''; pendingControl = 0;
  confirmedResult = null; authoritativeMatchId = null; resultUnavailable = '';
  warning = ''; restorationWarning = ''; errorText = ''; statusText = entryMode === 'create' ? 'Crea una sala privada y comparte su invitación. Piloto: una sala simultánea y tres reservas por día UTC.' : 'Pega la invitación de esta misma ubicación. Se recuperará sólo tu plaza guardada en esta pestaña.';
  lastLobby = ''; lastCountdown = ''; connection = 'idle';
  element('lobby-content').querySelector('[data-invitation-copy]')?.remove();
  element('online-title').textContent = entryMode === 'create' ? 'Crear sala privada' : 'Entrar a una sala';
  visibility(menu, false); visibility(resultPanel, false); visibility(pausePanel, false); visibility(phaseNote, false);
  visibility(onlinePanel, true); visibility(onlineEntry, true); visibility(onlineLobby, false);
  visibility(createButton, entryMode === 'create'); visibility(joinButton, entryMode === 'join');
  inviteLink.required = entryMode === 'join';
  pauseButton.disabled = true; connectionStatus.textContent = 'Sala privada · aún sin conexión'; ownCharacter.textContent = 'Elige tu personaje en el vestíbulo';
  updateOnlineStatus(); updateOnlineControls(); nickname.focus({ preventScroll: true });
}
function goMenu(): void {
  online.leave(); mode = 'solo'; snapshot = null; own = undefined; playerId = '';
  confirmedResult = null; authoritativeMatchId = null; resultUnavailable = '';
  if (location.hash.startsWith('#sala=')) { const url = new URL(location.href); url.hash = ''; history.replaceState(null, '', url.href); }
  started = false; ended = false; technicalEnd = false; inputs = {}; accumulator = 0; previousTime = 0;
  visibility(resultPanel, false); visibility(pausePanel, false); visibility(onlinePanel, false); visibility(menu, true); visibility(phaseNote, false);
  pauseButton.disabled = true; connectionStatus.textContent = 'Individual · sin red'; ownCharacter.textContent = 'Miga';
  element<HTMLButtonElement>('play-button').focus({ preventScroll: true });
}
function focusActiveGame(): void {
  if (started && !ended && state.phase !== 'paused' && !helpDialog.open && !closeRoomDialog.open) canvas.focus({ preventScroll: true });
}
function syncPresence(): void {
  if (mode !== 'online' || !online.connected || !phaseKnown) return;
  const visible = roomPresence(snapshot?.room ?? null, document.hidden && !confirmedResult && !ended);
  if (visible === null) return;
  if (visible !== lastPresence) {
    const seq = online.action({ type: 'presence', visible });
    if (seq !== null) lastPresence = visible;
  }
}
document.addEventListener('keydown', event => {
  if (helpDialog.open || closeRoomDialog.open) return;
  const target = event.target as HTMLElement | null;
  if (target?.matches('input, select, textarea')) return;
  if (event.key === 'm' || event.key === 'M') { if (!event.repeat) void toggleSound(); return; }
  if ((event.key === 'p' || event.key === 'P' || event.key === 'Escape') && started && !ended) {
    event.preventDefault(); if (!event.repeat) { if (mode === 'online') votePause(); else if (state.phase === 'paused') resume(); else pause(); } return;
  }
  const direction = keyDirections[event.key];
  if (direction && document.activeElement === canvas && started && !ended && state.phase !== 'paused') {
    event.preventDefault();
    if (!event.repeat) {
      if (mode === 'online') { const seq = online.action({ type: 'input', direction }); if (seq !== null) prediction.input(seq, direction, performance.now()); }
      else inputs.miga = direction;
    }
  }
});
window.addEventListener('blur', () => {
  inputs = {};
  if (mode === 'online') syncPresence(); else pause('Cambiaste de ventana. La partida no avanza hasta que decidas continuar.');
});
window.addEventListener('focus', syncPresence);
document.addEventListener('visibilitychange', () => {
  previousTime = 0; accumulator = 0;
  if (mode === 'online') syncPresence(); else if (document.hidden) pause('Cambiaste de pestaña. Tus vidas y los poderes quedan en pausa.');
});
window.addEventListener('pagehide', () => { sound.mute(); updateSound(); });
canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
element('play-button').addEventListener('click', startGame);
element('create-room-button').addEventListener('click', () => openOnline('create'));
element('join-room-button').addEventListener('click', () => openOnline('join'));
createButton.addEventListener('click', () => { void online.create(difficultySelect.value as Difficulty, nickname.value); });
joinButton.addEventListener('click', () => online.join(inviteLink.value, nickname.value));
element('online-close').addEventListener('click', goMenu);
element('leave-room').addEventListener('click', goMenu);
for (const button of characterButtons) button.addEventListener('click', () => sendControl({ type: 'select', character: button.dataset.character as CharacterId }));
readyButton.addEventListener('click', () => sendControl({ type: 'ready', ready: !(snapshot?.room.players.find(player => player.playerId === playerId)?.ready ?? false) }));
roomStartButton.addEventListener('click', () => sendControl({ type: 'start' }));
keepWaitingButton.addEventListener('click', () => {
  if (!snapshot || !phaseKnown || pendingControl !== 0 || !isWaitingLobby(snapshot.room) || !snapshot.room.players.some(player => player.playerId === playerId && player.connected) || !online.connected) return;
  sendControl({ type: 'keep_waiting' });
});
closeRoomButton.addEventListener('click', openCloseRoom);
connectionCloseRoomButton.addEventListener('click', openCloseRoom);
cancelCloseRoomButton.addEventListener('click', () => {
  closeRoomDialog.close();
  if (started && !ended) focusActiveGame(); else closeRoomButton.focus({ preventScroll: true });
});
confirmCloseRoomButton.addEventListener('click', () => {
  if (!snapshot || !phaseKnown || pendingControl !== 0 || !canAdministerRoom(snapshot.room, playerId, online.connected)) return;
  sendControl({ type: 'close_room' }); closeRoomDialog.close();
  statusText = 'Cierre de sala solicitado. Esperando la confirmación del servidor.'; updateOnlineStatus();
});
onlineEntry.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.repeat || (event.target !== nickname && event.target !== inviteLink)) return;
  event.preventDefault();
  if (onlineEntryMode === 'create' && !createButton.disabled) createButton.click();
  else if (onlineEntryMode === 'join' && !joinButton.disabled) joinButton.click();
});
element('copy-invite').addEventListener('click', async () => {
  const text = online.invite; if (!text) return;
  try {
    if (!navigator.clipboard) throw new Error('Portapapeles no disponible');
    await navigator.clipboard.writeText(text);
    statusText = 'Invitación copiada. No contiene tu credencial de recuperación.'; errorText = ''; updateOnlineStatus();
  } catch {
    // A selectable, read-only fallback stays in the lobby through later snapshots.
    let field = element('lobby-content').querySelector<HTMLInputElement>('[data-invitation-copy]');
    if (!field) {
      field = document.createElement('input'); field.type = 'text'; field.readOnly = true;
      field.dataset.invitationCopy = 'true'; field.setAttribute('aria-label', 'Invitación privada para copiar'); element('lobby-content').append(field);
    }
    field.value = text;
    statusText = 'No se pudo copiar automáticamente. Selecciona y copia la invitación del campo.'; updateOnlineStatus();
    field.focus(); field.select();
  }
});
againButton.addEventListener('click', () => {
  if (mode === 'solo') startGame();
  else if (technicalEnd || resultUnavailable) goMenu();
  else if (online.connected && phaseKnown && !rematchRequested && snapshot?.room.phase !== 'closed' && snapshot?.room.hostPlayerId === playerId) { const seq = online.action({ type: 'rematch' }); if (seq !== null) { rematchRequested = true; againButton.disabled = true; againButton.textContent = 'Revancha solicitada'; connectionStatus.textContent = 'El servidor comprobará las plazas conectadas y conservará los personajes.'; sound.play('ready'); } }
});
restartButton.addEventListener('click', () => { if (mode === 'solo') startGame(); });
resumeButton.addEventListener('click', resume);
pauseButton.addEventListener('click', () => mode === 'online' ? votePause() : state.phase === 'paused' ? resume() : pause());
soundButton.addEventListener('click', () => { void toggleSound(); });
volumeInput.addEventListener('input', () => { sound.setVolume(Number(volumeInput.value)); updateSound(); });
volumeInput.addEventListener('change', focusActiveGame);
element('help-button').addEventListener('click', openHelp);
element('close-help').addEventListener('click', closeHelp);
element('help-done').addEventListener('click', closeHelp);
element('menu-button').addEventListener('click', goMenu);
const fullscreenButton = element<HTMLButtonElement>('fullscreen-button');
if (!document.fullscreenEnabled) { fullscreenButton.disabled = true; fullscreenButton.textContent = 'Vista normal'; }
fullscreenButton.addEventListener('click', () => {
  const shell = element('board-shell');
  const promise = document.fullscreenElement ? document.exitFullscreen() : shell.requestFullscreen();
  focusActiveGame(); void promise.then(focusActiveGame).catch(() => { fullscreenButton.textContent = 'No se pudo ampliar'; });
});
sound.setVolume(Number(volumeInput.value || 45)); updateSound(); updateHud();
connectionStatus.textContent = 'Individual · sin red'; ownCharacter.textContent = 'Miga';
// Merely opening an invitation never makes a network call or recovers a seat silently.
if (location.hash.startsWith('#sala=')) {
  try { parseInvitation(location.href, location.href); inviteLink.value = location.href; openOnline('join'); }
  catch (error) { openOnline('join'); errorText = (error as Error).message; updateOnlineStatus(); }
}
requestAnimationFrame(frame);
