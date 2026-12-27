import { build } from 'esbuild';
import { mkdir, copyFile, writeFile, readFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
await build({
  entryPoints: ['src/main.ts'], bundle: true, format: 'esm', target: ['es2022'],
  outfile: 'dist/assets/game.js', sourcemap: false, minify: true, legalComments: 'none',
});
await copyFile('src/style.css', 'dist/assets/style.css');
const version = async file => createHash('sha256').update(await readFile(file)).digest('hex').slice(0,16);
const html = (await readFile('index.html','utf8'))
  .replaceAll('./assets/game.js', `./assets/game.js?v=${await version('dist/assets/game.js')}`)
  .replaceAll('./assets/style.css', `./assets/style.css?v=${await version('dist/assets/style.css')}`);
await writeFile('dist/index.html',html);
await writeFile('dist/manus-routes.json',JSON.stringify({routes:[{path:'/',title:'Laberinto [c] · Individual y salas privadas'}]},null,2)+'\n');
await writeFile('dist/.assetsignore','manus-routes.json\n');
await mkdir('.worker',{recursive:true});
await build({
  entryPoints:['server/worker.ts'],bundle:true,format:'esm',target:['es2022'],platform:'browser',
  external:['cloudflare:workers'],outfile:'.worker/worker.js',sourcemap:false,minify:true,legalComments:'none',
});
console.log('Cliente en dist/ y Worker privado en .worker/; sin escribir en sitio/.');
