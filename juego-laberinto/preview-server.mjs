import { createServer, request as httpRequest } from 'node:http';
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

export function createPreviewServer(options = {}) {
  const configured = options.backendUrl ?? process.env.LABERINTO_BACKEND_URL;
  const backend = configured ? new URL(configured) : null;
  if (backend && (backend.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(backend.hostname) || backend.username || backend.password)) {
    throw new Error('El backend de pruebas debe ser HTTP local, sin credenciales.');
  }
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url || '/', 'http://preview.invalid');
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { response.writeHead(400); response.end('Ruta no válida'); return; }
      if (pathname.includes('\0') || pathname.includes('\\')) {
        response.writeHead(400); response.end('Ruta no válida'); return;
      }
      const localNetwork = pathname.startsWith(prefix + 'api/') || pathname === prefix + 'ws';
      if (localNetwork) {
        if (!backend) { response.writeHead(503, {'Content-Type': mime['.json']}); response.end(JSON.stringify({error:'Backend de salas no disponible; puedes jugar individual.'})); return; }
        const target = new URL('/' + pathname.slice(prefix.length) + url.search, backend);
        const proxy = httpRequest(target, { method: request.method, headers: {...request.headers, host:backend.host} }, upstream => {
          response.writeHead(upstream.statusCode || 502, upstream.headers);
          upstream.pipe(response);
        });
        proxy.setTimeout(15_000, () => proxy.destroy(new Error('Backend no responde')));
        proxy.on('error', () => { if (!response.headersSent) response.writeHead(503, {'Content-Type':mime['.json']}); response.end(JSON.stringify({error:'Las salas de prueba no están disponibles.'})); });
        request.pipe(proxy);
        return;
      }
      if (!['GET', 'HEAD'].includes(request.method || '')) {
        response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return;
      }
      if (pathname === '/prototipos/laberinto') {
        response.writeHead(302, { Location: prefix }); response.end(); return;
      }
      if (pathname === '/manus-routes.json') {
        const original = JSON.parse(await readFile(resolve(portalRoot, 'manus-routes.json'), 'utf8'));
        const routes = [...original.routes.filter(route => route.path !== prefix), {path:prefix,title:'Laberinto [c] · Individual y salas privadas'}];
        response.writeHead(200, {'Content-Type':mime['.json'],'Cache-Control':'no-store'});
        response.end(request.method === 'HEAD' ? undefined : JSON.stringify({routes})); return;
      }
      const game = pathname.startsWith(prefix);
      const root = game ? gameRoot : portalRoot;
      const local = game ? pathname.slice(prefix.length) : pathname.replace(/^\/+/, '');
      if (local.split('/').some(part => part.startsWith('.'))) { response.writeHead(404); response.end('No encontrado'); return; }
      let file = resolve(root, local || 'index.html');
      if (file !== root && !file.startsWith(root + sep)) { response.writeHead(404); response.end('No encontrado'); return; }
      if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
      const actual = await realpath(file);
      if (!actual.startsWith(root + sep)) { response.writeHead(404); response.end('No encontrado'); return; }
      const body = await readFile(actual);
      response.writeHead(200, {'Content-Type':mime[extname(file)] || 'application/octet-stream','Content-Length':body.length,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      const missing = error?.code === 'ENOENT' || error?.code === 'ENOTDIR';
      response.writeHead(missing ? 404 : 500, {'Content-Type':'text/plain; charset=utf-8'});
      response.end(missing ? 'No encontrado' : 'No se pudo cargar el prototipo.');
    }
  });
  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url || '/', 'http://preview.invalid');
    if (!backend || url.pathname !== prefix + 'ws') { socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n'); return; }
    const target = new URL('/ws' + url.search, backend);
    const proxy = httpRequest(target, {method:'GET',headers:{...request.headers,host:backend.host}});
    proxy.on('upgrade', (response, upstream, upstreamHead) => {
      const headers = Object.entries(response.headers).map(([key,value]) => `${key}: ${value}`).join('\r\n');
      socket.write(`HTTP/1.1 101 Switching Protocols\r\n${headers}\r\n\r\n`);
      if (upstreamHead.length) socket.write(upstreamHead);
      if (head.length) upstream.write(head);
      socket.pipe(upstream).pipe(socket);
      socket.on('error', () => upstream.destroy()); upstream.on('error', () => socket.destroy());
      socket.on('close', () => upstream.destroy()); upstream.on('close', () => socket.destroy());
    });
    proxy.on('response', response => { socket.end(`HTTP/1.1 ${response.statusCode || 502} Upgrade Rejected\r\nConnection: close\r\n\r\n`); response.resume(); });
    proxy.on('error', () => socket.destroy());
    socket.on('error', () => proxy.destroy());
    proxy.end();
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createPreviewServer().listen(port, '0.0.0.0', () => console.log(`Preview: portal intacto + ${prefix} en puerto ${port}; backend de pruebas ${process.env.LABERINTO_BACKEND_URL ? 'local' : 'no configurado'}.`));
}
