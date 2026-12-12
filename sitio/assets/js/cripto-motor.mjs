/** Reglas originales de Sala de claves. Cifrados docentes, nunca para secretos reales. */
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeLetters(text) {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
}

function requireShift(shift) {
  if (!Number.isInteger(shift)) throw new TypeError('El desplazamiento debe ser entero.');
  return ((shift % 26) + 26) % 26;
}

export function caesar(text, shift) {
  const offset = requireShift(shift);
  return normalizeLetters(text).replace(/[A-Z]/g, letter =>
    ALPHABET[(ALPHABET.indexOf(letter) + offset) % 26]);
}

export function validateAlphabet(alphabet) {
  return typeof alphabet === 'string' && alphabet.length === 26 &&
    [...alphabet].every(letter => ALPHABET.includes(letter)) && new Set(alphabet).size === 26;
}

export function substitute(text, alphabet) {
  if (!validateAlphabet(alphabet)) throw new TypeError('Hace falta una permutación A–Z.');
  return normalizeLetters(text).replace(/[A-Z]/g, letter => alphabet[ALPHABET.indexOf(letter)]);
}

export function validateMap(mapping) {
  const entries = Object.entries(mapping);
  return entries.every(([key, value]) => ALPHABET.includes(key) && key.length === 1 &&
    (value === '' || (value.length === 1 && ALPHABET.includes(value)))) &&
    new Set(entries.filter(([, value]) => value).map(([, value]) => value)).size ===
    entries.filter(([, value]) => value).length;
}

export function decodeSubstitution(text, mapping) {
  if (!validateMap(mapping)) throw new TypeError('Cada letra debe tener un destino distinto.');
  return normalizeLetters(text).replace(/[A-Z]/g, letter => mapping[letter] || '·');
}

export function frequencies(text) {
  const counts = Object.fromEntries([...ALPHABET].map(letter => [letter, 0]));
  const letters = normalizeLetters(text).match(/[A-Z]/g) || [];
  for (const letter of letters) counts[letter] += 1;
  return Object.entries(counts).map(([letter, count]) => ({letter, count,
    percent: letters.length ? count * 100 / letters.length : 0}))
    .sort((a, b) => b.count - a.count || ALPHABET.indexOf(a.letter) - ALPHABET.indexOf(b.letter));
}

const CLASSIC = [
  {plain: 'EL ARCHIVO ABRE AL AMANECER', shift: 7,
    substitution: 'CADA CLAVE DEBE SER SECRETA', alphabet: 'QWERTYUIOPASDFGHJKLZXCVBNM'},
  {plain: 'LA BIBLIOTECA GUARDA LA HISTORIA', shift: 19,
    substitution: 'LA MEMORIA CONSERVA LAS IDEAS', alphabet: 'MNBVCXZLKJHGFDSAPOIUYTREWQ'},
  {plain: 'LAS IDEAS VIAJAN ENTRE PERSONAS', shift: 12,
    substitution: 'LOS DATOS NECESITAN CONTEXTO', alphabet: 'ZEBRASCDFGHIJKLMNOPQTUVWXY'}
];
const HASHES = [
  {original: 'El archivo abre a las 9.', candidate: 'El archivo abre a las 8.'},
  {original: 'Conservar la memoria.', candidate: 'Conservar la memoria.'},
  {original: 'El museo abre mañana.', candidate: 'El museo abre mañana. '}
];
export const MISSION_TYPES = ['caesar', 'substitution', 'integrity'];

export function challengeFor(type, variant = 0) {
  if (!MISSION_TYPES.includes(type)) throw new TypeError('Misión desconocida.');
  if (!Number.isInteger(variant) || variant < 0) throw new RangeError('Variante no válida.');
  const item = CLASSIC[variant % CLASSIC.length];
  if (type === 'caesar') return {type, plain: item.plain, shift: item.shift,
    cipher: caesar(item.plain, item.shift), title: 'La rueda de César',
    hints: ['Prueba los desplazamientos: todas las letras retroceden el mismo número de posiciones.',
      `La primera palabra es ${item.plain.split(' ')[0]}. Usa esa pareja para hallar el desplazamiento.`]};
  if (type === 'substitution') {
    const first = item.substitution.split(' ')[0];
    return {type, plain: item.substitution, alphabet: item.alphabet,
      cipher: substitute(item.substitution, item.alphabet), title: 'Una letra por otra',
      hints: ['Las letras repetidas y los espacios conservan su patrón. La letra más frecuente no siempre es E en un texto corto.',
        `La primera palabra cifrada es ${substitute(first, item.alphabet)} y se lee ${first}.` ]};
  }
  return {type, ...HASHES[variant % HASHES.length], title: 'La huella del mensaje',
    hints: ['SHA-256 procesa bytes. Un espacio final también forma parte del mensaje.',
      'Compara las dos huellas completas. Una huella sin clave no prueba quién escribió el mensaje.']};
}

export function correctAnswer(challenge, answer) {
  if (challenge.type === 'caesar') return typeof answer === 'number' &&
    Number.isInteger(answer) && answer === challenge.shift;
  if (challenge.type === 'substitution') return typeof answer === 'string' &&
    normalizeLetters(answer) === challenge.plain;
  return answer !== null && typeof answer === 'object' &&
    typeof answer.same === 'boolean' && typeof answer.candidate === 'string' &&
    answer.same === (challenge.original === answer.candidate);
}

export class GameRound {
  constructor(challenge, {timed = false, limit = 180} = {}) {
    if (!Number.isFinite(limit) || limit <= 0) throw new RangeError('Duración no válida.');
    this.challenge = challenge;
    this.timed = timed;
    this.limit = limit;
    this.elapsed = 0;
    this.paused = false;
    this.status = 'playing';
    this.hintsUsed = 0;
    this.wrongAttempts = 0;
    this.points = 0;
  }
  get active() { return this.status === 'playing' && !this.paused; }
  advance(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Intervalo no válido.');
    if (this.active) {
      this.elapsed += seconds;
      if (this.timed && this.elapsed >= this.limit) {
        this.elapsed = this.limit;
        this.status = 'expired';
      }
    }
    return this.status;
  }
  togglePause() {
    if (this.status === 'playing') this.paused = !this.paused;
    return this.paused;
  }
  hint() {
    if (!this.active || this.hintsUsed >= this.challenge.hints.length) return null;
    return this.challenge.hints[this.hintsUsed++];
  }
  verify(answer) {
    if (!this.active) return false;
    if (correctAnswer(this.challenge, answer)) {
      this.status = 'solved';
      this.points = Math.max(20, 100 - this.hintsUsed * 20 - this.wrongAttempts * 5);
      return true;
    }
    this.wrongAttempts += 1;
    return false;
  }
  reveal() {
    if (this.status === 'playing' || this.status === 'expired') {
      this.status = 'revealed';
      this.paused = false;
      this.points = 0;
    }
    return this.status;
  }
}

export async function sha256Text(text, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle) throw new Error('SHA-256 requiere HTTPS o localhost y Web Crypto.');
  const bytes = new TextEncoder().encode(text);
  const digest = await cryptoProvider.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
