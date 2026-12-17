import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeQuery, exactTerms, chapterUrl, sectionMatches, MAX_QUERY_LENGTH } from '../sitio/assets/js/busqueda.mjs';

const base = 'https://computo.org/buscar/index.html';

test('normaliza espacios, texto Unicode y consultas vacías sin exigir dos caracteres', () => {
  assert.equal(normalizeQuery('  criptografía\n  cuántica  '), 'criptografía cuántica');
  assert.equal(normalizeQuery('Ｃ'), 'C');
  assert.equal(normalizeQuery(null), '');
  assert.equal(normalizeQuery('C'), 'C');
  assert.equal(normalizeQuery('"Alan Turing"'), '"Alan Turing"');
  assert.equal(normalizeQuery('a'.repeat(400)).length, MAX_QUERY_LENGTH);
});

test('consulta términos completos y conserva frases sin forzar una frase para todas las palabras', () => {
  assert.deepEqual(exactTerms('video'), ['"video"']);
  assert.deepEqual(exactTerms('memoria DRAM'), ['"memoria"', '"DRAM"']);
  assert.deepEqual(exactTerms('"Alan Turing" inteligencia'), ['"Alan Turing"', '"inteligencia"']);
  assert.deepEqual(exactTerms('«Alan Turing» inteligencia'), ['"Alan Turing"', '"inteligencia"']);
  assert.deepEqual(exactTerms('MEMORIA memoria'), ['"memoria"']);
  assert.deepEqual(exactTerms('"Alan Turing'), ['"Alan"', '"Turing"']);
  assert.deepEqual(exactTerms('""   '), []);
  assert.deepEqual(exactTerms('C'), ['"C"']);
});

test('acepta sólo enlaces internos a capítulos y conserva sus anclas', () => {
  assert.equal(chapterUrl('/historia/articulos/memoria.html#ram', base), '/historia/articulos/memoria.html#ram');
  assert.equal(chapterUrl('../historia/articulos/lenguaje-c.html', base), '/historia/articulos/lenguaje-c.html');
  assert.equal(chapterUrl('https://computo.org/historia/articulos/c.html?tracking=x#ejemplo', base), '/historia/articulos/c.html#ejemplo');
  for (const value of ['javascript:alert(1)', 'https://otro.org/historia/articulos/c.html', '//otro.org/c.html', '/referencias/index.html', '/historia/articulos/../../buscar/index.html', '/historia/articulos/c.html/extra']) {
    assert.equal(chapterUrl(value, base), null, value);
  }
});

test('prefiere secciones enlazables, con máximo de tres por capítulo', () => {
  const data = { url: '/historia/articulos/memoria.html', sub_results: [
    { url: '/historia/articulos/memoria.html', title: 'Capítulo' },
    ...['uno', 'dos', 'tres', 'cuatro'].map(id => ({ url: '/historia/articulos/memoria.html#' + id, title: id }))
  ] };
  assert.deepEqual(sectionMatches(data).map(part => part.title), ['uno', 'dos', 'tres']);
  assert.deepEqual(sectionMatches({ url: data.url }), [{ url: data.url }]);
  assert.deepEqual(sectionMatches({ sub_results: [{ title: 'Introducción' }] }), [{ title: 'Introducción' }]);
});
