# Requisitos de Laberinto [c]

Roberto aprobó el diseño de diseno/laberinto-multijugador/diseno.md y el 26 de diciembre de 2026 pidió comenzar la implementación. El juego y todo su texto estarán en español. La identidad, sprites y mapas serán originales, con interfaz crema/pastel, área de juego oscura y crédito Roberto + Manus.

## Primera entrega implementada

Construir un modo individual local jugable, con tres mapas originales, cuatro fantasmas IA, dificultad fácil/normal/difícil, puntos, cuatro poderes por mapa, frutas, tres vidas, una vida extra al alcanzar 10.000 puntos, avance de niveles, pausa, sonido local opcional, tutorial y reinicio. Controles de computadora: flechas o WASD, P/Escape para pausa y M para sonido. Girar al centro de casilla, anticipar giros, invertir dirección y cruzar túneles. Perder foco o visibilidad pausa individual sin acumular tiempo.

Implementar reglas puras compartibles con servidor y pruebas persistentes de mapas, colisiones, objetos, poderes, vidas y progresión. Preparar también el modelo puro de salas: cinco plazas exclusivas, anfitrión independiente del personaje, bloqueo al iniciar, roles fijos, credenciales independientes de invitación y recuperación de 60 segundos. No presentar este modelo como un multijugador ya conectado.

## Desarrollo y entrega

Mantener todo el código en juego-laberinto/, independiente de los motores y de sitio/. La limitación actual es que webdev.init_project no está expuesto en esta tarea vinculada al portal: esta primera versión es un prototipo dentro del repositorio existente, no un nuevo Game administrado. Sólo Preview sirve /prototipos/laberinto/ desde el build del juego y el resto desde sitio/. No añadir esa ruta al portal público ni cambiar su build, sus fichas, Pagefind, contenidos, laboratorios, DNS, configuración de alojamiento o auto_publish=false.

Guardar los cambios comprobados en los dos remotos vigentes, sin force. La interfaz debe explicar que salas privadas aún no están conectadas; no simular participantes, enlaces o resultados online. Las fases posteriores añadirán Worker + Durable Objects SQLite y probarán consumo compartido en Cloudflare Free. No activar Paid ni comprar infraestructura. No añadir ficha al catálogo por este encargo.

## Despliegue individual autorizado · 27 de diciembre de 2026

«Despliégalo en Cloudflare y avísame cuando esté listo» sustituye la prohibición anterior de publicar el juego en workers.dev. Desplegar sólo HTML, CSS y JavaScript del individual, sin módulo Worker ejecutable, sockets, DO, KV o D1. Crear un nombre nuevo libre y habilitar únicamente su URL workers.dev; no sobrescribir aplicaciones existentes ni modificar DNS o suscripciones. Mantener noindex y los avisos de prototipo y salas pendientes. Verificar HTTPS, tipos MIME, hashes y ausencia de dependencia del Preview; guardar configuración, manifiesto y recibo sin JWT ni credenciales. Las verificaciones HTTP y automáticas no se presentan como una partida manual o una prueba multijugador.
