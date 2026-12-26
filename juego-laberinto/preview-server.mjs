import { createServer } from 'node:http';
import { readFile, stat, realpath } from 'node:fs/promises';
import { dirname, resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const portalRoot = resolve(here, '../sitio');
const gameRoot = resolve(here, 'dist');
const prefix = '/prototipos/laberinto/';
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.wasm': 'application/wasm', '.pdf': 'application/pdf', '.md': 'text/markdown; charset=utf-8',
};

export function createPreviewServer() {
  return createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method || '')) {
        response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return;
      }
      let pathname;
      try { pathname = decodeURIComponent(new URL(request.url || '/', 'http://preview.invalid').pathname); }
      catch { response.writeHead(400); response.end('Ruta no válida'); return; }
      if (pathname.includes('\0') || pathname.includes('\\')) {
        response.writeHead(400); response.end('Ruta no válida'); return;
      }
      if (pathname === '/prototipos/laberinto') {
        response.writeHead(302, { Location: prefix }); response.end(); return;
      }
      if (pathname === '/manus-routes.json') {
        const original = JSON.parse(await readFile(resolve(portalRoot, 'manus-routes.json'), 'utf8'));
        const routes = [...original.routes.filter((route) => route.path !== prefix), { path: prefix, title: 'Laberinto [c] · Prototipo individual' }];
        const body = JSON.stringify({ routes });
        response.writeHead(200, { 'Content-Type': mime['.json'], 'Cache-Control': 'no-store' });
        response.end(request.method === 'HEAD' ? undefined : body); return;
      }
      const game = pathname.startsWith(prefix);
      const root = game ? gameRoot : portalRoot;
      let local = game ? pathname.slice(prefix.length) : pathname.replace(/^\/+/, '');
      if (local.split('/').some((part) => part.startsWith('.'))) {
        response.writeHead(404); response.end('No encontrado'); return;
      }
      let file = resolve(root, local || 'index.html');
      if (file !== root && !file.startsWith(root + sep)) {
        response.writeHead(404); response.end('No encontrado'); return;
      }
      const info = await stat(file);
      if (info.isDirectory()) file = resolve(file, 'index.html');
      const actual = await realpath(file);
      if (!actual.startsWith(root + sep)) {
        response.writeHead(404); response.end('No encontrado'); return;
      }
      const body = await readFile(actual);
      response.writeHead(200, {
        'Content-Type': mime[extname(file)] || 'application/octet-stream',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      const notFound = error?.code === 'ENOENT' || error?.code === 'ENOTDIR';
      response.writeHead(notFound ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(notFound ? 'No encontrado' : 'No se pudo cargar el prototipo.');
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createPreviewServer().listen(port, '0.0.0.0', () => {
    console.log(`Preview: portal intacto + ${prefix} en puerto ${port}. Sin publicación ni salas online.`);
  });
}
