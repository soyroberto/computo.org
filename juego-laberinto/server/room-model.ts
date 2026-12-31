import type { CharacterId } from '../shared/types.js';

const CHARACTERS: readonly CharacterId[] = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];

export const ROOM_LIMITS = Object.freeze({
  humans: 5,
  minimumHumans: 2,
  ghostTakeoverMs: 3_000,
  reservationMs: 60_000,
  lobbyMs: 15 * 60_000,
  emptyMs: 120_000,
  lobbyIdleMs: 300_000,
  warningMs: 60_000,
  roomMs: 60 * 60_000,
  matchMs: 30 * 60_000,
  activeMs: 20 * 60_000,
});

export type RoomPhase = 'lobby' | 'playing' | 'paused' | 'closed';
export type RoomController = 'human' | 'waiting' | 'ai' | 'none';
export type RoomPauseReason = 'protagonist_offline' | 'all_offline';
export type TechnicalCloseReason =
  | 'lobby_expired'
  | 'lobby_inactive'
  | 'room_empty'
  | 'host_closed'
  | 'room_expired'
  | 'match_expired'
  | 'active_expired'
  | 'protagonist_timeout'
  | 'message_limit'
  | 'runtime_error';
export type RoomErrorCode =
  | 'INVALID_ARGUMENT'
  | 'INVALID_TIME'
  | 'ROOM_CLOSED'
  | 'ROOM_STARTED'
  | 'ROOM_FULL'
  | 'PLAYER_EXISTS'
  | 'PLAYER_NOT_FOUND'
  | 'PLAYER_OFFLINE'
  | 'PLAYER_CONNECTED'
  | 'CHARACTER_INVALID'
  | 'CHARACTER_TAKEN'
  | 'CHARACTER_REQUIRED'
  | 'ROLES_LOCKED'
  | 'HOST_ONLY'
  | 'NOT_ENOUGH_HUMANS'
  | 'PROTAGONIST_REQUIRED'
  | 'NOT_ALL_READY'
  | 'INVALID_RESUME_SECRET'
  | 'RESUME_EXPIRED'
  | 'PAUSE_LIMIT'
  | 'NOT_PLAYING'
  | 'RESULT_REQUIRED';

export class RoomError extends Error {
  constructor(public readonly code: RoomErrorCode, message: string) {
    super(message);
    this.name = 'RoomError';
  }
}

export interface RoomPlayerSnapshot {
  playerId: string;
  nickname: string;
  character: CharacterId | null;
  ready: boolean;
  connected: boolean;
  /** Ausencia de control; omitir equivale a presencia para clientes anteriores. */
  present?: boolean;
  absentSince?: number | null;
  controller: RoomController;
  /** Corte de transporte actual; se limpia al recuperar con autenticación válida. */
  disconnectedAt: number | null;
  reservationExpiresAt: number | null;
  reservationExpired: boolean;
}

export interface RoomRoleSnapshot {
  character: CharacterId;
  playerId: string | null;
  controller: RoomController;
}

export interface TechnicalClosure {
  kind: 'technical';
  reason: TechnicalCloseReason;
  at: number;
  winner: null;
}

export interface RoomSnapshot {
  phase: RoomPhase;
  createdAt: number;
  lastActivityAt: number;
  emptySince: number | null;
  expiresAt: number;
  expiryReason: TechnicalCloseReason;
  startedAt: number | null;
  hostPlayerId: string | null;
  players: RoomPlayerSnapshot[];
  roles: RoomRoleSnapshot[];
  pauseReasons: RoomPauseReason[];
  activeMs: number;
  closure: TechnicalClosure | null;
  /** Este modelo no calcula resultados del motor ni adjudica victorias. */
  winner: null;
}

interface RoomPlayer {
  playerId: string;
  nickname: string;
  resumeSecretHash: string | null;
  character: CharacterId | null;
  ready: boolean;
  connected: boolean;
  present?: boolean;
  absentSince?: number | null;
  disconnectedAt: number | null;
  reservationExpiresAt: number | null;
  reservationExpired: boolean;
}

/** Sólo storage del servidor: jamás usar como snapshot o payload del cliente. */
export interface PrivateRoomCheckpoint {
  format: 1;
  createdAt: number;
  now: number;
  /** Opcionales para restaurar checkpoints formato 1 anteriores a estos plazos. */
  lastActivityAt?: number;
  emptySince?: number | null;
  phase: RoomPhase;
  startedAt: number | null;
  hostPlayerId: string | null;
  players: RoomPlayer[];
  activeMs: number;
  closure: TechnicalClosure | null;
  pauseUsed: number;
  pauseUntil: number | null;
  pauseVotes: string[];
  result: boolean;
}

/**
 * Estado puro, sin motor, reloj de pared, sockets ni autenticación de transporte.
 * El adaptador debe generar y hashear secretos reales, validar la invitación,
 * autorizar playerId y llamar update con tiempo monótono antes de cada tick.
 * resume compara únicamente el hash opaco recibido: no genera credenciales.
 * Cada corte real tiene su plazo; una recuperación válida cancela ese corte.
 */
export class RoomModel {
  private readonly createdAt: number;
  private now: number;
  private lastActivityAt: number;
  private emptySince: number | null;
  private phase: RoomPhase = 'lobby';
  private startedAt: number | null = null;
  private hostPlayerId: string | null = null;
  private readonly players = new Map<string, RoomPlayer>();
  private pauseReasons: RoomPauseReason[] = [];
  private activeMs = 0;
  private closure: TechnicalClosure | null = null;
  private pauseUsed = 0;
  private pauseUntil: number | null = null;
  private readonly pauseVotes = new Set<string>();
  private result = false;

  constructor(options: { invitationId: string; createdAt: number }) {
    if (!options || !nonempty(options.invitationId)) {
      throw new RoomError('INVALID_ARGUMENT', 'La invitación debe tener un identificador.');
    }
    if (!Number.isFinite(options.createdAt) || options.createdAt < 0) {
      throw new RoomError('INVALID_TIME', 'La fecha de creación debe ser finita y no negativa.');
    }
    // La invitación no es un secreto de recuperación y no se conserva en snapshots.
    this.createdAt = options.createdAt;
    this.now = options.createdAt;
    this.lastActivityAt = options.createdAt;
    this.emptySince = options.createdAt;
  }

  exportPrivate(): PrivateRoomCheckpoint {
    return { format: 1, createdAt: this.createdAt, now: this.now, phase: this.phase,
      lastActivityAt: this.lastActivityAt, emptySince: this.emptySince,
      startedAt: this.startedAt, hostPlayerId: this.hostPlayerId,
      players: [...this.players.values()].map(p => ({ ...p })), activeMs: this.activeMs,
      closure: this.closure ? { ...this.closure } : null, pauseUsed: this.pauseUsed,
      pauseUntil: this.pauseUntil, pauseVotes: [...this.pauseVotes], result: this.result };
  }

  static restorePrivate(data: PrivateRoomCheckpoint): RoomModel {
    if (data.format !== 1 || data.players.length > ROOM_LIMITS.humans) throw new Error('Checkpoint de sala incompatible.');
    const model = new RoomModel({ invitationId: 'storage-private', createdAt: data.createdAt });
    model.now = data.now; model.phase = data.phase; model.startedAt = data.startedAt;
    // Migración con el reloj guardado: restaurar nunca concede tiempo de pared nuevo.
    model.lastActivityAt = data.lastActivityAt ?? data.now;
    model.emptySince = data.emptySince === undefined
      ? (data.players.some(p => p.connected) ? null : data.now) : data.emptySince;
    model.hostPlayerId = data.hostPlayerId; model.activeMs = data.activeMs;
    model.closure = data.closure ? { ...data.closure } : null;
    model.pauseUsed = data.pauseUsed; model.pauseUntil = data.pauseUntil; model.result = data.result;
    for (const saved of data.players) {
      const p = { ...saved };
      // Un checkpoint antiguo puede arrastrar el plazo de una caída ya resuelta.
      // Sólo el transporte conectado con credencial aún válida lo cancela:
      // jamás reconstruir secretos invalidados por la política anterior.
      if (p.reservationExpired || !nonempty(p.resumeSecretHash)) {
        p.connected = false; p.reservationExpired = true; p.resumeSecretHash = null;
      } else if (p.connected) {
        p.disconnectedAt = null; p.reservationExpiresAt = null;
      }
      p.present = p.connected && (data.startedAt === null || data.result || p.present !== false);
      p.absentSince = p.present ? null : (p.absentSince ?? p.disconnectedAt ?? data.now);
      model.players.set(p.playerId, p);
    }
    for (const id of data.pauseVotes) model.pauseVotes.add(id);
    model.reconcile();
    return model;
  }

  pauseState(): { votes: string[]; used: number; until: number | null } {
    return { votes: [...this.pauseVotes], used: this.pauseUsed, until: this.pauseUntil };
  }

  requestPause(playerId: string, now: number): RoomSnapshot {
    this.update(now); this.requireOpen(); this.requireConnected(playerId);
    if (this.startedAt === null || this.result) throw new RoomError('NOT_PLAYING', 'La pausa requiere una partida en curso.');
    if (this.pauseUntil !== null) throw new RoomError('NOT_PLAYING', 'Ya existe una pausa acordada.');
    if (this.pauseUsed >= 2) throw new RoomError('PAUSE_LIMIT', 'Esta sala ya utilizó sus dos pausas.');
    this.pauseVotes.add(playerId);
    this.reconcile();
    return this.snapshot();
  }

  finishMatch(now: number): void {
    this.update(now); this.requireOpen(); this.result = true;
    for (const player of this.players.values()) {
      if (player.connected) { player.present = true; player.absentSince = null; }
    }
    this.pauseUntil = null; this.pauseVotes.clear(); this.reconcile();
  }

  rematch(playerId: string, now: number): RoomSnapshot {
    this.update(now); this.requireOpen(); this.requireConnected(playerId);
    if (playerId !== this.hostPlayerId) throw new RoomError('HOST_ONLY', 'Sólo el anfitrión puede pedir revancha.');
    if (!this.result) throw new RoomError('RESULT_REQUIRED', 'La revancha sólo está disponible después del resultado.');
    const connected = [...this.players.values()].filter(p => p.connected);
    if (connected.length < 2) throw new RoomError('NOT_ENOUGH_HUMANS', 'Se necesitan al menos dos personas conectadas.');
    if (!connected.some(p => p.character === 'miga')) throw new RoomError('PROTAGONIST_REQUIRED', 'Miga debe estar conectada.');
    this.result = false; this.pauseVotes.clear(); this.pauseUntil = null; this.reconcile();
    return this.snapshot();
  }

  join(input: { playerId: string; nickname: string; resumeSecretHash: string }, now: number): RoomSnapshot {
    this.update(now);
    this.requireLobby();
    if (!input || !nonempty(input.playerId) || !nonempty(input.nickname) || !nonempty(input.resumeSecretHash)) {
      throw new RoomError('INVALID_ARGUMENT', 'Se requieren jugador, apodo y hash de recuperación.');
    }
    if (this.players.has(input.playerId)) {
      throw new RoomError('PLAYER_EXISTS', 'Esta plaza ya existe; utiliza la recuperación.');
    }
    if (this.players.size >= ROOM_LIMITS.humans) {
      throw new RoomError('ROOM_FULL', 'La sala admite como máximo cinco personas.');
    }
    this.players.set(input.playerId, {
      playerId: input.playerId,
      nickname: input.nickname.trim(),
      resumeSecretHash: input.resumeSecretHash,
      character: null,
      ready: false,
      connected: true,
      present: true,
      absentSince: null,
      disconnectedAt: null,
      reservationExpiresAt: null,
      reservationExpired: false,
    });
    this.lastActivityAt = this.now;
    this.reconcile();
    return this.snapshot();
  }

  select(playerId: string, character: CharacterId, now: number): RoomSnapshot {
    this.update(now);
    this.requireOpen();
    if (this.startedAt !== null) {
      throw new RoomError('ROLES_LOCKED', 'Los personajes quedan bloqueados al iniciar.');
    }
    const player = this.requireConnected(playerId);
    if (!CHARACTERS.includes(character)) {
      throw new RoomError('CHARACTER_INVALID', 'El personaje no existe.');
    }
    const occupant = [...this.players.values()].find((other) => other.character === character);
    if (occupant && occupant !== player) {
      throw new RoomError('CHARACTER_TAKEN', 'Otra persona ya ocupa este personaje.');
    }
    // Validar antes de liberar la plaza anterior mantiene la selección atómica.
    if (player.character !== character) {
      player.character = character;
      player.ready = false;
      this.lastActivityAt = this.now;
    }
    return this.snapshot();
  }

  /** Sin reloj implícito: el adaptador puede llamar update(now) antes de marcar listo. */
  setReady(playerId: string, ready: boolean): RoomSnapshot {
    this.requireLobby();
    const player = this.requireConnected(playerId);
    if (typeof ready !== 'boolean') {
      throw new RoomError('INVALID_ARGUMENT', 'El estado listo debe ser booleano.');
    }
    if (ready && player.character === null) {
      throw new RoomError('CHARACTER_REQUIRED', 'Elige un personaje antes de marcarte listo.');
    }
    if (player.ready !== ready) {
      player.ready = ready;
      this.lastActivityAt = this.now;
    }
    return this.snapshot();
  }

  closeRoom(actorId: string, now: number): RoomSnapshot {
    this.update(now); this.requireOpen(); this.requireConnected(actorId);
    if (actorId !== this.hostPlayerId) throw new RoomError('HOST_ONLY', 'Sólo el anfitrión puede cerrar la sala.');
    this.finishTechnical('host_closed', now);
    return this.snapshot();
  }

  removePlayer(actorId: string, targetId: string, now: number): RoomSnapshot {
    this.update(now); this.requireLobby(); this.requireConnected(actorId);
    if (actorId !== this.hostPlayerId) throw new RoomError('HOST_ONLY', 'Sólo el anfitrión puede retirar participantes.');
    if (actorId === targetId) throw new RoomError('INVALID_ARGUMENT', 'No puedes retirarte con esta acción.');
    const target = this.requirePlayer(targetId);
    if (target.connected) throw new RoomError('PLAYER_CONNECTED', 'Sólo se pueden retirar participantes desconectados.');
    this.players.delete(targetId);
    this.lastActivityAt = this.now;
    this.reconcile();
    return this.snapshot();
  }

  keepWaiting(actorId: string, now: number): RoomSnapshot {
    this.update(now); this.requireLobby(); this.requireConnected(actorId);
    this.lastActivityAt = this.now;
    return this.snapshot();
  }

  start(playerId: string, now: number): RoomSnapshot {
    this.update(now);
    this.requireLobby();
    this.requireConnected(playerId);
    if (playerId !== this.hostPlayerId) {
      throw new RoomError('HOST_ONLY', 'Sólo el anfitrión puede iniciar la partida.');
    }
    const people = [...this.players.values()];
    if (people.filter((player) => player.connected).length < ROOM_LIMITS.minimumHumans) {
      throw new RoomError('NOT_ENOUGH_HUMANS', 'Se necesitan al menos dos personas conectadas.');
    }
    if (!people.some((player) => player.character === 'miga' && player.connected)) {
      throw new RoomError('PROTAGONIST_REQUIRED', 'Miga debe estar controlada por una persona conectada.');
    }
    if (people.some((player) => !player.connected)) {
      throw new RoomError('PLAYER_OFFLINE', 'Todas las plazas humanas deben estar conectadas al iniciar.');
    }
    if (people.some((player) => player.character === null)) {
      throw new RoomError('CHARACTER_REQUIRED', 'Todas las personas deben elegir personaje.');
    }
    if (people.some((player) => !player.ready)) {
      throw new RoomError('NOT_ALL_READY', 'Todas las personas deben estar listas.');
    }
    this.startedAt = now;
    this.phase = 'playing';
    this.reconcile();
    return this.snapshot();
  }

  /** Atención no es transporte: no altera reservas, preparación, actividad ni host. */
  setPresence(playerId: string, present: boolean, now: number): RoomSnapshot {
    this.update(now); this.requireOpen();
    const player = this.requireConnected(playerId);
    if (typeof present !== 'boolean') throw new RoomError('INVALID_ARGUMENT', 'La presencia debe ser booleana.');
    const effective = this.startedAt === null || this.result || present;
    if (effective) { player.present = true; player.absentSince = null; }
    else if (player.present !== false) { player.present = false; player.absentSince = now; }
    this.reconcile();
    return this.snapshot();
  }

  disconnect(playerId: string, now: number): RoomSnapshot {
    this.update(now);
    this.requireOpen();
    const player = this.requirePlayer(playerId);
    if (player.connected) {
      player.connected = false;
      player.present = false;
      player.absentSince ??= now;
      if (this.startedAt === null) player.ready = false;
      if (!player.reservationExpired) {
        player.disconnectedAt = now;
        player.reservationExpiresAt = now + ROOM_LIMITS.reservationMs;
      }
    }
    this.reconcile();
    return this.update(now);
  }

  resume(playerId: string, secretHash: string, now: number): RoomSnapshot {
    this.update(now);
    this.requireOpen();
    const player = this.requirePlayer(playerId);
    if (player.reservationExpired) {
      throw new RoomError('RESUME_EXPIRED', 'El plazo de recuperación de esta desconexión terminó.');
    }
    if (!nonempty(secretHash) || player.resumeSecretHash !== secretHash) {
      throw new RoomError('INVALID_RESUME_SECRET', 'El secreto de recuperación no coincide.');
    }
    player.connected = true;
    player.present = true; player.absentSince = null;
    player.disconnectedAt = null; player.reservationExpiresAt = null; player.reservationExpired = false;
    this.reconcile();
    return this.snapshot();
  }

  leave(playerId: string, now: number): RoomSnapshot {
    this.update(now);
    this.requireOpen();
    this.requirePlayer(playerId);
    if (this.startedAt !== null) {
      // En partida abandonar equivale a ausencia, nunca a expulsión o cambio de rol.
      return this.disconnect(playerId, now);
    }
    this.players.delete(playerId);
    this.reconcile();
    return this.snapshot();
  }

  update(now: number): RoomSnapshot {
    this.validateTime(now);
    this.now = now;
    if (this.phase === 'closed') return this.snapshot();
    if (this.pauseUntil !== null && now >= this.pauseUntil) {
      this.pauseUntil = null; this.pauseVotes.clear();
    }

    // Elegir el primer vencimiento real, incluso si el adaptador llega tarde.
    const deadline = this.nextExpiry();
    for (const [id, player] of this.players) {
      if (!player.connected && player.reservationExpiresAt !== null && now >= player.reservationExpiresAt) {
        player.reservationExpired = true;
        player.resumeSecretHash = null;
        if (this.startedAt === null && !player.connected) this.players.delete(id);
      }
    }
    if (now >= deadline.at) {
      this.finishTechnical(deadline.reason, deadline.at);
    } else {
      this.reconcile();
    }
    return this.snapshot();
  }

  /** Tiempo activo suministrado por el futuro adaptador; no avanza simulación alguna. */
  accumulateActive(delta: number): RoomSnapshot {
    if (!Number.isFinite(delta) || delta < 0) {
      throw new RoomError('INVALID_TIME', 'El tiempo activo debe ser finito y no negativo.');
    }
    if (this.phase === 'playing' && !this.result) {
      this.activeMs = Math.min(ROOM_LIMITS.activeMs, this.activeMs + delta);
      if (this.activeMs >= ROOM_LIMITS.activeMs) this.finishTechnical('active_expired', this.now);
    }
    return this.snapshot();
  }

  /** Sólo cierre técnico: no debe usarse para representar victoria ni derrota del motor. */
  closeTechnical(reason: TechnicalCloseReason, now: number): RoomSnapshot {
    this.update(now);
    if (!['lobby_expired', 'lobby_inactive', 'room_empty', 'host_closed', 'room_expired', 'match_expired', 'active_expired', 'protagonist_timeout', 'message_limit', 'runtime_error'].includes(reason)) {
      throw new RoomError('INVALID_ARGUMENT', 'El motivo de cierre técnico no existe.');
    }
    if (this.phase !== 'closed') this.finishTechnical(reason, now);
    return this.snapshot();
  }

  /** Copias nuevas y explícitas: nunca devuelve invitación, hashes ni objetos internos. */
  snapshot(): RoomSnapshot {
    const players: RoomPlayerSnapshot[] = [...this.players.values()].map((player) => ({
      playerId: player.playerId,
      nickname: player.nickname,
      character: player.character,
      ready: player.ready,
      connected: player.connected,
      present: player.present !== false,
      absentSince: player.absentSince ?? null,
      controller: this.controller(player),
      disconnectedAt: player.disconnectedAt,
      reservationExpiresAt: player.reservationExpiresAt,
      reservationExpired: player.reservationExpired,
    }));
    const roles: RoomRoleSnapshot[] = CHARACTERS.map((character) => {
      const occupant = [...this.players.values()].find((player) => player.character === character);
      return {
        character,
        playerId: occupant?.playerId ?? null,
        controller: occupant ? this.controller(occupant) : (this.startedAt !== null && character !== 'miga' ? 'ai' : 'none'),
      };
    });
    const expiry = this.closure ?? this.nextExpiry();
    return {
      phase: this.phase,
      createdAt: this.createdAt,
      lastActivityAt: this.lastActivityAt,
      emptySince: this.emptySince,
      expiresAt: expiry.at,
      expiryReason: expiry.reason,
      startedAt: this.startedAt,
      hostPlayerId: this.hostPlayerId,
      players,
      roles,
      pauseReasons: [...this.pauseReasons],
      activeMs: this.activeMs,
      closure: this.closure ? { ...this.closure } : null,
      winner: null,
    };
  }

  private nextExpiry(): { at: number; reason: TechnicalCloseReason } {
    const deadlines: { at: number; reason: TechnicalCloseReason }[] = [
      { at: this.createdAt + ROOM_LIMITS.roomMs, reason: 'room_expired' },
    ];
    if (this.startedAt === null) {
      deadlines.push({ at: this.createdAt + ROOM_LIMITS.lobbyMs, reason: 'lobby_expired' });
      deadlines.push({ at: this.lastActivityAt + ROOM_LIMITS.lobbyIdleMs, reason: 'lobby_inactive' });
    } else {
      deadlines.push({ at: this.startedAt + ROOM_LIMITS.matchMs, reason: 'match_expired' });
      const protagonist = [...this.players.values()].find(player => player.character === 'miga');
      if (!this.result && protagonist && !protagonist.connected && protagonist.reservationExpiresAt !== null) {
        deadlines.push({ at: protagonist.reservationExpiresAt, reason: 'protagonist_timeout' });
      }
    }
    if (this.emptySince !== null) deadlines.push({ at: this.emptySince + ROOM_LIMITS.emptyMs, reason: 'room_empty' });
    return deadlines.sort((a, b) => a.at - b.at)[0];
  }

  private controller(player: RoomPlayer): RoomController {
    if (player.character === null) return 'none';
    if (player.connected && player.present !== false) return 'human';
    if (this.startedAt === null || player.character === 'miga') return 'waiting';
    const absentSince = player.absentSince ?? player.disconnectedAt;
    return player.reservationExpired || (absentSince !== null && this.now >= absentSince + ROOM_LIMITS.ghostTakeoverMs)
      ? 'ai' : 'waiting';
  }

  private reconcile(): void {
    if (this.phase === 'closed') return;
    const currentHost = this.hostPlayerId === null ? undefined : this.players.get(this.hostPlayerId);
    if (!currentHost?.connected) {
      this.hostPlayerId = [...this.players.values()].find((player) => player.connected)?.playerId ?? null;
    }
    for (const id of this.pauseVotes) if (!this.players.get(id)?.connected) this.pauseVotes.delete(id);
    const connected = [...this.players.values()].filter(p => p.connected);
    // Sólo la transición a cero inicia ausencia; limpiar plazas o alarmas no la aplaza.
    if (connected.length > 0) this.emptySince = null;
    else if (this.emptySince === null) this.emptySince = this.now;
    if (!this.result && this.startedAt !== null && this.pauseUntil === null && connected.length > 0 && this.pauseUsed < 2 && connected.every(p => this.pauseVotes.has(p.playerId))) {
      this.pauseUsed++; this.pauseUntil = this.now + 30_000; this.pauseVotes.clear();
    }
    this.pauseReasons = [];
    if (this.startedAt !== null) {
      const people = [...this.players.values()];
      if (!this.result) {
        if (people.some((player) => player.character === 'miga' && (!player.connected || player.present === false))) {
          this.pauseReasons.push('protagonist_offline');
        }
        if (!people.some((player) => player.connected && player.present !== false)) this.pauseReasons.push('all_offline');
      }
      this.phase = this.pauseReasons.length > 0 || this.pauseUntil !== null ? 'paused' : 'playing';
    }
  }

  private finishTechnical(reason: TechnicalCloseReason, at: number): void {
    this.phase = 'closed';
    this.pauseReasons = [];
    this.closure = { kind: 'technical', reason, at, winner: null };
  }

  private validateTime(now: number): void {
    if (!Number.isFinite(now) || now < this.now) {
      throw new RoomError('INVALID_TIME', 'El tiempo debe ser finito y no retroceder.');
    }
  }

  private requireOpen(): void {
    if (this.phase === 'closed') throw new RoomError('ROOM_CLOSED', 'La sala está cerrada.');
  }

  private requireLobby(): void {
    this.requireOpen();
    if (this.startedAt !== null) throw new RoomError('ROOM_STARTED', 'La partida ya comenzó.');
  }

  private requirePlayer(playerId: string): RoomPlayer {
    const player = this.players.get(playerId);
    if (!player) throw new RoomError('PLAYER_NOT_FOUND', 'La plaza no existe.');
    return player;
  }

  private requireConnected(playerId: string): RoomPlayer {
    const player = this.requirePlayer(playerId);
    if (!player.connected) throw new RoomError('PLAYER_OFFLINE', 'La persona no está conectada.');
    return player;
  }
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Helpers privados del backend; no se reexportan desde el protocolo. */
export const exportRoomModel = (model: RoomModel): PrivateRoomCheckpoint => model.exportPrivate();
export const restoreRoomModel = (data: PrivateRoomCheckpoint): RoomModel => RoomModel.restorePrivate(data);
