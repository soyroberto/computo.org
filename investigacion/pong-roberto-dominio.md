# Pong de Roberto: enlace y conexión del dominio

Preparación del 18 de diciembre de 2026, zona horaria +11.

## Solicitud y alcance

Añadir al capítulo de videojuegos el juego https://sgqstfcb.manus.space/ y usar https://pong.computo.org/. El juego conserva su alojamiento y su código: no se copia, no se incrusta y no se altera su motor. Se mantiene la dirección original como alternativa. Tener acceso a su repositorio no es necesario para conectar un dominio al alojamiento actual.

Tarea del juego identificada mediante `manus-tasks.list_tasks`: https://manus.im/app/HpGssSZ91rmohXeOIRPedx, «Build a Pong Game Website with Multiple Ball Options», propiedad de Roberto y perteneciente al mismo proyecto computo.org. No se enviaron mensajes ni se inició otra tarea.

## Juego verificado

La extracción de https://sgqstfcb.manus.space/ y la comprobación independiente de sólo lectura con Playwright coinciden: Player vs AI, AI vs AI, dificultades Easy/Medium/Hard, tipos de pelota White Ball/Cloud/Cat, sonido y controles Arrow Up/Arrow Down. Crédito visible: «Hecho por Roberto+Manus».

El subagente terminó a las 13:32 +11 (job_63pZgP1F). HTTP 200 en escritorio de 1440×900 y móvil de 390×844; título «Pong Game». Start Game retira el botón y presenta un canvas visible de 804×604 en escritorio, sin excepciones JavaScript de página. La telemetría externa de Amplitude devuelve 403 para configuración y 400 para eventos, con errores de consola, pero no impidió arrancar. No se modificó el juego. No se le atribuye la ausencia de seguimiento del portal.

## Dominio pendiente

Cloudflare, consulta del 18 de diciembre a las 02:29:56Z: zona computo.org, ID `fc934263a911f3133d30b0f476243aa8`; el filtro de nombre `pong.computo.org` no devuelve registros. No se creó ni modificó DNS.

`webdev.config GET infra/domains` del portal muestra computo.org y www.computo.org activos. No es el proyecto del juego y no demuestra una vinculación de Pong. Sólo el propietario puede añadir el nuevo hostname en Settings → Domains del proyecto Pong. Un CNAME por sí solo no asocia la aplicación.

Se envió una pregunta diferida a las 13:30 +11: abrir la tarea Pong, añadir pong.computo.org en Settings → Domains, compartir la captura con instrucciones DNS y confirmar la publicación del enlace cuando esté verificado. La respuesta sigue pendiente. No tratar silencio como consentimiento. No conectar el hostname al proyecto del portal.

Después de esa acción, tomar el destino DNS confirmado en el proyecto del juego y crear únicamente su registro. No inferir el destino CNAME a partir de la URL pública. Verificar HTTPS y arranque en https://pong.computo.org/ antes de declararlo operativo. No cambiar el dominio principal, correo o laboratorios.

## Preparación del capítulo

Apartado h3 «Juega al Pong de Roberto», después de la sección sobre Odyssey y Pong, con ambas direcciones completas, crédito, controles y distinción entre recreación contemporánea y máquina histórica. No se añaden scripts ni iframe al artículo.

La regeneración conserva 31 páginas, 21 capítulos, 342 fuentes únicas y 384 hitos. El capítulo pasa de 6.587 a 6.686 palabras; conserva 23 secciones h2, veinte fuentes y 31 hitos. No se modifican las referencias históricas, sus fechas ni los otros veinte artículos.

Pasaron seis pruebas estáticas afectadas: integración completa, enlaces/anclas, metadatos bibliográficos, índice de capítulos sin bibliografía duplicada, ausencia de dependencias remotas de ejecución y descargas Markdown portables. Las comprobaciones específicas confirmaron un enlace a cada dirección en HTML y Markdown, el crédito, veinte fuentes, 31 hitos y ausencia de scripts/iframe.

La primera regresión del buscador dio 48 comprobaciones correctas y dos rechazos del oráculo de resaltado: Pagefind marca la URL completa https://pong.computo.org/ al consultar Pong. El resultado y el capítulo eran correctos. Se adaptó sólo la comprobación para admitir una URL absoluta que contenga una palabra exacta de la consulta con límites de palabra; no se cambió el motor, el recurso de interfaz ni la distinción video/vida. La repetición pasó las 50 comprobaciones, sin fallos, en escritorio y móvil y con el motor real con y sin worker.

## Guardado y publicación

Guardar la preparación y el respaldo en GitHub no publica el sitio. `auto_publish` permanece apagado. No llamar a publicación hasta obtener la respuesta solicitada y verificar el dominio. El sitio público conserva el capítulo anterior, sin este apartado, hasta completar ese paso.
