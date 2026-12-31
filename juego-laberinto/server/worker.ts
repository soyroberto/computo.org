import { createGame, pauseGame, resumeGame, stepGame } from '../shared/engine.js';
import { PILOT_LIMITS, PROTOCOL_VERSION } from '../shared/protocol.js';
import type { AdmissionStatus, OnlineSnapshot, ServerMessage } from '../shared/protocol.js';
import type { CharacterId, Difficulty, Direction, GameEvent, GameState, Inputs } from '../shared/types.js';
import { exportRoomModel, restoreRoomModel, RoomError, RoomModel, ROOM_LIMITS } from './room-model.js';
import type { PrivateRoomCheckpoint } from './room-model.js';
import { normalizeLegacyPresence } from './restore-presence.js';
import { equalHash, exact, fail, parseCreate, parseMessage, ProtocolError, randomHex, randomSecret, secretHash } from './validation.js';

export interface Env {
  ROOMS: DurableObjectNamespace;
  QUOTA: DurableObjectNamespace;
  ASSETS: Fetcher;
  ALLOWED_ORIGINS: string;
}
const STEP_MS = 1000 / 30;
const QUOTA_NAME = 'laberinto-private-pilot-v1';
const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
function json(value: unknown, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: HEADERS }); }
function errorResponse(error: unknown): Response {
  if (error instanceof ProtocolError) return json({ type: 'error', code: error.code, message: error.message }, error.status);
  if (error instanceof RoomError) return json({ type: 'error', code: error.code, message: error.message }, 400);
  return json({ type: 'error', code: 'SERVICE_UNAVAILABLE', message: 'El modo online no está disponible. Puedes jugar individual.' }, 503);
}
async function smallJSON(request: Request): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') fail('CONTENT_TYPE', 'La solicitud debe usar application/json.', 415);
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > PILOT_LIMITS.messageBytes) fail('MESSAGE_TOO_LARGE', 'La solicitud supera 1 KiB.', 413);
  const reader = request.body?.getReader();
  if (!reader) fail('INVALID_JSON', 'Se requiere un cuerpo JSON.');
  const chunks: Uint8Array[] = []; let size = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > PILOT_LIMITS.messageBytes) { await reader.cancel(); fail('MESSAGE_TOO_LARGE', 'La solicitud supera 1 KiB.', 413); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch { fail('INVALID_JSON', 'La solicitud debe ser JSON válido.'); }
}
function originAllowed(request: Request, env: Env): boolean {
  const url = new URL(request.url);
  const origin = request.headers.get('origin') ?? (request.method === 'GET' && ['/api/status', '/api/health'].includes(url.pathname) ? url.origin : null);
  if (!origin || origin === 'null') return false;
  return (env.ALLOWED_ORIGINS || '').split(',').some(entry => {
    try { const url = new URL(entry.trim()); return url.origin === origin && url.pathname === '/' && !url.search && !url.hash; } catch { return false; }
  });
}
function quota(env: Env): DurableObjectStub { return env.QUOTA.get(env.QUOTA.idFromName(QUOTA_NAME)); }
function internal(stub: DurableObjectStub, path: string, value?: unknown): Promise<Response> {
  return stub.fetch(`https://internal${path}`, value === undefined ? undefined : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(value) });
}
function cors(response: Response, request: Request): Response {
  if (!request.headers.get('origin')) return response;
  const headers = new Headers(response.headers);
  headers.set('access-control-allow-origin', request.headers.get('origin')!);
  headers.set('vary', 'Origin');
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const dynamic = url.pathname === '/ws' || url.pathname === '/api' || url.pathname.startsWith('/api/');
    if (!dynamic) return env.ASSETS.fetch(request);
    try {
      if (!['/api/health', '/api/status', '/api/rooms', '/api/rooms/check', '/ws'].includes(url.pathname)) fail('NOT_FOUND', 'La ruta no existe.', 404);
      if (!originAllowed(request, env)) fail('ORIGIN_FORBIDDEN', 'El origen no está autorizado.', 403);
      const method = ['/api/rooms', '/api/rooms/check'].includes(url.pathname) ? 'POST' : 'GET';
      if (request.method === 'OPTIONS' && url.pathname !== '/ws') {
        if (url.search) fail('INVALID_QUERY', 'La ruta no acepta parámetros.');
        const requested = request.headers.get('access-control-request-method');
        if (requested !== method) fail('METHOD_NOT_ALLOWED', 'El método no está permitido.', 405);
        const wantedHeaders = request.headers.get('access-control-request-headers') || '';
        if (wantedHeaders.split(',').some(x => x.trim() && x.trim().toLowerCase() !== 'content-type')) fail('HEADERS_NOT_ALLOWED', 'La solicitud contiene cabeceras no permitidas.');
        return new Response(null, { status: 204, headers: { 'access-control-allow-origin': request.headers.get('origin')!, 'access-control-allow-methods': method, 'access-control-allow-headers': 'content-type', 'vary': 'Origin', 'cache-control': 'no-store' } });
      }
      if (request.method !== method) fail('METHOD_NOT_ALLOWED', 'El método no está permitido.', 405);
      if (url.pathname !== '/ws' && url.search) fail('INVALID_QUERY', 'La ruta no acepta parámetros.');
      if (url.pathname === '/api/health') return cors(json({ version: PROTOCOL_VERSION, status: 'ok', online: 'piloto-limitado' }), request);
      if (url.pathname === '/api/status') return cors(await internal(quota(env), '/status'), request);
      if (url.pathname === '/api/rooms/check') {
        // Diagnóstico tras un upgrade fallido: no reserva ni crea jugadores u objetos aleatorios.
        const body = await smallJSON(request) as Record<string, unknown>;
        if (!exact(body, ['version', 'roomId', 'invitation']) || body.version !== PROTOCOL_VERSION || typeof body.roomId !== 'string' || !/^[a-f0-9]{32}$/.test(body.roomId) || typeof body.invitation !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(body.invitation)) fail('INVALID_INVITATION', 'La invitación o la versión no es válida. Copia de nuevo el enlace de la sala.');
        const admitted = await internal(quota(env), '/lookup', { roomId: body.roomId });
        if (!admitted.ok) return cors(admitted, request);
        return cors(await internal(env.ROOMS.get(env.ROOMS.idFromName(body.roomId)), '/check', { invitation: body.invitation }), request);
      }
      if (url.pathname === '/api/rooms') {
        const input = parseCreate(await smallJSON(request));
        const roomId = randomHex(); const invitation = randomSecret(); const createdAt = Date.now();
        const reservation = await internal(quota(env), '/reserve', { roomId, expiresAt: createdAt + ROOM_LIMITS.lobbyMs });
        if (!reservation.ok) return cors(reservation, request);
        try {
          const stub = env.ROOMS.get(env.ROOMS.idFromName(roomId));
          const initialized = await internal(stub, '/initialize', { roomId, invitationHash: await secretHash('invitation', invitation), difficulty: input.difficulty, createdAt });
          if (!initialized.ok) { await internal(quota(env), '/release', { roomId }); return cors(initialized, request); }
          return cors(json({ version: PROTOCOL_VERSION, roomId, invitation }, 201), request);
        } catch (error) { await internal(quota(env), '/release', { roomId }); throw error; }
      }
      if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') fail('WEBSOCKET_REQUIRED', 'Esta ruta requiere WebSocket.', 426);
      const keys = [...url.searchParams.keys()]; const roomId = url.searchParams.get('room');
      if (keys.length !== 1 || keys[0] !== 'room' || !roomId || !/^[a-f0-9]{32}$/.test(roomId)) fail('INVALID_ROOM', 'La dirección de sala no es válida.');
      // Evita crear objetos de sala para identificadores aleatorios no admitidos.
      const admission = await internal(quota(env), '/lookup', { roomId });
      if (!admission.ok) return admission;
      return env.ROOMS.get(env.ROOMS.idFromName(roomId)).fetch(request);
    } catch (error) {
      const response = errorResponse(error);
      return originAllowed(request, env) ? cors(response, request) : response;
    }
  },
} satisfies ExportedHandler<Env>;

interface QuotaState { day: string; used: number; leases: { roomId: string; expiresAt: number }[]; }
export class LaberintoQuota {
  private data: QuotaState = { day: '', used: 0, leases: [] };
  private chain: Promise<unknown> = Promise.resolve();
  constructor(private readonly state: DurableObjectState, private readonly env: Env) {
    state.blockConcurrencyWhile(async () => { this.data = await state.storage.get<QuotaState>('quota') ?? this.data; });
  }
  private async sync(): Promise<void> {
    const now = Date.now(); const day = new Date(now).toISOString().slice(0, 10);
    if (this.data.day !== day) { this.data.day = day; this.data.used = 0; }
    this.data.leases = this.data.leases.filter(lease => lease.expiresAt > now);
    await this.state.storage.put('quota', this.data);
    if (this.data.leases.length) await this.state.storage.setAlarm(Math.min(...this.data.leases.map(x => x.expiresAt)));
    else await this.state.storage.deleteAlarm();
  }
  private status(): AdmissionStatus {
    const remaining = Math.max(0, PILOT_LIMITS.dailyRooms - this.data.used);
    return { version: PROTOCOL_VERSION, available: remaining > 0 && this.data.leases.length < PILOT_LIMITS.concurrentRooms,
      dailyRemaining: remaining, concurrent: this.data.leases.length, dailyLimit: PILOT_LIMITS.dailyRooms,
      concurrentLimit: PILOT_LIMITS.concurrentRooms, resetsAt: new Date(`${this.data.day}T00:00:00Z`).getTime() + 86_400_000 };
  }
  async fetch(request: Request): Promise<Response> {
    const operation = this.chain.then(async () => {
      try {
        await this.sync(); const path = new URL(request.url).pathname;
        if (path === '/status' && request.method === 'GET') return json(this.status());
        if (!['/reserve', '/lookup', '/release', '/renew'].includes(path) || request.method !== 'POST') fail('NOT_FOUND', 'La ruta interna no existe.', 404);
        const body = await smallJSON(request) as Record<string, unknown>;
        const expected = path === '/reserve' || path === '/renew' ? ['roomId', 'expiresAt'] : ['roomId'];
        if (!exact(body, expected) || typeof body.roomId !== 'string' || !/^[a-f0-9]{32}$/.test(body.roomId)) fail('INVALID_ROOM', 'La sala interna no es válida.');
        if (expected.length === 2 && (!Number.isFinite(body.expiresAt) || (body.expiresAt as number) <= Date.now() || (body.expiresAt as number) > Date.now() + ROOM_LIMITS.roomMs)) fail('INVALID_TIME', 'El vencimiento de sala no es válido.');
        const lease = this.data.leases.find(x => x.roomId === body.roomId);
        if (path === '/reserve') {
          if (!this.status().available || lease) fail('QUOTA_EXCEEDED', 'El piloto admite una sala simultánea y tres reservas por día UTC. Puedes jugar individual.', 429);
          this.data.used = Math.min(PILOT_LIMITS.dailyRooms, this.data.used + 1);
          this.data.leases.push({ roomId: body.roomId, expiresAt: body.expiresAt as number });
        } else if (path === '/release') this.data.leases = this.data.leases.filter(x => x.roomId !== body.roomId);
        else if (!lease) fail('ROOM_NOT_FOUND', 'La sala no existe o ya venció.', 404);
        else if (path === '/renew') lease.expiresAt = body.expiresAt as number;
        await this.sync(); return json({ ok: true });
      } catch (error) { return errorResponse(error); }
    });
    this.chain = operation.catch(() => {}); return operation;
  }
  async alarm(): Promise<void> {
    const operation = this.chain.then(() => this.sync()); this.chain = operation.catch(() => {}); await operation;
  }
}

interface SocketAttachment {
  connectionId: string; playerId: string | null; visible: boolean; replaced: boolean;
  tokens: number; tokenAt: number; handshakeBy: number;
}
interface PlayerWire { seq: number; ack: number; direction: Direction; pendingSeq: number; tokens: number; tokenAt: number; }
interface RoomCheckpoint {
  format: 1; roomId: string; invitationHash: string; difficulty: Difficulty; model: PrivateRoomCheckpoint;
  game: GameState | null; matchId: number; revision: number; epoch: string; restored: boolean;
  messages: number; wires: Record<string, PlayerWire>; recoverAtCenter: CharacterId[]; events: GameEvent[];
}

export class LaberintoRoom {
  private model: RoomModel | null = null;
  private roomId = '';
  private invitationHash = '';
  private difficulty: Difficulty = 'normal';
  private game: GameState | null = null;
  private matchId = 0;
  private revision = 0;
  private epoch = randomHex();
  private restored = false;
  private messages = 0;
  private wires: Record<string, PlayerWire> = Object.create(null);
  private authorities = new Map<string, WebSocket>();
  private recoverAtCenter = new Set<CharacterId>();
  private events: GameEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private ticksSinceSnapshot = 0;
  private checkpointAt = 0;
  private closed = false;
  private chain: Promise<unknown> = Promise.resolve();
  constructor(private readonly state: DurableObjectState, private readonly env: Env) {
    state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    state.blockConcurrencyWhile(async () => {
      const saved = await state.storage.get<RoomCheckpoint>('checkpoint');
      if (!saved) return;
      if (saved.format !== 1) throw new Error('Checkpoint incompatible.');
      this.roomId = saved.roomId; this.invitationHash = saved.invitationHash; this.difficulty = saved.difficulty;
      // Una ausencia visual antigua no era una caída real. Sólo el attachment
      // autenticado todavía OPEN permite normalizarla, antes de vencer reservas.
      saved.model = normalizeLegacyPresence(saved.model, state.getWebSockets().flatMap(ws => {
        const a = this.attachment(ws);
        return a ? [{ playerId: a.playerId, open: ws.readyState === WebSocket.OPEN, visible: a.visible, replaced: a.replaced }] : [];
      }));
      this.model = restoreRoomModel(saved.model); this.game = saved.game; this.matchId = saved.matchId;
      this.revision = saved.revision; this.restored = saved.game !== null; this.messages = saved.messages;
      const usage = await state.storage.get<number>('messages'); this.messages = Math.max(this.messages, usage ?? 0);
      this.wires = saved.wires; this.recoverAtCenter = new Set(saved.recoverAtCenter); this.events = saved.events;
      const now = Date.now();
      // restoreRoomModel ya limpió sólo los deadlines conectados aún válidos.
      // Resolver primero los techos globales evita que setPresence sobre una
      // sala vencida aborte el constructor en lugar de completar su cierre.
      this.model.update(now);
      // El attachment pertenece a un socket ya autenticado: conserva transporte
      // y restaura atención, nunca una reserva vencida o un hash invalidado.
      for (const ws of state.getWebSockets()) {
        const a = this.attachment(ws);
        if (!a?.playerId || a.replaced) continue;
        const player = exportRoomModel(this.model).players.find(p => p.playerId === a.playerId);
        if (ws.readyState === WebSocket.OPEN && player?.resumeSecretHash && !player.reservationExpired &&
          (player.connected || (player.reservationExpiresAt !== null && now < player.reservationExpiresAt))) {
          this.authorities.set(a.playerId, ws);
        } else {
          a.replaced = true; a.playerId = null; ws.serializeAttachment(a);
          this.send(ws, { type: 'error', code: 'RESUME_EXPIRED', message: 'La plaza venció y ya no puede recuperarse.', fatal: true });
          try { ws.close(1008, 'La plaza venció.'); } catch {}
        }
      }
      for (const [playerId, ws] of this.authorities) {
        if (this.model.snapshot().phase === 'closed') break;
        const player = exportRoomModel(this.model).players.find(p => p.playerId === playerId)!;
        if (!player.connected) this.model.resume(playerId, player.resumeSecretHash!, now);
        if (this.model.snapshot().phase !== 'closed') this.setPresence(playerId, this.attachment(ws)?.visible !== false, now);
      }
      for (const player of this.model.snapshot().players) {
        const socket = this.authorities.get(player.playerId);
        if (this.model.snapshot().phase !== 'closed' && player.connected && !socket) this.model.disconnect(player.playerId, now);
      }
      this.checkpointAt = now;
      this.syncGamePause(); await this.checkpoint(); await this.schedule(); this.manageTimer();
      if (this.model.snapshot().phase !== 'closed') this.broadcast();
      else await this.finishClosed();
    });
  }
  private run<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.chain.then(operation); this.chain = result.catch(() => {}); return result;
  }
  private attachment(ws: WebSocket): SocketAttachment | null {
    try { return ws.deserializeAttachment() as SocketAttachment | null; } catch { return null; }
  }
  private active(): boolean {
    return !!this.model && this.model.snapshot().phase === 'playing' && !!this.game && !['won', 'game_over', 'paused'].includes(this.game.phase) && !this.closed;
  }
  private manageTimer(): void {
    if (this.active() && this.timer === null) {
      this.timer = setInterval(() => {
        this.state.waitUntil(this.run(() => this.tick()).catch(() => this.runtimeFailure()));
      }, STEP_MS);
    } else if (!this.active() && this.timer !== null) { clearInterval(this.timer); this.timer = null; }
  }
  private syncGamePause(): void {
    if (!this.game || !this.model || ['won', 'game_over'].includes(this.game.phase)) return;
    if (this.model.snapshot().phase === 'paused') pauseGame(this.game);
    else if (this.model.snapshot().phase === 'playing') resumeGame(this.game);
  }
  private setPresence(playerId: string, visible: boolean, now: number): void {
    const before = this.model!.snapshot().players.find(p => p.playerId === playerId)!;
    const after = this.model!.setPresence(playerId, visible, now).players.find(p => p.playerId === playerId)!;
    if (after.present === false) {
      const wire = this.wires[playerId]; wire.direction = 'none'; wire.pendingSeq = 0;
      if (after.character) this.recoverAtCenter.delete(after.character);
    } else if (before.present === false && after.character && after.character !== 'miga') {
      this.recoverAtCenter.add(after.character);
    }
  }
  private closesAt(): number {
    return this.model!.snapshot().expiresAt;
  }
  private snapshot(): OnlineSnapshot {
    const room = this.model!.snapshot();
    return { version: PROTOCOL_VERSION, revision: this.revision, epoch: this.epoch, serverTime: Date.now(), room,
      game: this.game, matchId: this.matchId, ack: Object.fromEntries(Object.entries(this.wires).map(([id, w]) => [id, w.ack])),
      events: this.events, pause: this.model!.pauseState(), usage: { messages: this.messages, messageLimit: PILOT_LIMITS.messages,
        activeMs: room.activeMs, activeLimitMs: ROOM_LIMITS.activeMs, closesAt: this.closesAt() }, restored: this.restored };
  }
  private count(amount = 1): boolean {
    this.messages = Math.min(PILOT_LIMITS.messages, this.messages + amount);
    this.state.waitUntil(this.state.storage.put('messages', this.messages));
    return this.messages < PILOT_LIMITS.messages;
  }
  private send(ws: WebSocket, message: ServerMessage): void {
    try {
      const text = JSON.stringify(message);
      const bytes = new TextEncoder().encode(text).byteLength;
      if (bytes > PILOT_LIMITS.outputBytes || ws.bufferedAmount + bytes > PILOT_LIMITS.outputBytes) { ws.close(1013, 'Conexión lenta. Recupera la plaza.'); return; }
      if (!this.count() && message.type !== 'closed') return;
      ws.send(text);
    } catch { try { ws.close(1011, 'La conexión no está disponible.'); } catch {} }
  }
  private pruneAuthorities(): void {
    if (!this.model) return;
    const players = new Map(this.model.snapshot().players.map(player => [player.playerId, player]));
    for (const [playerId, ws] of this.authorities) {
      const player = players.get(playerId);
      if (player && (player.connected || !player.reservationExpired)) continue;
      this.authorities.delete(playerId);
      const a = this.attachment(ws);
      if (a) { a.replaced = true; a.playerId = null; ws.serializeAttachment(a); }
      if (!player) delete this.wires[playerId];
      else if (this.wires[playerId]) { this.wires[playerId].direction = 'none'; this.wires[playerId].pendingSeq = 0; }
      this.send(ws, { type: 'error', code: 'RESUME_EXPIRED', message: 'La plaza venció y ya no puede recuperarse.', fatal: true });
      try { ws.close(1008, 'La plaza venció.'); } catch {}
    }
  }
  private broadcast(): void {
    if (!this.model || this.closed) return;
    this.pruneAuthorities();
    this.revision = Math.min(Number.MAX_SAFE_INTEGER, this.revision + 1);
    const message: ServerMessage = { type: 'snapshot', snapshot: this.snapshot() };
    for (const ws of this.authorities.values()) this.send(ws, message);
  }
  private async checkpoint(): Promise<void> {
    if (!this.model || this.closed) return;
    const data: RoomCheckpoint = { format: 1, roomId: this.roomId, invitationHash: this.invitationHash, difficulty: this.difficulty,
      model: exportRoomModel(this.model), game: this.game, matchId: this.matchId, revision: this.revision, epoch: this.epoch,
      restored: this.restored, messages: this.messages, wires: this.wires, recoverAtCenter: [...this.recoverAtCenter], events: this.events };
    await this.state.storage.put('checkpoint', data); this.checkpointAt = Date.now();
  }
  private async schedule(): Promise<void> {
    if (!this.model || this.closed) return;
    const room = this.model.snapshot();
    if (room.phase === 'closed') { await this.finishClosed(); return; }
    const now = Date.now(); const deadlines = [this.closesAt()];
    const warningAt = this.closesAt() - ROOM_LIMITS.warningMs;
    if (warningAt > now) deadlines.push(warningAt);
    const pause = this.model.pauseState(); if (pause.until !== null) deadlines.push(pause.until);
    for (const p of room.players) {
      if (!p.connected && p.reservationExpiresAt !== null && p.reservationExpiresAt > now) deadlines.push(p.reservationExpiresAt);
      const absentSince = p.absentSince ?? p.disconnectedAt;
      if ((!p.connected || p.present === false) && p.character !== 'miga' && absentSince !== null && absentSince + ROOM_LIMITS.ghostTakeoverMs > now) deadlines.push(absentSince + ROOM_LIMITS.ghostTakeoverMs);
    }
    for (const ws of this.state.getWebSockets()) { const a = this.attachment(ws); if (a && a.playerId === null && !a.replaced) deadlines.push(a.handshakeBy); }
    await this.state.storage.setAlarm(Math.max(now + 1, Math.min(...deadlines)));
  }
  private async transition(): Promise<void> {
    this.syncGamePause(); this.broadcast(); await this.checkpoint(); await this.schedule(); this.manageTimer();
    if (this.messages >= PILOT_LIMITS.messages && !this.closed) await this.limitClose();
  }
  async fetch(request: Request): Promise<Response> {
    return this.run(async () => {
      try {
        const path = new URL(request.url).pathname;
        if (path === '/initialize' && request.method === 'POST') {
          if (this.model || this.closed) fail('ROOM_EXISTS', 'Esta sala ya está inicializada.', 409);
          const body = await smallJSON(request) as { roomId: string; invitationHash: string; difficulty: Difficulty; createdAt: number };
          if (!exact(body, ['roomId', 'invitationHash', 'difficulty', 'createdAt']) || !/^[a-f0-9]{32}$/.test(body.roomId) || !/^[a-f0-9]{64}$/.test(body.invitationHash) || !['easy', 'normal', 'hard'].includes(body.difficulty) || !Number.isFinite(body.createdAt)) fail('INVALID_MESSAGE', 'La reserva interna no es válida.');
          this.roomId = body.roomId; this.invitationHash = body.invitationHash; this.difficulty = body.difficulty;
          this.model = new RoomModel({ invitationId: 'private', createdAt: body.createdAt });
          await this.checkpoint(); await this.schedule(); return json({ ok: true });
        }
        if (path === '/check' && request.method === 'POST') {
          const body = await smallJSON(request) as Record<string, unknown>;
          if (!exact(body, ['invitation']) || typeof body.invitation !== 'string') fail('INVALID_INVITATION', 'La invitación no es válida.');
          if (!this.model || this.closed) fail('ROOM_NOT_FOUND', 'La sala no existe o ya terminó. Pide una invitación de una sala abierta.', 404);
          if (!equalHash(await secretHash('invitation', body.invitation), this.invitationHash)) fail('INVALID_INVITATION', 'La invitación no corresponde a esta sala. Copia de nuevo el enlace completo.', 403);
          this.model.update(Date.now());
          if (this.model.snapshot().phase === 'closed') { await this.finishClosed(); fail('ROOM_CLOSED', 'La sala ya caducó o fue cerrada. Pide una invitación de una sala abierta.', 410); }
          await this.schedule();
          return json({ version: PROTOCOL_VERSION, phase: this.model.snapshot().phase });
        }
        if (path !== '/ws' || request.method !== 'GET') fail('NOT_FOUND', 'La ruta interna no existe.', 404);
        if (!originAllowed(request, this.env)) fail('ORIGIN_FORBIDDEN', 'El origen no está autorizado.', 403);
        if (!this.model || this.closed) fail('ROOM_NOT_FOUND', 'La sala no existe o ya terminó.', 404);
        this.model.update(Date.now());
        this.pruneAuthorities();
        if (this.model.snapshot().phase === 'closed') { await this.finishClosed(); fail('ROOM_CLOSED', 'La sala ya terminó.', 410); }
        if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') fail('WEBSOCKET_REQUIRED', 'Esta ruta requiere WebSocket.', 426);
        if (this.state.getWebSockets().length >= ROOM_LIMITS.humans) fail('SOCKET_LIMIT', 'La sala admite como máximo cinco conexiones. Cierra la conexión anterior e intenta recuperar.', 429);
        const pair = new WebSocketPair(); const [client, server] = Object.values(pair);
        const now = Date.now(); const attachment: SocketAttachment = { connectionId: randomHex(), playerId: null, visible: true, replaced: false, tokens: PILOT_LIMITS.burst, tokenAt: now, handshakeBy: now + 10_000 };
        server.serializeAttachment(attachment); this.state.acceptWebSocket(server); await this.schedule();
        return new Response(null, { status: 101, webSocket: client });
      } catch (error) { return errorResponse(error); }
    });
  }
  private rate(ws: WebSocket, a: SocketAttachment, now: number): void {
    const bucket = a.playerId ? this.wires[a.playerId] : a;
    bucket.tokens = Math.min(PILOT_LIMITS.burst, bucket.tokens + Math.max(0, now - bucket.tokenAt) * PILOT_LIMITS.rate / 1000); bucket.tokenAt = now;
    if (bucket.tokens < 1) fail('RATE_LIMIT', 'Demasiados mensajes. Espera antes de intentar de nuevo.', 429, true);
    bucket.tokens -= 1;
    if (!a.playerId) ws.serializeAttachment(a);
  }
  async webSocketMessage(ws: WebSocket, payload: string | ArrayBuffer): Promise<void> {
    return this.run(async () => {
      try {
        if (!this.model || this.closed) { ws.close(1000, 'Sala cerrada.'); return; }
        const a = this.attachment(ws); if (!a || a.replaced) fail('SOCKET_REPLACED', 'Esta conexión fue sustituida.', 400, true);
        const now = Date.now(); this.model.update(now);
        this.pruneAuthorities();
        if (this.attachment(ws)?.replaced) return;
        if (this.model.snapshot().phase === 'closed') { await this.finishClosed(); return; }
        this.rate(ws, a, now);
        if (!this.count()) { await this.limitClose(); return; }
        if (typeof payload !== 'string') fail('BINARY_NOT_ALLOWED', 'Sólo se admiten mensajes de texto.', 400, true);
        const message = parseMessage(payload);
        if (!a.playerId) {
          if (message.type !== 'join' && message.type !== 'resume') fail('JOIN_REQUIRED', 'El primer mensaje debe ser acceso o recuperación.', 400, true);
          let playerId: string; let ownSecret: string | undefined;
          if (message.type === 'join') {
            if (!equalHash(await secretHash('invitation', message.invitation), this.invitationHash)) fail('INVALID_INVITATION', 'La invitación no coincide.', 403, true);
            playerId = randomHex(); ownSecret = randomSecret();
            this.model.join({ playerId, nickname: message.nickname, resumeSecretHash: await secretHash('resume', ownSecret) }, now);
            this.wires[playerId] = { seq: 0, ack: 0, direction: 'none', pendingSeq: 0, tokens: a.tokens, tokenAt: now };
          } else {
            playerId = message.playerId;
            const hash = await secretHash('resume', message.resumeSecret);
            const privatePlayer = exportRoomModel(this.model).players.find(p => p.playerId === playerId);
            // Una recuperación correcta también consume el bucket persistente del jugador;
            // abrir sockets nuevos no renueva la ráfaga. Credenciales falsas no gastan su bucket.
            if (privatePlayer?.resumeSecretHash && equalHash(privatePlayer.resumeSecretHash, hash)) this.rate(ws, { ...a, playerId }, now);
            const wasAbsent = !!privatePlayer && (!privatePlayer.connected || privatePlayer.present === false);
            this.model.resume(playerId, hash, now);
            const previous = this.authorities.get(playerId);
            if (previous && previous !== ws) {
              const old = this.attachment(previous); if (old) { old.replaced = true; old.playerId = null; previous.serializeAttachment(old); }
              this.authorities.delete(playerId); previous.close(1000, 'Conexión sustituida.');
            }
            const p = this.model.snapshot().players.find(p => p.playerId === playerId)!;
            if (p.character && p.character !== 'miga' && wasAbsent) this.recoverAtCenter.add(p.character);
          }
          a.playerId = playerId; a.visible = true; ws.serializeAttachment(a); this.authorities.set(playerId, ws);
          this.syncGamePause(); this.revision++;
          this.send(ws, { type: 'welcome', playerId, ...(ownSecret ? { resumeSecret: ownSecret } : {}), snapshot: this.snapshot() });
          await this.transition(); return;
        }
        if (this.authorities.get(a.playerId) !== ws) fail('SOCKET_REPLACED', 'Esta conexión ya no tiene autoridad.', 400, true);
        if (message.type === 'join' || message.type === 'resume') fail('ALREADY_JOINED', 'Esta conexión ya tiene una plaza.');
        const wire = this.wires[a.playerId];
        if (message.seq <= wire.seq) fail('STALE_SEQUENCE', 'La secuencia ya fue procesada.');
        wire.seq = message.seq;
        // Incluso las acciones rechazadas consumen secuencia, sin alterar el estado autoritativo.
        if (message.type === 'presence') {
          a.visible = message.visible; ws.serializeAttachment(a);
          this.setPresence(a.playerId, message.visible, now);
        } else {
          const p = this.model.snapshot().players.find(p => p.playerId === a.playerId);
          if (!p?.connected) fail('PLAYER_OFFLINE', 'La conexión ya no puede controlar el juego.');
          switch (message.type) {
            case 'select': this.model.select(a.playerId, message.character, now); break;
            case 'ready': this.model.setReady(a.playerId, message.ready); break;
            case 'keep_waiting': this.model.keepWaiting(a.playerId, now); break;
            case 'close_room': this.model.closeRoom(a.playerId, now); break;
            case 'remove_player': {
              this.model.removePlayer(a.playerId, message.playerId, now);
              const removed = this.authorities.get(message.playerId);
              if (removed) {
                this.authorities.delete(message.playerId);
                const old = this.attachment(removed); if (old) { old.replaced = true; old.playerId = null; removed.serializeAttachment(old); }
                this.send(removed, { type: 'error', code: 'PLAYER_REMOVED', message: 'El anfitrión retiró tu plaza ausente del vestíbulo.', fatal: true });
                removed.close(1000, 'Plaza retirada por el anfitrión.');
              }
              delete this.wires[message.playerId];
              break;
            }
            case 'start': {
              this.model.start(a.playerId, now);
              this.game = createGame({ mode: 'online', difficulty: this.difficulty, seed: crypto.getRandomValues(new Uint32Array(1))[0] });
              this.matchId++; this.events = [];
              const renewed = await internal(quota(this.env), '/renew', { roomId: this.roomId, expiresAt: this.closesAt() });
              if (!renewed.ok) fail('QUOTA_EXPIRED', 'La reserva ya no está disponible.', 503, true);
              break;
            }
            case 'input':
              if (p.present === false) fail('PLAYER_OFFLINE', 'La pestaña ausente no puede controlar el personaje.');
              if (!this.game || ['won', 'game_over'].includes(this.game.phase)) fail('NOT_PLAYING', 'No hay una partida en curso.');
              if (!p.character) fail('CHARACTER_REQUIRED', 'La plaza no tiene personaje.');
              wire.direction = message.direction; wire.pendingSeq = message.seq; return;
            case 'pause_request': this.model.requestPause(a.playerId, now); break;
            case 'rematch':
              if (!this.game || !['won', 'game_over'].includes(this.game.phase)) fail('RESULT_REQUIRED', 'La revancha sólo está disponible tras el resultado.');
              this.model.rematch(a.playerId, now);
              this.game = createGame({ mode: 'online', difficulty: this.difficulty, seed: crypto.getRandomValues(new Uint32Array(1))[0] });
              this.matchId++; this.events = []; this.recoverAtCenter.clear();
              for (const w of Object.values(this.wires)) { w.direction = 'none'; w.pendingSeq = 0; }
              break;
            case 'leave':
              this.model.leave(a.playerId, now); this.authorities.delete(a.playerId); a.playerId = null; a.replaced = true; ws.serializeAttachment(a);
              ws.close(1000, 'Has dejado la sala.'); break;
          }
        }
        await this.transition();
      } catch (error) {
        const known = error instanceof ProtocolError || error instanceof RoomError;
        this.send(ws, { type: 'error', code: known ? error.code : 'SERVICE_UNAVAILABLE', message: known ? error.message : 'La partida online no está disponible.', fatal: error instanceof ProtocolError ? error.fatal : !known });
        if (!known) await this.runtimeFailure();
        else if (error instanceof ProtocolError && error.fatal) {
          const a = this.attachment(ws); if (a?.playerId && this.authorities.get(a.playerId) === ws) await this.disconnected(ws);
          ws.close(1008, 'Acceso o mensaje rechazado.');
        }
        if (this.messages >= PILOT_LIMITS.messages && !this.closed) await this.limitClose();
      }
    });
  }
  private async disconnected(ws: WebSocket): Promise<void> {
    // Completar también el cierre WebSocket: workerd puede dejar el otro extremo
    // esperando si el handler sólo retira la autoridad sin responder al close.
    try { ws.close(1000, 'Transporte desconectado.'); } catch {}
    if (!this.model || this.closed) return;
    this.model.update(Date.now());
    if (this.model.snapshot().phase === 'closed') { await this.finishClosed(); return; }
    const a = this.attachment(ws);
    if (a?.playerId && !a.replaced && this.authorities.get(a.playerId) === ws) {
      this.authorities.delete(a.playerId); this.model.disconnect(a.playerId, Date.now());
      const wire = this.wires[a.playerId]; wire.direction = 'none'; wire.pendingSeq = 0;
      a.replaced = true; ws.serializeAttachment(a); await this.transition();
    } else await this.schedule();
  }
  async webSocketClose(ws: WebSocket): Promise<void> { return this.run(() => this.disconnected(ws)); }
  async webSocketError(ws: WebSocket): Promise<void> { return this.run(() => this.disconnected(ws)); }
  private async tick(): Promise<void> {
    if (!this.model || this.closed) return;
    const now = Date.now(); this.model.update(now); this.syncGamePause();
    if (!this.active()) { await this.transition(); return; }
    const phaseBefore = this.game!.phase; const room = this.model.snapshot(); const inputs: Inputs = {};
    const humans: CharacterId[] = []; const waiting: CharacterId[] = [];
    for (const role of room.roles) {
      if (role.controller === 'human' && role.playerId) {
        inputs[role.character] = this.wires[role.playerId]?.direction ?? 'none';
        if (role.character !== 'miga') humans.push(role.character);
      } else if (role.controller === 'waiting' && role.character !== 'miga') waiting.push(role.character);
    }
    stepGame(this.game!, inputs, STEP_MS, humans, { stopAtCenter: waiting, humanAtCenter: [...this.recoverAtCenter], onHumanControl: id => this.recoverAtCenter.delete(id) });
    for (const p of room.players) {
      const wire = this.wires[p.playerId];
      if (p.connected && p.present !== false && p.character && wire.pendingSeq > 0 && !this.recoverAtCenter.has(p.character) && this.game!.actors.find(a => a.id === p.character)?.state !== 'returning') { wire.ack = wire.pendingSeq; wire.pendingSeq = 0; }
    }
    this.model.accumulateActive(STEP_MS);
    const fresh = this.game!.events;
    this.events = [...this.events, ...fresh].slice(-64);
    const result = ['won', 'game_over'].includes(this.game!.phase);
    if (result) this.model.finishMatch(now);
    const changed = phaseBefore !== this.game!.phase || fresh.some(e => e.type !== 'dot');
    if (++this.ticksSinceSnapshot >= 3 || changed) { this.ticksSinceSnapshot = 0; this.broadcast(); }
    if (changed || now - this.checkpointAt >= 15_000) { await this.checkpoint(); await this.schedule(); }
    this.manageTimer();
    if (this.messages >= PILOT_LIMITS.messages) await this.limitClose();
    else if (this.model.snapshot().phase === 'closed') await this.finishClosed();
  }
  async alarm(): Promise<void> {
    return this.run(async () => {
      if (!this.model || this.closed) { await this.state.storage.deleteAll(); return; }
      const now = Date.now(); this.model.update(now);
      for (const ws of this.state.getWebSockets()) {
        const a = this.attachment(ws);
        if (a && !a.playerId && !a.replaced && now >= a.handshakeBy) { a.replaced = true; ws.serializeAttachment(a); ws.close(1008, 'El acceso venció.'); }
      }
      await this.transition();
    }).catch(() => this.runtimeFailure());
  }
  private async limitClose(): Promise<void> {
    if (!this.model || this.closed) return;
    this.model.closeTechnical('message_limit', Date.now()); await this.finishClosed();
  }
  private async runtimeFailure(): Promise<void> {
    if (!this.model || this.closed) return;
    this.model.closeTechnical('runtime_error', Date.now()); await this.finishClosed();
  }
  private async finishClosed(): Promise<void> {
    if (this.closed || !this.model) return;
    const reason = this.model.snapshot().closure?.reason ?? 'runtime_error';
    this.broadcast(); this.closed = true;
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    const messages: Record<string, string> = {
      host_closed: 'El anfitrión cerró la sala para todos. Se libera el cupo simultáneo; la reserva diaria no se devuelve.',
      room_empty: 'La sala se cerró tras dos minutos sin participantes conectados. Se liberó el cupo simultáneo.',
      lobby_inactive: 'La sala se cerró tras cinco minutos sin actividad en el vestíbulo. Se liberó el cupo simultáneo.',
      lobby_expired: 'El vestíbulo alcanzó su límite de quince minutos. Se liberó el cupo simultáneo.',
    };
    for (const ws of this.state.getWebSockets()) { this.send(ws, { type: 'closed', code: reason.toUpperCase(), message: messages[reason] ?? 'La sala terminó por un límite técnico, sin adjudicar victoria. Puedes jugar individual.' }); try { ws.close(1000, 'Sala cerrada.'); } catch {} }
    this.authorities.clear();
    try { await internal(quota(this.env), '/release', { roomId: this.roomId }); } finally {
      await this.state.storage.deleteAlarm(); await this.state.storage.deleteAll();
    }
  }
}
