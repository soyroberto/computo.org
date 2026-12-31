import { PROTOCOL_VERSION } from '../shared/protocol.js';
import type { AdmissionStatus, ClientMessage, OnlineSnapshot, RoomTicket, ServerMessage } from '../shared/protocol.js';
import type { Difficulty, GameEvent } from '../shared/types.js';

export interface Invitation { roomId: string; invitation: string; }
const TOKEN = /^[A-Za-z0-9_-]{1,128}$/;
const SECRET = /^[A-Za-z0-9_-]{8,256}$/;
export function gameEndpoint(relative: string, locationHref: string): URL {
  const base = new URL(locationHref);
  if (base.protocol !== 'https:' && base.protocol !== 'http:') throw new Error('El juego necesita una ubicación HTTP o HTTPS.');
  return new URL(relative, base);
}
export function parseInvitation(text: string, locationHref: string): Invitation {
  const base = new URL(locationHref);
  let url: URL;
  try { url = new URL(text.trim(), base); } catch { throw new Error('Pega una invitación válida de este juego.'); }
  if (!text.trim() || !['https:', 'http:'].includes(base.protocol) || url.protocol !== base.protocol || url.origin !== base.origin || url.pathname !== base.pathname || url.search !== base.search || url.username || url.password) throw new Error('La invitación debe pertenecer a esta misma ubicación del juego.');
  const match = /^#sala=([A-Za-z0-9_-]{1,128})\.([A-Za-z0-9_-]{1,128})$/.exec(url.hash);
  if (!match) throw new Error('La invitación debe terminar en #sala=identificador.invitación.');
  return { roomId: match[1], invitation: match[2] };
}
export function invitationText(ticket: Invitation, locationHref: string): string {
  if (!TOKEN.test(ticket.roomId) || !TOKEN.test(ticket.invitation)) throw new Error('La sala recibió una invitación no válida.');
  const base = new URL(locationHref);
  base.hash = '';
  return `${base.href}#sala=${ticket.roomId}.${ticket.invitation}`;
}

export interface Recovery {
  version: string; roomId: string; playerId: string; resumeSecret: string; seq: number; deadline: number | null;
}
export interface TabStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void; }
export function recoveryKey(roomId: string): string { return `laberinto-c:recovery:v1:${roomId}`; }
/** Only the requested room is read; never enumerate or use another room's identity. */
export class RecoveryStore {
  private warned = false;
  constructor(private storage: TabStorage | null, private warning: (message: string) => void = () => {}) {}
  private unavailable(): void {
    if (!this.warned) this.warning('La recuperación de esta pestaña no está disponible. Si recargas o cierras, podrías perder tu plaza.');
    this.warned = true;
  }
  load(roomId: string): Recovery | null {
    if (!this.storage) { this.unavailable(); return null; }
    try {
      const text = this.storage.getItem(recoveryKey(roomId));
      if (!text) return null;
      const item = JSON.parse(text) as Recovery;
      if (item.version !== PROTOCOL_VERSION || item.roomId !== roomId || !TOKEN.test(item.playerId) || !SECRET.test(item.resumeSecret) || !Number.isSafeInteger(item.seq) || item.seq < 0 || !(item.deadline === null || (Number.isFinite(item.deadline) && item.deadline >= 0))) {
        this.storage.removeItem(recoveryKey(roomId));
        this.unavailable();
        return null;
      }
      return item;
    } catch { this.unavailable(); return null; }
  }
  save(item: Recovery): void {
    if (!this.storage) { this.unavailable(); return; }
    try { this.storage.setItem(recoveryKey(item.roomId), JSON.stringify(item)); } catch { this.unavailable(); }
  }
  check(item: Recovery): void {
    if (!this.storage) { this.unavailable(); return; }
    const stored = this.load(item.roomId);
    if (!stored || stored.playerId !== item.playerId || stored.resumeSecret !== item.resumeSecret) this.unavailable();
  }
  remove(roomId: string): void {
    try { this.storage?.removeItem(recoveryKey(roomId)); } catch { this.unavailable(); }
  }
}

/** Ignore old revisions and retired epochs. Effects belong to epoch:match:event. */
export class SnapshotGate {
  private epoch = '';
  private revision = -1;
  private matchId = -1;
  private retired = new Set<string>();
  private events = new Set<string>();
  reset(): void { this.epoch = ''; this.revision = -1; this.matchId = -1; this.retired.clear(); this.events.clear(); }
  accept(snapshot: OnlineSnapshot, suppressEvents = false): GameEvent[] | null {
    if (snapshot.version !== PROTOCOL_VERSION || !Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0 || !snapshot.epoch || !Number.isSafeInteger(snapshot.matchId) || this.retired.has(snapshot.epoch)) return null;
    if (snapshot.epoch === this.epoch && (snapshot.revision <= this.revision || snapshot.matchId < this.matchId)) return null;
    if (this.epoch && snapshot.epoch !== this.epoch) this.retired.add(this.epoch);
    this.epoch = snapshot.epoch; this.revision = snapshot.revision; this.matchId = snapshot.matchId;
    const fresh: GameEvent[] = [];
    for (const event of snapshot.events) {
      const key = `${snapshot.epoch}:${snapshot.matchId}:${event.id}`;
      if (this.events.has(key)) continue;
      this.events.add(key);
      if (!suppressEvents) fresh.push(event);
    }
    return fresh;
  }
}

type Sequenced = Exclude<ClientMessage, { type: 'join' | 'resume' }>;
type WithoutSeq<T> = T extends unknown ? Omit<T, 'seq'> : never;
export type RoomAction = WithoutSeq<Sequenced>;
export type ConnectionStatus = 'idle' | 'checking' | 'connecting' | 'connected' | 'reconnecting' | 'closed';
export interface OnlineFailure { scope: 'player' | 'room' | 'connection'; code: string; }
export interface OnlineCallbacks {
  status(status: ConnectionStatus, message: string): void;
  snapshot(snapshot: OnlineSnapshot, events: GameEvent[]): void;
  identity(playerId: string): void;
  warning(message: string): void;
  error(message: string, terminal: boolean, failure?: OnlineFailure): void;
  reset(): void;
}
interface Socket {
  readyState: number; bufferedAmount: number;
  onopen: ((event: Event) => void) | null;
  onmessage: ((event: MessageEvent) => void) | null;
  onclose: ((event: CloseEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  send(data: string): void; close(code?: number, reason?: string): void;
}
type Timer = ReturnType<typeof setTimeout>;
export interface OnlineDependencies {
  locationHref: string;
  fetcher?: typeof fetch;
  socketFactory?: (url: string) => Socket;
  storage?: TabStorage | null;
  now?: () => number;
  random?: () => number;
  setTimer?: (handler: () => void, delay: number) => Timer;
  clearTimer?: (timer: Timer) => void;
}

class HttpError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export function roomClosureMessage(reason?: string): string {
  const messages: Record<string, string> = {
    host_closed: 'El anfitrión cerró la sala para todos. Se libera el cupo simultáneo; la reserva diaria no se devuelve.',
    room_empty: 'La sala se cerró tras dos minutos sin participantes conectados. Se liberó el cupo simultáneo.',
    lobby_inactive: 'La sala se cerró tras cinco minutos sin actividad en el vestíbulo. Se liberó el cupo simultáneo.',
    lobby_expired: 'El vestíbulo alcanzó su límite de quince minutos. Se liberó el cupo simultáneo.',
  };
  return messages[reason ?? ''] ?? 'La sala se cerró por un límite o un problema técnico, sin adjudicar derrota.';
}

export class OnlineClient {
  private generation = 0;
  private abort: AbortController | null = null;
  private socket: Socket | null = null;
  private timers = new Set<Timer>();
  private handshakeTimer: Timer | null = null;
  private pongTimer: Timer | null = null;
  private queueTimer: Timer | null = null;
  private ticket: Invitation | null = null;
  private recovery: Recovery | null = null;
  private nickname = '';
  private retry = 0;
  private deadline: number | null = null;
  private gate = new SnapshotGate();
  private online = false;
  private stopped = true;
  private sequence = 0;
  private queue: Sequenced[] = [];
  private tokens = 6;
  private tokenTime = 0;
  private fetcher: typeof fetch;
  private socketFactory: (url: string) => Socket;
  private now: () => number;
  private random: () => number;
  private setTimer: (handler: () => void, delay: number) => Timer;
  private clearTimer: (timer: Timer) => void;
  private store: RecoveryStore;
  constructor(private callbacks: OnlineCallbacks, private deps: OnlineDependencies) {
    this.fetcher = deps.fetcher ?? ((...args) => fetch(...args));
    this.socketFactory = deps.socketFactory ?? (url => new WebSocket(url));
    this.now = deps.now ?? Date.now;
    this.random = deps.random ?? Math.random;
    this.setTimer = deps.setTimer ?? ((fn, delay) => setTimeout(fn, delay));
    this.clearTimer = deps.clearTimer ?? (timer => clearTimeout(timer));
    let storage: TabStorage | null = deps.storage ?? null;
    if (deps.storage === undefined) { try { storage = window.sessionStorage; } catch { /* Report on first use, not in individual. */ } }
    this.store = new RecoveryStore(storage, message => callbacks.warning(message));
  }
  get connected(): boolean { return this.online && !this.stopped; }
  get roomId(): string | null { return this.ticket?.roomId ?? null; }
  get playerId(): string | null { return this.recovery?.playerId ?? null; }
  get invite(): string | null { return this.ticket ? invitationText(this.ticket, this.deps.locationHref) : null; }
  private timer(fn: () => void, delay: number): Timer {
    const handle = this.setTimer(() => { this.timers.delete(handle); fn(); }, Math.max(0, delay));
    this.timers.add(handle); return handle;
  }
  private untimer(handle: Timer | null): void { if (handle !== null) { this.clearTimer(handle); this.timers.delete(handle); } }
  private cleanConnection(): void {
    for (const handle of this.timers) this.clearTimer(handle);
    this.timers.clear();
    this.handshakeTimer = null; this.pongTimer = null; this.queueTimer = null;
    this.abort?.abort(); this.abort = null;
    const socket = this.socket;
    this.socket = null; this.online = false; this.queue = [];
    if (socket) {
      socket.onopen = null; socket.onmessage = null; socket.onclose = null; socket.onerror = null;
      try { socket.close(1000, 'Cliente desconectado'); } catch { /* Already closed. */ }
    }
  }
  private begin(): number {
    if (!this.stopped) this.leave();
    this.generation++;
    this.cleanConnection(); this.stopped = false;
    this.ticket = null; this.recovery = null; this.sequence = 0; this.deadline = null; this.retry = 0;
    this.gate.reset(); this.callbacks.reset();
    return this.generation;
  }
  private live(generation: number): boolean { return !this.stopped && this.generation === generation; }
  private async request(path: string, generation: number, body?: unknown): Promise<unknown> {
    this.abort ??= new AbortController();
    const response = await this.fetcher(gameEndpoint(path, this.deps.locationHref), {
      method: body === undefined ? 'GET' : 'POST', credentials: 'same-origin', signal: this.abort.signal,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    if (!this.live(generation)) throw new Error('Solicitud cancelada.');
    let data: unknown;
    try { data = await response.json(); } catch { throw new Error('El servicio no devolvió una respuesta válida. El individual sigue disponible.'); }
    if (!response.ok) {
      const message = data && typeof data === 'object' && 'message' in data && typeof data.message === 'string' ? data.message : 'No se pudo abrir la sala; el piloto puede estar ocupado o haber agotado su cupo.';
      throw new HttpError(message, response.status);
    }
    return data;
  }
  async create(difficulty: Difficulty, nickname: string): Promise<void> {
    if (!this.validNickname(nickname)) return;
    const generation = this.begin(); this.nickname = nickname.trim();
    this.callbacks.status('checking', 'Comprobando disponibilidad del piloto…');
    try {
      let status: AdmissionStatus | null = null;
      try { status = await this.request('./api/status', generation) as AdmissionStatus; }
      catch (error) {
        if (!this.live(generation)) return;
        // Browsers may omit Origin on a same-origin GET. Only the explicit POST
        // can reserve a room; it still validates origin, version and all quotas.
        if (!(error instanceof HttpError) || error.status !== 403) throw error;
        this.callbacks.warning('No se pudo consultar la disponibilidad previa. La solicitud de creación comprobará los límites del piloto.');
      }
      if (!this.live(generation)) return;
      if (status && status.version !== PROTOCOL_VERSION) throw new Error('La versión del servicio no coincide. Recarga el juego.');
      if (status && !status.available) throw new Error(status.dailyRemaining === 0
        ? 'Se agotaron las tres reservas diarias del piloto. Se renuevan a las 00:00 UTC; cerrar una sala no devuelve una reserva. El individual sigue disponible.'
        : `El único cupo simultáneo está ocupado. Entra con la invitación vigente o pide al anfitrión que cierre su sala; también caduca automáticamente. Quedan ${status.dailyRemaining} reservas hoy. El individual sigue disponible.`);
      const ticket = await this.request('./api/rooms', generation, { version: PROTOCOL_VERSION, difficulty }) as RoomTicket;
      if (!this.live(generation)) return;
      if (ticket.version !== PROTOCOL_VERSION || !TOKEN.test(ticket.roomId) || !TOKEN.test(ticket.invitation)) throw new Error('La respuesta de creación no es válida.');
      this.ticket = { roomId: ticket.roomId, invitation: ticket.invitation };
      this.open(generation, false);
    } catch (error) { if (this.live(generation)) this.terminal(error instanceof Error ? error.message : 'No se pudo crear la sala.'); }
  }
  join(text: string, nickname: string): void {
    if (!this.validNickname(nickname)) return;
    let ticket: Invitation;
    try { ticket = parseInvitation(text, this.deps.locationHref); } catch (error) { this.callbacks.error((error as Error).message, false); return; }
    const generation = this.begin();
    this.ticket = ticket; this.nickname = nickname.trim();
    this.recovery = this.store.load(ticket.roomId);
    this.sequence = this.recovery?.seq ?? 0;
    this.deadline = this.recovery?.deadline ?? null;
    if (this.recovery && this.deadline === null) {
      this.deadline = this.now() + 60_000;
      this.recovery.deadline = this.deadline; this.store.save(this.recovery);
    }
    if (this.deadline !== null && this.now() >= this.deadline) { this.recoveryTimedOut(); return; }
    this.open(generation, this.recovery !== null);
  }
  private validNickname(nickname: string): boolean {
    if ([...nickname.trim()].length < 2 || [...nickname.trim()].length > 20 || /[\u0000-\u001f\u007f]/.test(nickname)) { this.callbacks.error('El apodo debe tener entre 2 y 20 caracteres, sin caracteres de control.', false); return false; }
    return true;
  }
  private open(generation: number, recovering: boolean): void {
    if (!this.live(generation) || !this.ticket) return;
    this.gate.reset(); this.callbacks.reset();
    this.callbacks.status(recovering ? 'reconnecting' : 'connecting', recovering ? 'Recuperando tu misma plaza…' : 'Entrando a la sala privada…');
    const url = gameEndpoint('./ws', this.deps.locationHref);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.search = ''; url.hash = ''; url.searchParams.set('room', this.ticket.roomId);
    let socket: Socket;
    try { socket = this.socketFactory(url.href); } catch { this.lost(generation); return; }
    this.socket = socket;
    this.handshakeTimer = this.timer(() => this.lost(generation), 10_000);
    if (recovering && this.deadline !== null) {
      this.timer(() => { if (this.live(generation) && !this.online) this.recoveryTimedOut(); }, this.deadline - this.now());
    }
    socket.onopen = () => {
      if (!this.live(generation) || this.socket !== socket) return;
      const first: ClientMessage = this.recovery ? { type: 'resume', version: PROTOCOL_VERSION, playerId: this.recovery.playerId, resumeSecret: this.recovery.resumeSecret } : { type: 'join', version: PROTOCOL_VERSION, invitation: this.ticket!.invitation, nickname: this.nickname };
      try { socket.send(JSON.stringify(first)); } catch { this.lost(generation); }
    };
    socket.onmessage = event => {
      if (!this.live(generation) || this.socket !== socket) return;
      if (typeof event.data !== 'string' || event.data.length > 512_000) { this.terminal('El servicio envió un mensaje no válido.'); return; }
      // Textual heartbeat is auto-answered by the hibernating Durable Object.
      if (event.data === 'pong') { this.untimer(this.pongTimer); this.pongTimer = null; return; }
      let data: ServerMessage;
      try { data = JSON.parse(event.data) as typeof data; } catch { this.terminal('El servicio envió un mensaje no válido.'); return; }
      if (!data || typeof data !== 'object' || Array.isArray(data)) { this.terminal('El servicio envió un mensaje no válido.'); return; }
      if (data.type === 'error') {
        const terminalCode = ['RESUME_EXPIRED', 'INVALID_RESUME_SECRET', 'ROOM_CLOSED', 'SOCKET_REPLACED', 'VERSION_MISMATCH', 'QUOTA_EXPIRED', 'PLAYER_REMOVED'].includes(data.code);
        const failure: OnlineFailure = { code: data.code, scope: data.code === 'ROOM_CLOSED' ? 'room'
          : ['RESUME_EXPIRED', 'INVALID_RESUME_SECRET', 'SOCKET_REPLACED', 'PLAYER_REMOVED'].includes(data.code) ? 'player' : 'connection' };
        if (data.fatal || !this.online || terminalCode) this.terminal(data.message, failure); else this.callbacks.error(data.message, false, failure);
        return;
      }
      if (data.type === 'closed') { this.terminal(data.message, { scope: 'room', code: data.code }); return; }
      if (data.type !== 'snapshot' && data.type !== 'welcome') { this.terminal('La versión del transporte no coincide.'); return; }
      const snapshot = data.snapshot;
      if (!snapshot || snapshot.version !== PROTOCOL_VERSION || !snapshot.room || !Array.isArray(snapshot.room.players) || !Array.isArray(snapshot.events) || !snapshot.ack) { this.terminal('La versión o el estado del servicio no es válido. Recarga el juego.'); return; }
      if (data.type === 'welcome') {
        if (this.online || !this.ticket) return;
        if (this.recovery) {
          if (data.playerId !== this.recovery.playerId || data.resumeSecret !== undefined) { this.terminal('La recuperación no corresponde a tu plaza.'); return; }
        } else {
          if (!TOKEN.test(data.playerId) || typeof data.resumeSecret !== 'string' || !SECRET.test(data.resumeSecret)) { this.terminal('No se recibió la credencial de esta plaza.'); return; }
          this.recovery = { version: PROTOCOL_VERSION, roomId: this.ticket.roomId, playerId: data.playerId, resumeSecret: data.resumeSecret, seq: this.sequence, deadline: this.deadline };
          this.store.save(this.recovery);
        }
        const own = snapshot.room.players.find(entry => entry.playerId === data.playerId);
        if (!own || !own.connected || own.reservationExpired) { this.terminal('No se confirmó una conexión válida para tu plaza.', { scope: 'player', code: 'INVALID_WELCOME' }); return; }
        this.online = true; this.retry = 0; this.tokens = 6; this.tokenTime = this.now();
        this.untimer(this.handshakeTimer); this.handshakeTimer = null;
        this.callbacks.identity(data.playerId);
        this.callbacks.status('connected', recovering ? 'Plaza recuperada. Sigues con tu personaje.' : 'Conectado a la sala privada.');
        this.heartbeat(generation);
      } else if (!this.online) return;
      const fresh = this.gate.accept(snapshot, recovering && data.type === 'welcome');
      if (fresh === null) { if (data.type === 'welcome') this.terminal('El estado inicial de la sala no es válido.'); return; }
      if (this.recovery) {
        this.sequence = Math.max(this.sequence, snapshot.ack[this.recovery.playerId] ?? 0);
        const player = snapshot.room.players.find(entry => entry.playerId === this.recovery!.playerId);
        if (!player) { this.terminal('Tu plaza ya no está disponible.', { scope: 'player', code: 'PLAYER_REMOVED' }); return; }
        // A validated connection ends this outage. A later real loss gets its
        // own window; visibility and obsolete deadlines never spend that time.
        if (player.connected && !player.reservationExpired) this.deadline = null;
        else if (player.reservationExpiresAt !== null && Number.isFinite(snapshot.serverTime)) {
          // Store local time, not the server's wall clock (Mac/server may differ).
          const localDeadline = this.now() + Math.max(0, Math.min(60_000, player.reservationExpiresAt - snapshot.serverTime));
          this.deadline = this.deadline === null ? localDeadline : Math.min(this.deadline, localDeadline);
        }
        this.store.check(this.recovery);
        this.recovery.seq = this.sequence; this.recovery.deadline = this.deadline;
        this.store.save(this.recovery);
      }
      this.callbacks.snapshot(snapshot, fresh);
      if (snapshot.room.phase === 'closed') this.terminal(roomClosureMessage(snapshot.room.closure?.reason), { scope: 'room', code: snapshot.room.closure?.reason ?? 'ROOM_CLOSED' });
    };
    socket.onclose = () => { if (this.live(generation) && this.socket === socket) this.lost(generation); };
    socket.onerror = () => { if (this.live(generation) && this.socket === socket) this.lost(generation); };
  }
  private heartbeat(generation: number): void {
    this.timer(() => {
      if (!this.live(generation) || !this.connected || !this.socket) return;
      try { this.socket.send('ping'); } catch { this.lost(generation); return; }
      this.pongTimer = this.timer(() => this.lost(generation), 8_000);
      this.heartbeat(generation);
    }, 10_000);
  }
  private lost(generation: number): void {
    if (!this.live(generation)) return;
    this.cleanConnection(); this.gate.reset(); this.callbacks.reset();
    if (!this.recovery) { void this.diagnoseEntry(generation); return; }
    if (this.deadline === null) this.deadline = this.now() + 60_000;
    this.recovery.deadline = this.deadline; this.recovery.seq = this.sequence; this.store.save(this.recovery);
    const remaining = this.deadline - this.now();
    if (remaining <= 0) { this.recoveryTimedOut(); return; }
    const delay = Math.min(remaining, Math.min(8_000, 500 * 2 ** Math.min(5, this.retry++)) * (.75 + this.random() * .5));
    this.callbacks.status('reconnecting', `Sin conexión. Recuperando la misma plaza; quedan como máximo ${Math.ceil(remaining / 1000)} s.`);
    this.timer(() => {
      if (!this.live(generation)) return;
      if (this.now() >= this.deadline!) { this.recoveryTimedOut(); return; }
      this.open(generation, true);
    }, delay);
    // A connecting socket cannot extend the deadline by its handshake timeout.
    this.timer(() => { if (this.live(generation) && !this.online) this.recoveryTimedOut(); }, remaining);
  }
  private recoveryTimedOut(): void {
    this.terminal('No se pudo recuperar la conexión dentro de los 60 segundos de este corte. El modo individual sigue disponible.', { scope: 'connection', code: 'RECOVERY_TIMEOUT' });
  }
  private async diagnoseEntry(generation: number): Promise<void> {
    // Browsers hide the HTTP error that rejected a WebSocket upgrade. Check the
    // same invitation once without reserving, opening another socket or joining.
    const fallback = 'No se pudo confirmar tu entrada. No repetimos el acceso automáticamente para evitar duplicar tu plaza. Espera un minuto y vuelve a intentarlo en esta pestaña; no necesitas crear otra sala. El individual sigue disponible.';
    if (!this.ticket) { this.terminal(fallback); return; }
    this.callbacks.status('checking', 'Comprobando si la invitación sigue abierta, sin crear otra plaza…');
    const timeout = this.timer(() => { if (this.live(generation)) this.terminal(fallback); }, 10_000);
    try {
      const result = await this.request('./api/rooms/check', generation, { version: PROTOCOL_VERSION, roomId: this.ticket.roomId, invitation: this.ticket.invitation }) as { version: string; phase: string };
      if (!this.live(generation)) return;
      this.terminal(result.version === PROTOCOL_VERSION && result.phase !== 'lobby'
        ? 'La partida de esta invitación ya empezó. Sólo una plaza guardada en su pestaña original puede recuperarse; pide al anfitrión que espere a todos antes de iniciar.'
        : fallback);
    } catch (error) {
      if (this.live(generation)) this.terminal(error instanceof HttpError && [400, 403, 404, 410].includes(error.status) ? error.message : fallback);
    } finally { this.untimer(timeout); }
  }
  action(action: RoomAction): number | null {
    if (!this.connected) { this.callbacks.error('Espera a recuperar la conexión antes de enviar acciones.', false); return null; }
    const seq = ++this.sequence;
    const message = { ...action, seq } as Sequenced;
    // Keep the latest buffered direction, but preserve a single sequence for all actions.
    if (message.type === 'input' && this.queue.at(-1)?.type === 'input') this.queue.pop();
    if (this.queue.length >= 32) { this.terminal('Se acumuló demasiada entrada de red. La sala se ha desconectado de forma segura.'); return null; }
    this.queue.push(message);
    if (this.recovery) { this.recovery.seq = seq; this.store.save(this.recovery); }
    this.flush(this.generation);
    return seq;
  }
  private flush(generation: number): void {
    if (!this.live(generation) || !this.connected || !this.socket) return;
    this.untimer(this.queueTimer); this.queueTimer = null;
    const now = this.now();
    this.tokens = Math.min(6, this.tokens + (now - this.tokenTime) * .0038); this.tokenTime = now;
    while (this.tokens >= 1 && this.queue.length) {
      if (this.socket.bufferedAmount > 65_536) { this.lost(generation); return; }
      try { this.socket.send(JSON.stringify(this.queue.shift())); this.tokens--; } catch { this.lost(generation); return; }
    }
    if (this.queue.length) this.queueTimer = this.timer(() => this.flush(generation), (1 - this.tokens) / .0038 + 1);
  }
  private terminal(message: string, failure: OnlineFailure = { scope: 'connection', code: 'CONNECTION_FAILED' }): void {
    const room = this.ticket?.roomId;
    this.stopped = true; this.generation++; this.cleanConnection(); this.gate.reset(); this.callbacks.reset();
    if (room) this.store.remove(room);
    this.callbacks.status('closed', 'Desconectado. El modo individual sigue disponible.');
    this.callbacks.error(message, true, failure);
  }
  leave(): void {
    if (this.connected && this.socket) {
      // Explicit leave bypasses the pacing queue; no later queued action may follow it.
      try { this.socket.send(JSON.stringify({ type: 'leave', seq: ++this.sequence } satisfies ClientMessage)); } catch { /* Local cancellation still wins. */ }
    }
    const room = this.ticket?.roomId;
    this.stopped = true; this.generation++; this.cleanConnection(); this.gate.reset(); this.callbacks.reset();
    if (room) this.store.remove(room);
    this.ticket = null; this.recovery = null; this.sequence = 0; this.deadline = null;
    this.callbacks.status('idle', 'Individual · sin conexión de red.');
  }
}
