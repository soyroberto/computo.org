# Arquitectura de Laberinto [c]

El prototipo usa TypeScript, Canvas 2D, HTML y CSS propios. La interfaz no importa recursos de los juegos vigentes ni del museo. Sin framework de UI, CDN, telemetría, cuentas, almacenamiento de partidas o APIs remotas en individual.

## Módulos

shared/types.ts define contratos de mapa, personaje, reglas y estado serializable. shared/maps.ts contiene los tres mapas originales. shared/engine.ts es una simulación pura a paso fijo, sin DOM ni reloj de pared; se reutilizará en la futura sala autoritativa. src/main.ts, src/render.ts y src/style.css implementan presentación, controles y audio Web Audio local. server/room-model.ts es el modelo puro de plazas y reconexión, todavía sin transporte Cloudflare. tests/ ejecuta pruebas reales sobre los módulos compilados, con Node test. tools/build.mjs usa esbuild para empaquetar el cliente y copia el HTML/CSS a dist/.

La compilación TypeScript estricta produce .build/, ignorado, para las pruebas; dist/ es reproducible e independiente de sitio/. Herramientas fijadas en package.json y pnpm-lock.yaml. Las políticas de lifecycle scripts se declaran en pnpm-workspace.yaml antes de instalar.

## Preview sin cambios de publicación

preview-server.mjs sirve en el puerto del portal 3000: /prototipos/laberinto/ apunta a juego-laberinto/dist/, /manus-routes.json combina el manifiesto existente con una ruta sólo de Preview y las demás rutas siguen leyendo sitio/. Bloquear rutas de archivos privados y traversal. El comando web de desarrollo puede cambiar, pero build=true/sitio, features=false, dominios y auto_publish=false permanecen. No usar servidor de prueba como despliegue permanente de Cloudflare.

## Diseño aplicado

Arcade editorial original: crema cálida #fff8e9, tinta #192e38, cobre #df925b para Miga y turquesa/lila/coral/verde para fantasmas. Pantalla de juego azul noche, muros redondeados luminosos sin flashes, UI en Trebuchet/Arial y cifras monoespaciadas. Cabecera discreta [c], bloque central de laberinto y panel lateral de estado. Menú de inicio legible y botones grandes. Movimiento reducido elimina animación decorativa; sonido siempre opcional.

## Iteración posterior

Worker de acceso y Durable Object SQLite por sala, servidor autoritativo, predicción de movimiento propio, snapshots, cupos conservadores y limpieza por alarmas. El modelo puro actual no abre sockets. Las salas en UI aparecen explícitamente pendientes. El despliegue se hará en un Worker nuevo, sin modificar muPong, portal o laboratorios, tras comprobar cuenta y consumo.
