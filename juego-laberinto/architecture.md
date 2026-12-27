# Arquitectura de Laberinto [c]

Cliente TypeScript, Canvas 2D, HTML/CSS propios y Web Audio local. El individual continúa sin llamadas remotas; el multijugador usa únicamente HTTP/WSS del propio juego. Identidad, mapas y efectos originales, sin CDN, framework, cuentas, chat o telemetría. Código autónomo dentro de computo.org; sitio/, contenidos y herramientas del portal permanecen intactos.

## Módulos y autoridad

shared/types.ts, shared/maps.ts y shared/engine.ts contienen estado, mapas y simulación pura a paso fijo. El motor decide objetos, contactos y resultado, y admite controles humanos de fantasmas. shared/protocol.ts fija versión y contratos de mensajes. server/room-model.ts resuelve plazas, roles, plazos y administración; mantiene exportación/restauración privadas separadas de snapshots públicos.

server/worker.ts enruta sólo /api/* y /ws al código dinámico, valida origen y solicitudes y dirige una sala a LaberintoRoom. LaberintoQuota controla admisión global persistente (tres reservas diarias UTC, una simultánea en piloto). Ambas clases tienen storage SQLite y pertenecen sólo a este Worker. La invitación identifica acceso, nunca recupera una plaza; cada jugador recibe una credencial distinta. El WebSocket toma credenciales en su primer mensaje, no en URL. Entradas y acciones tienen secuencia creciente; conexiones sustituidas pierden autoridad antes de aceptar entradas nuevas.

La sala simula a 30 Hz y transmite snapshots a 10 Hz, más eventos importantes. El servidor arbitra puntos, vidas y victorias; el cliente predice únicamente representación/movimiento propio y corrige ante snapshots. Predicción y proyección respetan geometría, túneles, fases y teleports, con límites de 150 ms y salto ante correcciones mayores que una casilla. Eventos audiovisuales se deduplican por época, partida e ID.

Plazas y metadatos privados se guardan en cambios importantes; checkpoints del juego cada quince segundos activos. Se detiene el temporizador en vestíbulo, pausas, resultados o sala vacía, usando acceptWebSocket y attachments para hibernación. Alarmas vigilan plazos, pausa acordada, recuperación y limpieza. Tras reinicio se restaura un checkpoint con nueva época y aviso explícito; no se promete conservar cada último fotograma. Veinte minutos activos, treinta desde comienzo, sesenta desde creación, 27.000 mensajes acumulados, tamaños/tasas y colas acotados. El controlador no devuelve reservas consumidas; libera leases simultáneos al finalizar o expirar.

src/main.ts coordina individual y online sin compartir autoridad; src/online.ts mantiene conexión, sessionStorage, cancelación y recuperación; predicción y sonidos se separan en módulos pequeños. index.html contiene menú, vestíbulo, ayuda y resultados; render.ts pinta sprites, selección propia y efectos; style.css resuelve el arcade editorial. Audio permanece opcional y se activa sólo mediante gesto.

## Diseño conservado y mejorado

Movimiento: arcade editorial con señales de consola de sobremesa. Principios: lectura inmediata del tablero, identidad por silueta además de color, invitación privada clara y efectos breves subordinados al juego. Crema cálida, tinta azul noche, cobre propio de Miga y acentos turquesa/lila/coral/verde. Tablero como foco, barra de estado compacta y panel lateral; tarjetas de personaje sólo en vestíbulo. Motivos: contorno oscuro, cortes de circuito, indicadores luminosos suaves. Tipografía local Trebuchet/Arial y cifras monoespaciadas.

Interacción: elegir personaje, marcar preparado y compartir invitación sin cuentas; estado y recuperación visibles. Animación: partículas breves, halo de poder y transiciones suaves, sin estrobos; movimiento reducido elimina efectos decorativos. Sonido: motivos propios y distintos para puntos/poder/captura/fruta/vida/nivel/resultado, volumen y mute. Marca [c], nombres propios y crédito Roberto + Manus. Voz: directa, juguetona y útil; «Tu personaje, tu próxima jugada» y «Copia la invitación. El resto se une aquí».

## Build y Preview

Herramientas fijadas con pnpm y lockfile; .build/, dist/, .worker/ y node_modules/ son reproducibles e ignorados. tools/build.mjs compila cliente a dist/ y servidor a .worker/ sin incluir código privado en assets. Un Wrangler de desarrollo con namespaces locales permite probar Cloudflare/workerd sin usar los datos públicos. Preview conserva la ruta /prototipos/laberinto/ y las demás rutas del portal; la red de pruebas se integra mediante proxy local dedicado sin cambiar build=true/sitio, dominios, features o auto_publish=false.

## Publicación propia, no del portal

El primer individual se publicó el 27 de diciembre en https://laberinto-c.roberto-9c5.workers.dev/ como assets-only; los recibos iniciales quedan como historial. La nueva petición permite actualizar únicamente este Worker con módulos y dos clases SQLite propias, preservando su URL. Assets se sirven directamente; /api/* y /ws ejecutan código. No usar namespaces, fuentes, DNS o configuración de muPong/laboratorios; no crear dominios personalizados ni suscripciones.

La consulta de Billing Read anterior fue denegada; no se certifica el plan vigente por ese recibo. Se consultarán configuración Worker y métricas con permisos disponibles y se aplicará piloto acotado. No se activa Paid ni servicios externos. Los límites propios no garantizan disponibilidad de todas las cuotas compartidas. Publicar sólo tras pruebas de servidor, individual y dos/cinco clientes, y después verificar HTTPS/WSS; documentar cualquier comprobación que siga pendiente sin llamarla partida manual entre computadoras.
