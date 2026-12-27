# Arquitectura de Laberinto [c]

El prototipo usa TypeScript, Canvas 2D, HTML y CSS propios. La interfaz no importa recursos de los juegos vigentes ni del museo. Sin framework de UI, CDN, telemetría, cuentas, almacenamiento de partidas o APIs remotas en individual.

## Módulos

shared/types.ts define contratos de mapa, personaje, reglas y estado serializable. shared/maps.ts contiene los tres mapas originales. shared/engine.ts es una simulación pura a paso fijo, sin DOM ni reloj de pared; se reutilizará en la futura sala autoritativa. src/main.ts, src/render.ts y src/style.css implementan presentación, controles y audio Web Audio local. server/room-model.ts es el modelo puro de plazas y reconexión, todavía sin transporte Cloudflare. tests/ ejecuta pruebas reales sobre los módulos compilados, con Node test. tools/build.mjs usa esbuild para empaquetar el cliente y copia el HTML/CSS a dist/.

La compilación TypeScript estricta produce .build/, ignorado, para las pruebas; dist/ es reproducible e independiente de sitio/. Herramientas fijadas en package.json y pnpm-lock.yaml. Las políticas de lifecycle scripts se declaran en pnpm-workspace.yaml antes de instalar.

## Preview sin cambios de publicación

preview-server.mjs sirve en el puerto del portal 3000: /prototipos/laberinto/ apunta a juego-laberinto/dist/, /manus-routes.json combina el manifiesto existente con una ruta sólo de Preview y las demás rutas siguen leyendo sitio/. Bloquear rutas de archivos privados y traversal. El comando web de desarrollo puede cambiar, pero build=true/sitio, features=false, dominios y auto_publish=false permanecen. No usar servidor de prueba como despliegue permanente de Cloudflare.

## Cloudflare: individual estático · 27 de diciembre de 2026

La solicitud explícita posterior autoriza una aplicación nueva: laberinto-c, en https://laberinto-c.roberto-9c5.workers.dev/. El manifiesto carga sólo index.html, assets/game.js y assets/style.css desde el build; excluye manus-routes.json y los fuentes de servidor. Cloudflare sirve los assets directamente. El upload multipart contiene únicamente metadata con assets.jwt y configuración de rutas, sin main_module ni módulos JavaScript de servidor. La API confirma has_assets=true y has_modules=false. No se despliega preview-server.mjs ni se depende de Manus Preview.

cloudflare/deployment.json conserva nombre, namespace esperado, allowlist de archivos y routing. tools/prepare-cloudflare.mjs genera un input para el MCP fuera de Git y un manifiesto de tamaños y hashes; no llama a la API por sí mismo. La llamada comprueba nombre libre, registra manifest, sube buckets con JWT efímero, despliega assets-only y habilita sólo workers.dev del nuevo Worker, con URLs de versiones Preview apagadas. No devuelve ni guarda JWT. Un nombre existente provoca rechazo, no actualización; antes de un nuevo despliegue se debe revisar el recibo y autorizar el alcance correspondiente.

cloudflare/receipt.json guarda IDs de despliegue/versión y alcance; tools/check-cloudflare.mjs comprueba la URL HTTPS, tipos MIME, hashes idénticos al build, avisos de salas pendientes y 404 para rutas no publicadas. cloudflare/verification.json conserva el resultado. La consulta de facturación devolvió 403 por falta de Billing Read: no se certifica el plan vigente ni se cambia ninguna suscripción. La documentación oficial de Workers indica solicitudes gratuitas e ilimitadas a assets estáticos; no se activa Paid, Workers Caching ni recursos de backend. MuPong y computo-laboratorio conservan etag y fecha de modificación. El portal, DNS y los otros dominios no se modifican.

## Diseño aplicado

Arcade editorial original: crema cálida #fff8e9, tinta #192e38, cobre #df925b para Miga y turquesa/lila/coral/verde para fantasmas. Pantalla de juego azul noche, muros redondeados luminosos sin flashes, UI en Trebuchet/Arial y cifras monoespaciadas. Cabecera discreta [c], bloque central de laberinto y panel lateral de estado. Menú de inicio legible y botones grandes. Movimiento reducido elimina animación decorativa; sonido siempre opcional.

## Iteración posterior

Worker de acceso y Durable Object SQLite por sala, servidor autoritativo, predicción de movimiento propio, snapshots, cupos conservadores y limpieza por alarmas. El modelo puro actual no abre sockets. Las salas en UI aparecen explícitamente pendientes. El despliegue se hará en un Worker nuevo, sin modificar muPong, portal o laboratorios, tras comprobar cuenta y consumo.
