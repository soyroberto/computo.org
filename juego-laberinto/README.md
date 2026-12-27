# Laberinto [c]

Juego original en español de Roberto + Manus: modo individual tradicional y salas privadas con WebSockets. Aplicación independiente en https://laberinto-c.roberto-9c5.workers.dev/. Se conserva en un directorio autónomo del respaldo computo.org; no se incorpora a sitio/ ni modifica el catálogo publicado.

## Jugar

Abrir en una computadora con teclado. «Jugar individual» conserva tres mapas, dificultad, cuatro fantasmas IA, puntos, poderes, frutas, tres vidas, vida extra, pausa, ayuda y reinicio. Flechas o WASD, P/Escape para pausa y M para activar o silenciar los efectos. El individual no llama a API ni abre WebSockets; sus partidas no se guardan.

Para multijugador, elegir «Crear sala», escribir apodo y compartir «Copiar invitación». Quienes reciben el enlace escriben su apodo y se unen explícitamente. Cada persona elige una plaza exclusiva: Miga, Bruma, Eco, Nimbo o Lumbre. Hace falta Miga, al menos un fantasma humano y todas las personas preparadas; el anfitrión puede ser fantasma. Los otros fantasmas son IA. El servidor decide puntos, vidas, posiciones y resultado. La partida online dura tres niveles, sin vida extra; la revancha conserva personajes y presupuesto.

Hay recuperación de la misma plaza durante la ventana original de 60 segundos, con una credencial por pestaña en sessionStorage. La invitación no contiene esa credencial. El cliente no se reincorpora después de una salida explícita. Miga ausente pausa; fantasmas ausentes pasan a IA tras tres segundos. Las pausas acordadas requieren unanimidad de conectados y son como máximo dos de treinta segundos. Con cinco conexiones vivas se rechaza una sexta, incluso si pretende recuperar una plaza: primero debe cerrarse la anterior. Una conexión semia­bierta puede demorar la recuperación; no se promete recuperación instantánea a capacidad completa. Las plazas vencidas pierden autoridad y sus sockets se cierran.

## Diseño y sonido

Arcade editorial crema/pastel y tablero oscuro, con cinco siluetas propias, halo del personaje, poderes y partículas acotadas. Menú y vestíbulo adaptables; jugar requiere teclado de computadora. Movimiento reducido elimina efectos decorativos. Efectos originales sintetizados localmente para recogida, poder, captura, fruta, vida, nivel y resultado; apagados inicialmente, volumen ajustable y silencio inmediato. No se descargan sonidos, fuentes ni recursos comerciales. El audio no sustituye los estados visibles.

## Piloto conservador

Una sala simultánea, hasta tres reservas nuevas por día UTC y cinco participantes. Las reservas consumidas no se reembolsan. Límites acumulados: 27.000 mensajes/eventos por sala, veinte minutos activos, treinta desde el inicio y sesenta desde creación; vestíbulo máximo quince minutos. Tamaños, tasa, ráfaga y cola acotados. Un límite técnico cierra sin vencedor y deja accesible el individual.

Los límites propios no certifican disponibilidad de las cuotas compartidas de Cloudflare ni gratuidad ilimitada. Billing Read no está autorizado; usage_model=standard no demuestra el plan de facturación. No se activó Paid, Workers Caching ni ninguna suscripción. Fuentes y métricas observadas en cloudflare/multiplayer/.

## Ejecutar y comprobar

```bash
cd juego-laberinto
pnpm install --frozen-lockfile
pnpm build
pnpm test
# Terminal 1: Worker con namespaces SQLite locales, sin tocar datos públicos
pnpm dev:worker
# Terminal 2, desde la raíz computo/
LABERINTO_BACKEND_URL=http://127.0.0.1:8787 node juego-laberinto/preview-server.mjs
# Con ambos procesos activos, desde juego-laberinto/
python3 tests/browser-flow.py
```

Preview sirve /prototipos/laberinto/; sólo sus /api/* y /ws se reenvían al Worker local. /api/rooms y /ws de raíz no se capturan. El portal se sirve sin cambios desde sitio/. En Manus los dos procesos se gestionan mediante runtime/dev-commands, conservando el puerto 3000 y un endpoint local propio en 8787; build=true/sitio, features y auto_publish=false se preservan.

El build regenera dist/ y .worker/, con hashes en las URLs JS/CSS. El módulo privado nunca es un asset público; .assetsignore excluye el manifiesto de Preview. dist/, .worker/, .build/, .wrangler/, .test-state/ y node_modules/ no se versionan. server/tsconfig.json permite al editor reconocer tipos Cloudflare sin introducirlos en el cliente.

## Arquitectura y pruebas

shared/ contiene motor, mapas y protocolo común; server/room-model.ts es el modelo puro, server/worker.ts adapta Worker + LaberintoRoom/LaberintoQuota SQLite. Cliente, transporte, predicción, render y sonido están separados. Simulación a 30 Hz, snapshots a 10 Hz, predicción visual propia hasta 150 ms, eventos deduplicados por época/partida/ID. Checkpoints cada quince segundos activos y en transiciones; hibernación en fases inactivas y alarmas de limpieza. Reinicio puede retroceder hasta el checkpoint y se avisa: no se garantiza cada último fotograma.

El build estricto y 146 pruebas pasan. Incluyen servidor real en workerd/Miniflare, dos y cinco clientes, exclusividad, autoridad, rechazo de puntuación cliente, origen, versiones, tamaños, tasas, cuotas persistentes, recuperación, pausa, hibernación, reinicio y retirada de sockets vencidos. Los plazos largos se verifican con reloj puro; una regresión de vencimiento usa una ventana acelerada únicamente en un namespace local aislado. El flujo de navegador comprobó individual sin red, sonido/volumen/pausa y una sala con dos contextos locales de Chromium. Las capturas gestionadas se inspeccionaron a 1280×720 y 390×844. No se ha jugado manualmente en dos computadoras físicas ni se ha escuchado el audio para certificar su calidad perceptiva.

## Publicación de multijugador · 27 de diciembre de 2026

Actualización exclusiva de laberinto-c, 23:20 +11: deployment eac19e6f-fbbe-4f48-9788-a1f321cbeae2, 100% a versión 9f34fa10-5ca7-48bf-901e-9851759586c5, migración laberinto-online-v1. Se suben tres assets y worker.js, con bindings propios ASSETS, ROOMS y QUOTA; las clases LaberintoRoom/LaberintoQuota son SQLite. No se modifican muPong, computo-laboratorio, DNS, dominios ni el portal.

cloudflare/multiplayer/receipt.json guarda el recibo sin JWT/credenciales; asset-manifest.json guarda hashes de esta versión y verification.json la comprobación pública de HTTPS. `node tools/check-multiplayer.mjs` verifica sólo lecturas y no crea salas. `tests/browser-flow.py` permite una prueba pública explícita con PUBLIC_BASE y FIVE_PLAYERS=1: consume una reserva y debe ejecutarse conscientemente, no como monitor. La evidencia pública se guarda separada de la local cuando la prueba termina. tools/prepare-multiplayer.mjs sólo prepara un input MCP temporal y rechaza una migración ya aplicada: no repetirlo después de esta publicación sin revisar el estado real y preparar una actualización sin recrear clases.

## Historia del primer despliegue individual

El 27 de diciembre a las 14:19 +11 se publicó assets-only: deployment d84f88a3-cde6-4f62-94f1-3ca6355d86d7, versión e36cbfe4-c9a8-4081-9095-d50862242210. Pasaron 87 pruebas y hashes públicos; en esa entrega no hubo inspección visual, partida manual ni multijugador. Los recibos originales en cloudflare/ se conservan como historia y sus hashes no describen la versión actual. tools/check-cloudflare.mjs es el verificador histórico, no debe usarse contra el multijugador nuevo.

## Autoría

Hecho por Roberto + Manus. Personajes, mapas, sprites de código y efectos originales; inspirado en reglas generales de persecución arcade, sin sprites, ROM, melodías o mapas de Pac-Man.
