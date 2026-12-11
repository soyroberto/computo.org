/*
 * Pruebas del tutorial básico para terminal Linux con BusyBox.
 * Copyright (C) 2026
 * SPDX-License-Identifier: GPL-2.0-or-later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lessons,
  createTutorialState,
  nextLesson,
  previousLesson,
  markPracticed,
} from '../src/tutorial.js';

test('hay siete lecciones con los campos requeridos', () => {
  assert.equal(lessons.length, 7);
  assert.ok(lessons.every(({ id, title, body, command, explanation }) =>
    [id, title, body, command, explanation].every((value) => typeof value === 'string' && value.length > 0)));
});

test('el estado inicial comienza en la primera lección sin marcas', () => {
  assert.deepEqual(createTutorialState(), { index: 0, practiced: [] });
});

test('avanzar crea un nuevo estado sin mutar el original', () => {
  const original = createTutorialState();
  const advanced = nextLesson(original);
  assert.deepEqual(original, { index: 0, practiced: [] });
  assert.equal(advanced.index, 1);
  assert.notEqual(advanced, original);
  assert.notEqual(advanced.practiced, original.practiced);
});

test('avanzar se detiene en la última lección', () => {
  const last = { index: lessons.length - 1, practiced: [] };
  assert.equal(nextLesson(last).index, lessons.length - 1);
  assert.equal(last.index, lessons.length - 1);
});

test('retroceder desde la primera lección no baja de cero', () => {
  const initial = createTutorialState();
  assert.equal(previousLesson(initial).index, 0);
  assert.equal(initial.index, 0);
});

test('retroceder desde otra lección crea un nuevo estado', () => {
  const current = { index: 3, practiced: ['identidad'] };
  const previous = previousLesson(current);
  assert.equal(previous.index, 2);
  assert.deepEqual(previous.practiced, ['identidad']);
  assert.notEqual(previous.practiced, current.practiced);
  assert.equal(current.index, 3);
});

test('marcar practicado añade el id de la lección actual sin modificar el original', () => {
  const original = createTutorialState();
  const marked = markPracticed(original);
  assert.deepEqual(marked.practiced, ['identidad']);
  assert.deepEqual(original.practiced, []);
  assert.notEqual(marked.practiced, original.practiced);
});

test('marcar la misma lección más de una vez no duplica el id', () => {
  const alreadyMarked = { index: 0, practiced: ['identidad'] };
  assert.deepEqual(markPracticed(alreadyMarked).practiced, ['identidad']);
});

test('marcar una lección distinta conserva las marcas previas', () => {
  const current = { index: 1, practiced: ['identidad'] };
  assert.deepEqual(markPracticed(current).practiced, ['identidad', 'explorar-carpetas']);
  assert.deepEqual(current.practiced, ['identidad']);
});

test('los comandos no requieren red ni instalación de paquetes', () => {
  const commands = lessons.map(({ command }) => command).join('\n');
  assert.doesNotMatch(commands, /\b(?:sudo|apt|apt-get|apk|opkg|pip|npm|curl|wget|ssh|ping|nc|telnet)\b/i);
});

test('las lecciones de escritura usan el mismo directorio temporal', () => {
  const commands = lessons.map(({ command }) => command).join('\n');
  assert.match(commands, /mkdir -p \/tmp\/mi-lab/);
  assert.match(commands, /\/tmp\/mi-lab\/notas\.txt/);
  assert.equal((commands.match(/\/tmp\/mi-lab\/notas\.txt/g) ?? []).length, 4);
});

test('ps es la única lección de procesos y explica Ctrl+C sin iniciar bucles', () => {
  const processLesson = lessons.find(({ id }) => id === 'procesos');
  assert.equal(processLesson.command, 'ps');
  assert.match(processLesson.body, /Ctrl\+C/);
  assert.doesNotMatch(processLesson.command, /\b(?:yes|sleep|while|for)\b/);
});

test('el estado del tutorial es independiente del DOM y almacenamiento del navegador', () => {
  const source = [createTutorialState, nextLesson, previousLesson, markPracticed]
    .map((fn) => fn.toString()).join('\n');
  assert.doesNotMatch(source, /localStorage|document\.|window\./);
});
