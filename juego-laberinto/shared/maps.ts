import type { MapDefinition, Point } from './types.js';

const WIDTH = 27;
const HEIGHT = 23;

/** Todas las rutas se unen a la cuadrícula principal; los anillos no crean islas. */
function makeMap(id: string, name: string, columns: number[], bands: number[], rings: number[][]): MapDefinition {
  const cells = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('#'));
  const horizontal = (y: number, left: number, right: number) => {
    for (let x = left; x <= right; x++) cells[y][x] = '.';
  };
  const vertical = (x: number, top: number, bottom: number) => {
    for (let y = top; y <= bottom; y++) cells[y][x] = '.';
  };
  const rectangle = (left: number, top: number, right: number, bottom: number) => {
    horizontal(top, left, right);
    horizontal(bottom, left, right);
    vertical(left, top, bottom);
    vertical(right, top, bottom);
  };
  for (const y of bands) horizontal(y, 1, 25);
  for (const x of columns) vertical(x, 1, 21);
  for (const [left, top, right, bottom] of rings) rectangle(left, top, right, bottom);
  // Plaza central propia, abierta por la ruta vertical y el túnel horizontal.
  rectangle(11, 9, 15, 13);
  horizontal(11, 0, 26);
  vertical(13, 1, 21);
  const heroSpawn: Point = { x: 13, y: 21 };
  const ghostSpawns: Point[] = [{ x: 11, y: 11 }, { x: 13, y: 9 }, { x: 15, y: 11 }, { x: 13, y: 13 }];
  const home: Point = { x: 13, y: 11 };
  const fruitSpawn: Point = { x: 13, y: 17 };
  for (const point of [heroSpawn, ...ghostSpawns, home, fruitSpawn]) cells[point.y][point.x] = ' ';
  // Los extremos del túnel son tránsito, no objetos fuera del borde visible.
  cells[11][0] = ' ';
  cells[11][26] = ' ';
  for (const [x, y] of [[1, 1], [25, 1], [1, 21], [25, 21]]) cells[y][x] = 'o';
  return { id, name, width: WIDTH, height: HEIGHT, rows: cells.map(row => row.join('')), heroSpawn, ghostSpawns, home, fruitSpawn, tunnelRow: 11 };
}

export const MAPS: MapDefinition[] = [
  makeMap('patio-de-bruma', 'Patio de Bruma', [1, 7, 13, 19, 25], [1, 5, 11, 17, 21], [[3, 3, 7, 7], [19, 15, 23, 19]]),
  makeMap('jardin-de-ecos', 'Jardín de Ecos', [1, 5, 13, 21, 25], [1, 7, 11, 15, 21], [[5, 3, 9, 7], [17, 15, 21, 19], [9, 15, 13, 19]]),
  makeMap('claustro-de-lumbre', 'Claustro de Lumbre', [1, 9, 13, 17, 25], [1, 5, 11, 17, 21], [[3, 5, 9, 9], [17, 13, 23, 17], [9, 17, 17, 19]]),
];
