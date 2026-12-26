import { build } from 'esbuild';
import { mkdir, copyFile, writeFile, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  outfile: 'dist/assets/game.js',
  sourcemap: false,
  minify: true,
  legalComments: 'none',
});
await copyFile('index.html', 'dist/index.html');
await copyFile('src/style.css', 'dist/assets/style.css');
await writeFile('dist/manus-routes.json', JSON.stringify({ routes: [{ path: '/', title: 'Laberinto [c]' }] }, null, 2) + '\n');
console.log('Cliente individual compilado en dist/; sin escribir en sitio/.');
