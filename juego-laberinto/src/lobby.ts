import { CHARACTER_NAMES } from '../shared/types.js';
import type { OnlineSnapshot } from '../shared/protocol.js';

type Room = OnlineSnapshot['room'];
type Player = Room['players'][number];

export function isWaitingLobby(room: Pick<Room, 'phase' | 'startedAt'>): boolean {
  return room.phase === 'lobby' && room.startedAt === null;
}

/** Until the authoritative phase is known, never send a hidden-tab absence. */
export function roomPresence(room: Pick<Room, 'phase' | 'startedAt'> | null, hidden: boolean): boolean | null {
  if (!room || room.phase === 'closed') return null;
  return isWaitingLobby(room) || !hidden;
}

export function canAdministerRoom(room: Room, playerId: string, connected: boolean): boolean {
  return connected && room.phase !== 'closed' && room.hostPlayerId === playerId && room.players.some(player => player.playerId === playerId && player.connected);
}

export function canRemovePlayer(room: Room, playerId: string, target: Player, connected: boolean): boolean {
  return isWaitingLobby(room) && canAdministerRoom(room, playerId, connected) && target.playerId !== playerId && target.playerId !== room.hostPlayerId && !target.connected;
}

function personName(person: Player, playerId: string): string {
  return `${person.nickname}${person.playerId === playerId ? ' (tú)' : ''}`;
}

/** Older snapshots omit present; connected always describes the real socket. */
export function playerConnection(person: Pick<Player, 'connected'> & { present?: boolean }): string {
  return !person.connected ? 'ausente · sin conexión' : person.present === false ? 'conectado · ausente de control' : 'conectado';
}

export function ownLobbyState(room: Room, playerId: string): string {
  const me = room.players.find(person => person.playerId === playerId);
  if (!me) return 'Tu plaza aún no está confirmada.';
  return `Tú: ${me.character ? CHARACTER_NAMES[me.character] : 'sin personaje'} · ${playerConnection(me)} · ${me.ready ? 'preparado' : 'sin preparar'}${room.hostPlayerId === playerId ? ' · anfitrión' : ''}.`;
}

/** Explain every independent condition, not just the first server rejection. */
export function lobbyReadiness(room: Room, playerId: string): { canStart: boolean; blockers: string[]; hostMessage: string } {
  const { players } = room;
  const blockers: string[] = [];
  if (players.length < 2) blockers.push('Falta otra persona: hacen falta al menos 2 participantes.');
  if (!players.some(person => person.connected && person.character === 'miga')) blockers.push('Falta Miga conectada: alguien debe elegirla.');
  if (!players.some(person => person.connected && person.character !== null && person.character !== 'miga')) blockers.push('Falta al menos un fantasma humano conectado.');
  const noCharacter = players.filter(person => !person.character);
  if (noCharacter.length) blockers.push(`Sin personaje: ${noCharacter.map(person => personName(person, playerId)).join(', ')}.`);
  const unready = players.filter(person => !person.ready);
  if (unready.length) blockers.push(`Sin preparar: ${unready.map(person => personName(person, playerId)).join(', ')}.`);
  const absent = players.filter(person => !person.connected);
  if (absent.length) blockers.push(`Personas ausentes: ${absent.map(person => personName(person, playerId)).join(', ')}. Deben volver o el anfitrión puede retirarlas antes de iniciar.`);
  const host = players.find(person => person.playerId === room.hostPlayerId);
  if (!host?.connected) blockers.push('Falta un anfitrión conectado para iniciar.');
  const hostMessage = room.hostPlayerId === playerId
    ? 'Tú eres el anfitrión: puedes iniciar cuando no quede ninguna condición pendiente.'
    : `Sólo ${host?.nickname ?? 'el anfitrión'} puede iniciar la partida; tú puedes elegir personaje y prepararte.`;
  return { canStart: isWaitingLobby(room) && blockers.length === 0, blockers, hostMessage };
}

const EXPIRY_REASONS: Record<string, string> = {
  room_empty: 'Sala sin personas conectadas (2 min)',
  lobby_inactive: 'Inactividad del vestíbulo (5 min)',
  lobby_expired: 'Máximo del vestíbulo (15 min)',
  room_expired: 'Tiempo máximo de la sala',
  match_expired: 'Tiempo máximo desde el inicio',
  active_expired: 'Tiempo activo disponible',
  protagonist_timeout: 'Plazo de recuperación de Miga',
  message_limit: 'Límite de mensajes',
};

/** A local display only: reaching zero never closes a room or sends an action. */
export function roomExpiry(room: { expiresAt?: number; expiryReason?: string | null }, serverTime: number, receivedAt: number, now: number): { text: string; warning: string; urgent: boolean; seconds: number } | null {
  if (!Number.isFinite(room.expiresAt) || !Number.isFinite(serverTime)) return null;
  const remaining = Math.max(0, room.expiresAt! - serverTime - Math.max(0, now - receivedAt));
  const seconds = Math.ceil(remaining / 1000);
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const reason = EXPIRY_REASONS[room.expiryReason ?? ''] ?? 'Vencimiento de la sala';
  return {
    text: `${reason} · ${duration}`,
    warning: seconds === 0 ? 'Plazo cumplido. Esperando la confirmación del servidor.' : remaining <= 60_000 ? 'Último minuto antes del cierre por este límite.' : '',
    urgent: remaining <= 60_000,
    seconds,
  };
}
