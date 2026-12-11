/*
 * Tutorial básico para terminal Linux con BusyBox.
 * Copyright (C) 2026
 * SPDX-License-Identifier: GPL-2.0-or-later
 */

export const lessons = [
  {
    id: 'identidad',
    title: 'Conoce el sistema y tu ubicación',
    body: 'La terminal puede mostrar información del sistema y la carpeta en la que estás. Ejecuta cada comando por separado.',
    command: 'uname -a\npwd',
    explanation: '`uname -a` muestra datos del sistema. `pwd` indica la ruta de la carpeta actual.',
  },
  {
    id: 'explorar-carpetas',
    title: 'Explora carpetas',
    body: 'Mira qué hay en la carpeta actual y luego cambia a `/tmp`, un lugar temporal del sistema.',
    command: 'ls\ncd /tmp\npwd\nls',
    explanation: '`ls` lista archivos y carpetas; `cd` cambia de carpeta. Al terminar, puedes volver con `cd` seguido de la ruta que indique `pwd` antes de cambiar.',
  },
  {
    id: 'version-linux',
    title: 'Lee información de Linux',
    body: 'El sistema expone información del kernel en archivos dentro de `/proc`. Lee la versión desde allí.',
    command: 'cat /proc/version',
    explanation: '`cat` imprime el contenido de un archivo. `/proc/version` es información del sistema disponible en tiempo de ejecución.',
  },
  {
    id: 'crear-archivo',
    title: 'Crea tu espacio de práctica',
    body: 'Crea una carpeta temporal y escribe una línea en un archivo. Estos cambios se guardan solo en el entorno temporal; al restablecerlo, desaparecen.',
    command: 'mkdir -p /tmp/mi-lab\nprintf "hola desde la terminal\\n" > /tmp/mi-lab/notas.txt\ncat /tmp/mi-lab/notas.txt',
    explanation: '`mkdir -p` crea la carpeta aunque ya exista. `>` escribe en el archivo (y reemplaza su contenido anterior); `cat` te permite comprobarlo.',
  },
  {
    id: 'buscar-texto',
    title: 'Busca texto en un archivo',
    body: 'Usa el archivo de práctica creado en el paso anterior para encontrar la palabra `hola`.',
    command: 'grep hola /tmp/mi-lab/notas.txt',
    explanation: '`grep` muestra las líneas que contienen el texto indicado. La ruta es la misma que usaste al crear el archivo.',
  },
  {
    id: 'contar-lineas',
    title: 'Conecta comandos con una tubería',
    body: 'Cuenta las líneas del archivo de práctica pasando la salida de un comando al siguiente.',
    command: 'cat /tmp/mi-lab/notas.txt | wc -l',
    explanation: 'El símbolo `|` envía la salida de `cat` a `wc -l`, que cuenta las líneas. La tubería conecta comandos; no crea otra copia del archivo.',
  },
  {
    id: 'procesos',
    title: 'Mira los procesos y aprende a interrumpir',
    body: 'Consulta los procesos activos. No se inicia ningún proceso interminable por defecto. Si más adelante ejecutas un comando que no termina, puedes interrumpirlo con Ctrl+C.',
    command: 'ps',
    explanation: '`ps` muestra procesos activos. Ctrl+C envía una interrupción al programa que está en primer plano; no equivale a cerrar la terminal ni a certificar que dominas el comando.',
  },
];

export function createTutorialState() {
  return { index: 0, practiced: [] };
}

export function nextLesson(state) {
  return { ...state, index: Math.min(state.index + 1, lessons.length - 1), practiced: [...state.practiced] };
}

export function previousLesson(state) {
  return { ...state, index: Math.max(state.index - 1, 0), practiced: [...state.practiced] };
}

export function markPracticed(state) {
  const id = lessons[state.index]?.id;
  const practiced = id && !state.practiced.includes(id)
    ? [...state.practiced, id]
    : [...state.practiced];
  return { ...state, practiced };
}
