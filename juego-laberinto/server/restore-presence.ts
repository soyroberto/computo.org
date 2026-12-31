import type { PrivateRoomCheckpoint } from './room-model.js';

/** Sólo descriptors de attachments privados del servidor, nunca datos del cliente. */
export interface RestoredSocketPresence {
  playerId: string | null;
  open: boolean;
  visible: boolean;
  replaced: boolean;
}

/**
 * Antes del 31dic, una pestaña oculta figuraba como transporte desconectado.
 * Corregir sólo esa representación legada con socket autenticado aún OPEN;
 * no recuperar cortes reales, registros nuevos ni secretos ya invalidados.
 * Los techos globales se evalúan normalmente después con el reloj actual.
 */
export function normalizeLegacyPresence(data: PrivateRoomCheckpoint, sockets: readonly RestoredSocketPresence[]): PrivateRoomCheckpoint {
  if (data.phase === 'closed' || data.closure !== null || data.startedAt === null) return data;
  const liveHidden = new Set(sockets.filter(socket => socket.open && !socket.replaced && socket.visible === false && socket.playerId).map(socket => socket.playerId));
  let changed = false;
  const players = data.players.map(player => {
    const legacy = !Object.prototype.hasOwnProperty.call(player, 'present') && !Object.prototype.hasOwnProperty.call(player, 'absentSince');
    if (!legacy || player.connected !== false || player.reservationExpired !== false || typeof player.resumeSecretHash !== 'string' || !player.resumeSecretHash.trim() || !liveHidden.has(player.playerId)) return player;
    changed = true;
    return { ...player, connected: true, present: false, absentSince: player.disconnectedAt ?? data.now, disconnectedAt: null, reservationExpiresAt: null };
  });
  return changed ? { ...data, players } : data;
}
