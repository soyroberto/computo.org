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

La siguiente etapa implementará Worker + Durable Objects SQLite y medirá el uso real compartido de Cloudflare Free antes de habilitar salas. No se han creado recursos Cloudflare, conectado dominios ni contratado Paid. Las pruebas de Node/HTTP no sustituyen una partida real entre computadoras en el futuro despliegue.

## Autoría

Hecho por Roberto + Manus. Sprites dibujados mediante código propio y mapas originales. Inspirado en las reglas generales de los clásicos de persecución en laberinto; sin sprites, ROM, melodías, nombres de personajes o mapas de Pac-Man.
