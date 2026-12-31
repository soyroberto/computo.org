import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const characters = ['miga', 'bruma', 'eco', 'nimbo', 'lumbre'];
const names = ['Miga', 'Bruma', 'Eco', 'Nimbo', 'Lumbre'];

// These checks read the shipping HTML, rather than a mock client or a copy of CSS.
function attributes(source) {
  return Object.fromEntries([...source.matchAll(/(?:^|\s)([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)]
    .map((match) => [match[1], match[2] ?? match[3] ?? match[4] ?? '']));
}
function elements(source, tag) {
  return [...source.matchAll(new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, 'g'))]
    .map((match) => ({ attributes: attributes(match[1]), content: match[2] }));
}
function hasClass(element, name) {
  return (element.attributes.class ?? '').split(/\s+/).includes(name);
}
function symbols(source) {
  return elements(source, 'span').filter((element) => hasClass(element, 'cast-symbol'));
}
function fragment(pattern) {
  const match = html.match(pattern);
  assert.ok(match, `Expected HTML section: ${pattern}`);
  return match[1];
}
const hero = fragment(/<div\b[^>]*class="hero-cast"[^>]*>([\s\S]*?)<\/div>/);
const lobby = fragment(/<div\b[^>]*id="character-choices"[^>]*>([\s\S]*?)<\/div>/);
const side = fragment(/<section\b[^>]*class="cast-card"[^>]*>([\s\S]*?)<\/section>/);

function checkSymbols(source) {
  const actual = symbols(source);
  assert.equal(actual.length, 5);
  assert.deepEqual(actual.map((element) => characters.find((character) => hasClass(element, character))), characters);
  for (const [index, element] of actual.entries()) {
    assert.equal(element.content.trim(), '', `${characters[index]} must have no body letters or adornments`);
    assert.equal(element.attributes['aria-hidden'], 'true', `${characters[index]} is decorative`);
    assert.deepEqual(element.attributes.class.split(/\s+/).sort(), ['cast-symbol', characters[index]].sort());
  }
}

test('símbolos: los tres contextos contienen los mismos cinco cuerpos decorativos, sin letras ni adornos HTML', () => {
  for (const section of [hero, lobby, side]) checkSymbols(section);
  assert.equal(symbols(html).length, 15, 'No old or extra cast symbols remain elsewhere');
});

test('símbolos: las cinco plazas conservan data-character, nombre externo y estado seleccionable', () => {
  const buttons = elements(lobby, 'button');
  assert.equal(buttons.length, 5);
  assert.deepEqual(buttons.map((button) => button.attributes['data-character']), characters);
  for (const [index, button] of buttons.entries()) {
    assert.ok(hasClass(button, 'character-choice'));
    assert.equal(button.attributes.type, 'button');
    assert.equal(button.attributes['aria-pressed'], 'false');
    assert.equal(button.attributes['aria-hidden'], undefined, 'Only the symbol, not the button, is hidden');
    assert.equal(button.attributes['aria-label'], undefined, 'The visible external name labels the button');
    assert.deepEqual(elements(button.content, 'strong').map((element) => element.content), [names[index]]);
    checkSingleSymbol(button.content, characters[index]);
  }
});

function checkSingleSymbol(source, character) {
  const actual = symbols(source);
  assert.equal(actual.length, 1);
  assert.ok(hasClass(actual[0], character));
  assert.equal(actual[0].content.trim(), '');
}

test('símbolos: el panel lateral conserva los nombres y las descripciones fuera de los cuerpos', () => {
  assert.deepEqual(elements(side, 'strong').map((element) => element.content), names);
  const descriptions = ['Recoge y escapa', 'Te sigue de cerca', 'Busca tu próximo giro', 'Corta tu camino', 'Patrulla y caza'];
  const textSpans = elements(side, 'span').filter((element) => !hasClass(element, 'cast-symbol')).map((element) => element.content.trim());
  for (const description of descriptions) assert.ok(textSpans.includes(description));
});

test('símbolos: se preservan todos los IDs y los enlaces accesibles de controles y recuperación', () => {
  const expectedIds = [
    'help-button', 'map-name', 'board-shell', 'game', 'menu', 'difficulty', 'play-button',
    'create-room-button', 'join-room-button', 'online-panel', 'online-title', 'online-close',
    'online-status', 'online-entry', 'nickname', 'invite-link', 'online-create', 'online-join',
    'online-lobby', 'room-info', 'copy-invite', 'character-choices', 'room-players',
    'ready-button', 'start-room', 'leave-room', 'pause-panel', 'pause-reason', 'resume-button',
    'pause-restart', 'result-panel', 'result-title', 'result-copy', 'result-score', 'result-notice', 'again-button',
    'menu-button', 'phase-note', 'fullscreen-button', 'score', 'level', 'lives', 'remaining',
    'progress-fill', 'power-status', 'pause-button', 'sound-button', 'volume',
    'connection-status', 'own-character', 'help-dialog', 'close-help', 'help-title', 'help-done',
    'lobby-content', 'room-expiry', 'room-countdown', 'room-expiry-warning', 'own-lobby-state',
    'room-role-summary', 'start-conditions-title', 'start-requirements', 'host-instruction',
    'keep-waiting', 'close-room-button', 'connection-expiry', 'connection-close-room',
    'close-room-dialog', 'close-room-title', 'close-room-description', 'cancel-close-room', 'confirm-close-room',
  ];
  const tags = [...html.matchAll(/<[a-z][\w-]*\b([^>]*)>/g)].map((match) => attributes(match[1]));
  const actualIds = tags.filter((tag) => tag.id).map((tag) => tag.id);
  assert.deepEqual(actualIds.sort(), expectedIds.sort());
  assert.equal(new Set(actualIds).size, actualIds.length);
  const byId = new Map(tags.filter((tag) => tag.id).map((tag) => [tag.id, tag]));
  assert.equal(byId.get('character-choices').role, 'group');
  assert.equal(byId.get('character-choices')['aria-label'], 'Personaje para esta sala');
  assert.equal(byId.get('nickname').minlength, '2');
  assert.equal(byId.get('nickname').maxlength, '20');
  assert.equal(byId.get('nickname').autocomplete, 'off');
  assert.equal(byId.get('invite-link').autocomplete, 'off');
  assert.equal(byId.get('online-lobby')['aria-hidden'], 'true');
  assert.equal(byId.get('online-panel')['aria-hidden'], 'true');
  assert.equal(byId.get('online-status').role, 'status');
  assert.equal(byId.get('connection-status')['aria-live'], 'polite');
  for (const tag of tags) {
    for (const attribute of ['for', 'aria-labelledby', 'aria-describedby']) {
      for (const id of (tag[attribute] ?? '').split(/\s+/).filter(Boolean)) {
        assert.ok(byId.has(id), `${attribute} still resolves to ${id}`);
      }
    }
  }
});
