import type { CharacterId, Difficulty, Direction, GameEvent, GameState } from './types.js';
import type { RoomSnapshot } from '../server/room-model.js';

export const PROTOCOL_VERSION = 'laberinto-online-v1';
export const PILOT_LIMITS = Object.freeze({ dailyRooms: 3, concurrentRooms: 1, messages: 27_000, messageBytes: 1024, rate: 4, burst: 8, outputBytes: 65_536 });
export interface RoomTicket { version: string; roomId: string; invitation: string; }
export interface AdmissionStatus {
  version: string; available: boolean; dailyRemaining: number; concurrent: number;
  dailyLimit: number; concurrentLimit: number; resetsAt: number;
}
export interface OnlineSnapshot {
  version: string;
  revision: number;
  epoch: string;
  serverTime: number;
  room: RoomSnapshot;
  game: GameState | null;
  matchId: number;
  ack: Record<string, number>;
  events: GameEvent[];
  pause: { votes: string[]; used: number; until: number | null };
  usage: { messages: number; messageLimit: number; activeMs: number; activeLimitMs: number; closesAt: number };
  restored: boolean;
}
export type ClientMessage =
  | { type: 'join'; version: string; invitation: string; nickname: string }
  | { type: 'resume'; version: string; playerId: string; resumeSecret: string }
  | { type: 'select'; seq: number; character: CharacterId }
  | { type: 'ready'; seq: number; ready: boolean }
  | { type: 'start'; seq: number }
  | { type: 'input'; seq: number; direction: Direction }
  | { type: 'pause_request'; seq: number }
  | { type: 'rematch'; seq: number }
  | { type: 'leave'; seq: number }
  | { type: 'close_room'; seq: number }
  | { type: 'remove_player'; seq: number; playerId: string }
  | { type: 'keep_waiting'; seq: number }
  | { type: 'presence'; seq: number; visible: boolean };
export type ServerMessage =
  | { type: 'welcome'; playerId: string; resumeSecret?: string; snapshot: OnlineSnapshot }
  | { type: 'snapshot'; snapshot: OnlineSnapshot }
  | { type: 'error'; code: string; message: string; fatal?: boolean }
  | { type: 'closed'; code: string; message: string };
export interface CreateRoomRequest { version: string; difficulty: Difficulty; }
export const CHARACTER_CHOICES: readonly CharacterId[] = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
