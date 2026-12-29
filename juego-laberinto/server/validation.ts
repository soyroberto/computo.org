import { CHARACTER_CHOICES, PILOT_LIMITS, PROTOCOL_VERSION } from '../shared/protocol.js';
import type { ClientMessage, CreateRoomRequest } from '../shared/protocol.js';

export class ProtocolError extends Error {
  constructor(public readonly code: string, message: string, public readonly status = 400, public readonly fatal = false) { super(message); }
}
export function fail(code: string, message: string, status = 400, fatal = false): never { throw new ProtocolError(code, message, status, fatal); }
export function exact(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
}
export function parseCreate(value: unknown): CreateRoomRequest {
  if (!exact(value, ['version', 'difficulty'])) fail('INVALID_MESSAGE', 'La solicitud de sala no es válida.');
  if (value.version !== PROTOCOL_VERSION) fail('VERSION_MISMATCH', 'La versión del juego no coincide. Actualiza la página.');
  if (!['easy', 'normal', 'hard'].includes(value.difficulty as string)) fail('INVALID_DIFFICULTY', 'La dificultad no existe.');
  return value as unknown as CreateRoomRequest;
}
export function parseMessage(text: string): ClientMessage {
  if (new TextEncoder().encode(text).byteLength > PILOT_LIMITS.messageBytes) fail('MESSAGE_TOO_LARGE', 'El mensaje supera 1 KiB.', 400, true);
  let value: unknown;
  try { value = JSON.parse(text); } catch { fail('INVALID_JSON', 'El mensaje debe ser JSON válido.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_MESSAGE', 'El mensaje no es válido.');
  const v = value as Record<string, unknown>;
  if (v.type === 'join' || v.type === 'resume') {
    const keys = v.type === 'join' ? ['type', 'version', 'invitation', 'nickname'] : ['type', 'version', 'playerId', 'resumeSecret'];
    if (!exact(v, keys)) fail('INVALID_MESSAGE', 'El acceso contiene campos no permitidos.', 400, true);
    if (v.version !== PROTOCOL_VERSION) fail('VERSION_MISMATCH', 'La versión del juego no coincide. Actualiza la página.', 400, true);
    if (v.type === 'join') {
      if (typeof v.invitation !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(v.invitation)) fail('INVALID_INVITATION', 'La invitación no es válida.', 400, true);
      if (typeof v.nickname !== 'string' || [...v.nickname.trim()].length < 2 || [...v.nickname.trim()].length > 20 || /[\u0000-\u001f\u007f]/u.test(v.nickname)) fail('INVALID_NICKNAME', 'El apodo debe tener entre 2 y 20 caracteres, sin controles.');
    } else if (typeof v.playerId !== 'string' || !/^[a-f0-9]{32}$/.test(v.playerId) || typeof v.resumeSecret !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(v.resumeSecret)) fail('INVALID_RESUME_SECRET', 'La credencial de recuperación no es válida.', 400, true);
    return v as unknown as ClientMessage;
  }
  const extra: Record<string, string[]> = { select: ['character'], ready: ['ready'], start: [], input: ['direction'], pause_request: [], rematch: [], leave: [], presence: ['visible'], close_room: [], remove_player: ['playerId'], keep_waiting: [] };
  if (typeof v.type !== 'string' || !Object.hasOwn(extra, v.type) || !exact(v, ['type', 'seq', ...extra[v.type]])) fail('INVALID_MESSAGE', 'La acción contiene campos o tipo no permitidos.');
  if (!Number.isSafeInteger(v.seq) || (v.seq as number) < 1) fail('INVALID_SEQUENCE', 'La secuencia debe ser un entero positivo.');
  if (v.type === 'select' && !CHARACTER_CHOICES.includes(v.character as never)) fail('CHARACTER_INVALID', 'El personaje no existe.');
  if (v.type === 'input' && !['up', 'down', 'left', 'right', 'none'].includes(v.direction as string)) fail('INVALID_DIRECTION', 'La dirección no existe.');
  if (v.type === 'ready' && typeof v.ready !== 'boolean') fail('INVALID_MESSAGE', 'La preparación debe ser booleana.');
  if (v.type === 'presence' && typeof v.visible !== 'boolean') fail('INVALID_MESSAGE', 'La visibilidad debe ser booleana.');
  if (v.type === 'remove_player' && (typeof v.playerId !== 'string' || !/^[a-f0-9]{32}$/.test(v.playerId))) fail('INVALID_MESSAGE', 'El identificador de participante no es válido.');
  return v as unknown as ClientMessage;
}
export function randomHex(bytes = 16): string { return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), x => x.toString(16).padStart(2, '0')).join(''); }
export function randomSecret(): string { return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''); }
export async function secretHash(domain: 'invitation' | 'resume', secret: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${domain}\0${secret}`));
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
}
export function equalHash(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
