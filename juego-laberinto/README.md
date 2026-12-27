# Laberinto [c] · primera implementación

Prototipo individual en español con personajes y mapas originales. Se conserva en un directorio autónomo dentro del respaldo computo.org; no se incorpora a sitio/ ni al catálogo publicado.

## Ejecutar y comprobar

```bash
cd juego-laberinto
pnpm install --frozen-lockfile
pnpm build
pnpm test
cd ..
node juego-laberinto/preview-server.mjs
```

El servidor de Preview sirve el juego en /prototipos/laberinto/ y conserva las rutas originales del portal. No es un servidor multijugador ni un despliegue Cloudflare. La salida dist/ se regenera; .build/ y node_modules/ no se versionan.

El modo individual corre en el navegador. Las flechas o WASD mueven a Miga; P/Escape pausa y M activa el sonido local. La ayuda explica poderes, vidas, frutas y túneles. Cambiar de pestaña detiene la partida y requiere continuar expresamente.

## Separación de servicios

shared/ contiene mapas, estado y simulación reutilizable. server/room-model.ts es el modelo puro de salas y plazas con sus pruebas; aún no abre WebSockets ni permite invitar desde la interfaz. La UI lo indica y no muestra compañeros o salas ficticias.

La siguiente etapa implementará transporte con Worker + Durable Objects SQLite y medirá el uso real compartido de Cloudflare Free antes de habilitar salas. El individual ya está publicado como assets estáticos en un Worker nuevo; no se han creado DO, KV o D1, conectado dominios personalizados ni contratado Paid. Las pruebas de Node/HTTP no sustituyen una partida manual o una partida real entre computadoras en el futuro multijugador.

## Individual publicado en Cloudflare · 27 de diciembre de 2026

Abrir https://laberinto-c.roberto-9c5.workers.dev/ en una computadora con teclado y elegir «Jugar individual». No hace falta instalar nada en la Mac ni mantener abierto Manus Preview. El modo individual funciona en el navegador con tres mapas, cuatro fantasmas IA, dificultad, poderes, fruta, vidas, pausa, tutorial y sonido opcional. Las salas privadas siguen pendientes y están señaladas en la interfaz.

Se publicó únicamente index.html, assets/game.js y assets/style.css. No hay módulo Worker de servidor, sockets, cuentas, telemetría ni dependencia del servidor Node de Preview. El portal y catálogo permanecen intactos. MuPong y computo-laboratorio conservan sus etags y fechas de modificación; no se cambian DNS, dominios o suscripciones. La documentación oficial indica que las solicitudes a assets estáticos son gratuitas e ilimitadas; la consulta del plan de facturación devolvió 403 por falta de Billing Read, por lo que no se certifica el plan vigente. No se activó Paid ni Workers Caching.

El despliegue d84f88a3-cde6-4f62-94f1-3ca6355d86d7 dirige el 100% a la versión e36cbfe4-c9a8-4081-9095-d50862242210. Pasaron nuevamente las 87 pruebas y el build estricto. El 27 de diciembre a las 14:21 +11 se verificaron HTTPS 200, tipos MIME correctos y SHA-256 idénticos de los tres assets; las rutas privadas/no publicadas responden 404. No se hizo inspección visual ni partida manual con navegador.

cloudflare/deployment.json conserva la configuración; asset-manifest.json contiene tamaños y hashes; receipt.json registra el recibo sin JWT ni credenciales, y verification.json contiene la comprobación pública. Para repetir sólo la verificación, ejecutar `node juego-laberinto/tools/check-cloudflare.mjs` desde la raíz del repositorio. tools/prepare-cloudflare.mjs prepara un payload MCP fuera de Git, pero no publica por sí mismo: su llamada rechaza un Worker ya existente para impedir una sobrescritura accidental. No repetir la creación ahora que este despliegue ya está confirmado.

## Autoría

Hecho por Roberto + Manus. Sprites dibujados mediante código propio y mapas originales. Inspirado en las reglas generales de los clásicos de persecución en laberinto; sin sprites, ROM, melodías, nombres de personajes o mapas de Pac-Man.
