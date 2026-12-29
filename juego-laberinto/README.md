# Laberinto [c]

Juego original en español de Roberto + Manus: modo individual tradicional y salas privadas con WebSockets. Aplicación independiente en https://laberinto-c.roberto-9c5.workers.dev/. Se conserva en un directorio autónomo del respaldo computo.org; no se incorpora a sitio/ ni modifica el catálogo publicado.

## Jugar

Abrir en una computadora con teclado. «Jugar individual» conserva tres mapas, dificultad, cuatro fantasmas IA, puntos, poderes, frutas, tres vidas, vida extra, pausa, ayuda y reinicio. Flechas o WASD, P/Escape para pausa y M para activar o silenciar los efectos. El individual no llama a API ni abre WebSockets; sus partidas no se guardan.

Para multijugador, elegir «Crear sala», escribir apodo y compartir «Copiar invitación». Quienes reciben el enlace escriben su apodo y se unen explícitamente. Cada persona elige una plaza exclusiva: Miga, Bruma, Eco, Nimbo o Lumbre. Hace falta Miga, al menos un fantasma humano y todas las personas preparadas; el anfitrión puede ser fantasma. Los otros fantasmas son IA. El servidor decide puntos, vidas, posiciones y resultado. La partida online dura tres niveles, sin vida extra; la revancha conserva personajes y presupuesto.

En el vestíbulo se puede cambiar de ventana o pestaña sin perder preparación, personaje ni anfitrión. La lista distingue personas conectadas, plazas y preparación, y explica qué falta para iniciar. «Salir sólo yo» abandona únicamente tu plaza; el anfitrión dispone de «Cerrar para todos», con confirmación, también durante partida. Antes de iniciar puede quitar plazas realmente ausentes, nunca expulsar personas conectadas ni modificar personajes de una partida comenzada. La política de ausencia durante partida se conserva: cambiar de ventana durante el juego sí deja tu personaje ausente.

Hay recuperación de la misma plaza durante la ventana original de 60 segundos, con una credencial por pestaña en sessionStorage. La invitación no contiene esa credencial. El cliente no se reincorpora después de una salida explícita. Miga ausente pausa; fantasmas ausentes pasan a IA tras tres segundos. Las pausas acordadas requieren unanimidad de conectados y son como máximo dos de treinta segundos. Con cinco conexiones vivas se rechaza una sexta, incluso si pretende recuperar una plaza: primero debe cerrarse la anterior. Una conexión semia­bierta puede demorar la recuperación; no se promete recuperación instantánea a capacidad completa. Las plazas vencidas pierden autoridad y sus sockets se cierran.

## Diseño y sonido

Arcade editorial crema/pastel y tablero oscuro conservados. Miga es circular amarillo con boca triangular animada y orientada al movimiento; los cuatro fantasmas tienen cabeza redondeada, faldón dentado y ojos blancos grandes con pupilas azules direccionales. Bruma/Eco/Nimbo/Lumbre conservan sus colores turquesa/lila/coral/verde y todos mantienen nombres/roles. Los símbolos de menú, vestíbulo y panel lateral siguen las mismas formas. Vulnerables: cuerpo azul y boca preocupada; retorno: sólo ojos. Boca y faldón dependen del tiempo de simulación existente, sin desplazar cuerpos ni alterar la partida; pausa los detiene y movimiento reducido los mantiene estables. Halo propio, anillos de poderes/protección, muros, frutas y partículas se conservan.

Menú y vestíbulo adaptables; jugar requiere teclado de computadora. Efectos originales sintetizados localmente para recogida, poder, captura, fruta, vida, nivel y resultado; apagados inicialmente, volumen ajustable y silencio inmediato. Los sonidos y el ritmo no cambian por esta actualización visual. No se descargan sonidos, fuentes ni recursos comerciales. El audio no sustituye los estados visibles.

## Piloto conservador

Una sala simultánea, hasta tres reservas nuevas por día UTC y cinco participantes. Las reservas consumidas no se reembolsan. Límites acumulados: 27.000 mensajes/eventos por sala, veinte minutos activos, treinta desde el inicio y sesenta desde creación; vestíbulo máximo quince minutos. Tamaños, tasa, ráfaga y cola acotados. Un límite técnico cierra sin vencedor y deja accesible el individual.

La sala cierra tras dos minutos sin participantes conectados o cinco minutos sin actividad humana en el vestíbulo, según el primer límite aplicable. La cuenta atrás muestra motivo y último minuto. «Seguir esperando» renueva la inactividad por gesto explícito, no el máximo de quince minutos; ping/pong, foco, snapshots y restauración no la renuevan. Cerrar o caducar libera el cupo simultáneo, sin devolver reservas diarias. Una entrada no confirmada consulta una sola vez si la invitación continúa abierta, sin crear otra plaza ni repetir automáticamente el acceso.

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

El build estricto de cliente y Worker y las 212 pruebas pasan. Se conservan las regresiones de motor, red real workerd/Miniflare, Renderer, predicción, sonido y símbolos; se añaden administración, preparación, presencia del vestíbulo, diagnóstico de entrada, restauración y plazos. Los tiempos exactos se verifican con reloj puro y las alarmas con un namespace local aislado. Una primera ejecución dio 211/212 porque la nueva prueba de alarma esperaba sólo 700 ms de despacho bajo carga; el arnés ahora espera hasta cinco segundos, sin cambiar la caducidad del producto. La regresión aislada corregida y la suite completa posterior pasan. Evidencia en cloudflare/salas/tests.json; los resultados anteriores se conservan como historia en sus carpetas.

tests/browser-rooms.py verifica 18 condiciones locales con dos procesos Chromium visibles y foco X11 real: salas de dos y cinco participantes, personas sin personaje, retirada de ausentes, preparación y anfitrión estables ante blur, acciones visibles a 1280×720, seguir esperando, inicio, confirmación/cancelación de cierre y mensajes de invitación inexistente. Playwright vuelve a activar la emulación de foco al navegar; el arnés la desactiva después de cada navegación. Este Chromium automatizado mantiene document.hidden=false al cambiar de página: esa rama está cubierta por pruebas puras, no por una ocultación nativa demostrada en este navegador. No se simulan propiedades DOM para afirmar lo contrario. Capturas de ambos vestíbulos, partida y entrada vencida inspeccionadas.

La regresión individual tests/browser-visual.py aprobó nueve condiciones locales y nueve públicas, sin crear salas ni abrir API/WebSockets durante el individual. El cliente público rechazó una invitación sintética inexistente con un único diagnóstico y ningún alta de sala. No se hizo una nueva partida multijugador pública, una partida manual en dos computadoras físicas, una validación específica Firefox/Brave ni una evaluación auditiva.

## Corrección de salas vigente · 29 de diciembre de 2026

Publicada exclusivamente en laberinto-c a las 14:52 +11: deployment 70d3403e-6fd5-4f30-a8b2-0918ea5718ea, versión cc95b202-cec1-4389-a874-78ae086bdd15 al 100%. Recibo sin credenciales, hashes, pruebas y capturas en cloudflare/salas/. Tres assets y Worker actualizado (SHA-256 796ccb207d773c93a8ad538a456176a333d6c019dd48fb3046136818c0361434). Se mantienen bindings, namespaces SQLite, migration_tag laberinto-online-v1 y protocolo compatible; ninguna migración enviada ni reserva pública creada para esta corrección.

Motor, mapas, tipos de juego, Renderer, predicción y sonido son byte idénticos al commit b576f5fffdebd87163b694c5a21cd67478213091: no cambia el ritmo ni el diseño clásico. Se corrigió la presencia sólo antes de iniciar, la administración y caducidad de salas y el diagnóstico de entradas no confirmadas. HTTPS, MIME y bytes de HTML/JS/CSS coinciden con el build; salud, límites del piloto y diagnóstico público comprobados. computo.org, su salida sitio/, catálogo, buscador, capítulos, muPong y laboratorios permanecen intactos; no se publicó el portal ni se cambiaron DNS, dominios o suscripciones.

```bash
# Desde juego-laberinto/, verificación pública sin reservar sala:
node tools/check-rooms.mjs
# Desde la raíz, con Preview y Worker local aislado activos:
ROOMS_REPORT_DIR=/tmp/laberinto-rooms-browser xvfb-run -a python3 juego-laberinto/tests/browser-rooms.py
```

La aceptación local crea dos salas: usar un almacenamiento --persist-to nuevo y sólo local si se necesita repetirla sin la cuota de ensayos anteriores. tools/prepare-rooms.mjs prepara un input MCP privado y comprueba la versión anterior, configuración, Workers ajenos y componentes preservados antes de permitir publicar. Su guarda debe rechazar repetir la carga ya aplicada; no reejecutar preparadores históricos. Recargar el juego en todos los navegadores antes de probar la corrección para obtener el cliente nuevo.

## Actualización visual clásica · 28 de diciembre de 2026

Publicada exclusivamente en laberinto-c a las 11:03 +11: deployment 47af4bdd-3c47-4e23-a874-1c547fc26c89, versión 9e4b05bd-aeb1-4c97-8c4d-10cddedc54d7 al 100%. Recibos, SHA-256, pruebas, preservación y capturas en cloudflare/clasico/. Se conservan los recibos anteriores. Tres assets nuevos; worker.js sigue byte idéntico al publicado con multijugador (SHA-256 e779a300a987b1a3bdb0ea52c6fe4c0ec63c78eac00eb78621363a8e7c40bb66), mismos bindings/namespaces SQLite y migration_tag laberinto-online-v1, sin enviar migraciones.

No cambiaron motor, mapas, reglas, velocidades, ritmo, IA, sonidos, protocolo, servidor o predicción. El portal, catálogo, Pagefind, otros juegos, laboratorios y sus Workers siguen intactos; no se publicó computo.org. HTTPS, MIME, hashes de HTML/JS/CSS, salud y admisión verificadas. Cero reservas públicas consumidas para esta actualización; tras verificar quedaban las tres del día UTC y ninguna sala simultánea. Los límites del piloto siguen iguales.

```bash
# Desde juego-laberinto/, comprobación de lectura sin crear salas:
node tools/check-classic.mjs
# Con Preview local activo, prueba visual y un vestíbulo únicamente local:
VISUAL_LOCAL_LOBBY=1 python3 tests/browser-visual.py
# Prueba pública sólo individual, sin gastar reservas:
VISUAL_BASE=https://laberinto-c.roberto-9c5.workers.dev/ python3 tests/browser-visual.py
```

tools/prepare-classic.mjs prepara un input MCP privado en /tmp/, comprueba backend idéntico, versión anterior, bindings, migración y Workers ajenos, y no publica por sí mismo. Su ejecución MCP publica y conserva SQLite sin crear clases. Después de esta actualización la guarda de versión anterior debe rechazar otra carga: revisar y actualizar el objetivo conscientemente antes de un encargo futuro. Nunca repetir el preparador histórico de creación de multijugador.

## Publicación de multijugador · 27 de diciembre de 2026

Actualización exclusiva de laberinto-c, 23:20 +11: deployment eac19e6f-fbbe-4f48-9788-a1f321cbeae2, 100% a versión 9f34fa10-5ca7-48bf-901e-9851759586c5, migración laberinto-online-v1. Se suben tres assets y worker.js, con bindings propios ASSETS, ROOMS y QUOTA; las clases LaberintoRoom/LaberintoQuota son SQLite. No se modifican muPong, computo-laboratorio, DNS, dominios ni el portal.

cloudflare/multiplayer/receipt.json guarda el recibo sin JWT/credenciales; asset-manifest.json guarda hashes de esta versión y verification.json la comprobación pública de HTTPS. `node tools/check-multiplayer.mjs` verifica sólo lecturas y no crea salas. `tests/browser-flow.py` permite una prueba pública explícita con PUBLIC_BASE y FIVE_PLAYERS=1: consume una reserva y debe ejecutarse conscientemente, no como monitor. La evidencia pública se guarda separada de la local cuando la prueba termina. tools/prepare-multiplayer.mjs sólo prepara un input MCP temporal y rechaza una migración ya aplicada: no repetirlo después de esta publicación sin revisar el estado real y preparar una actualización sin recrear clases.

## Historia del primer despliegue individual

El 27 de diciembre a las 14:19 +11 se publicó assets-only: deployment d84f88a3-cde6-4f62-94f1-3ca6355d86d7, versión e36cbfe4-c9a8-4081-9095-d50862242210. Pasaron 87 pruebas y hashes públicos; en esa entrega no hubo inspección visual, partida manual ni multijugador. Los recibos originales en cloudflare/ se conservan como historia y sus hashes no describen la versión actual. tools/check-cloudflare.mjs es el verificador histórico, no debe usarse contra el multijugador nuevo.

## Autoría

Hecho por Roberto + Manus. Nombres, mapas, código de dibujo y efectos propios; formas clásicas inspiradas en la referencia indicada por Roberto. No se incorporan sprites, ROM, código, imágenes, melodías o mapas de Pac-Man ni del juego de referencia. Observaciones y fuentes visuales en diseno-clasico/referencia.md.
