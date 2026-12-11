# Terminal Linux de computo.org

## Encargo vigente

El laboratorio en https://lab.computo.org/linux/ ofrece Linux real, terminal verde de 80×24 y tutorial en español. La mejora añade un acceso visible desde https://lab.computo.org/ , el mayor conjunto práctico de utilidades compatibles —incluido `banner`— y acceso web educativo opcional, confirmado por el usuario sin contratar servicios de pago. Se conservan sesiones efímeras, motores espaciales, workers.dev, dominio personalizado, portal original y DNS.

## Arquitectura

HTML/CSS y módulos ES integran xterm.js 6.0.0 y v86 0.5.494. Linux 6.8.12 y BusyBox 1.36.1 con musl 1.2.5 arrancan desde un bzImage con initramfs en RAM. Un Web Worker de navegador ejecuta la CPU x86 de 32 bits con 64 MiB; el teclado alimenta el UART y sus bytes reales llegan a xterm. El tutorial y catálogo están en el hilo de interfaz. No se inventan respuestas de comandos.

No se usan localStorage, IndexedDB, service worker, snapshots ni discos persistentes. Reiniciar, recargar o salir descarta archivos y progreso. Los componentes se sirven desde el mismo origen; kernel, BIOS y WASM se verifican por SHA antes del arranque. Fuentes, versiones, licencias y receta acompañan los binarios.

## Navegación y herramientas

Sólo el HTML y CSS de la raíz espacial cambian para mostrar el enlace Linux y retirar «No publicado». El enlace conserva su activación nativa por Enter, sin que el teclado global del DSKY lo capture. AGC, vuelo docente y Neptun no cambian.

BusyBox incorpora 208 applets útiles para texto, archivos, búsqueda, compresión, hashes, procesos, shell y editor. El catálogo enumera además el propio ejecutable `busybox` y `banner`: 210 nombres. BusyBox 1.36.1 no trae banner, por lo que se añade una herramienta independiente original de shell/awk con alfabeto bitmap de 5×7 y licencia MIT. El catálogo filtrable usa los nombres generados de la imagen, agrupa las herramientas y muestra cómo pedir ayuda. Se explican diferencias frente a GNU o Ubuntu y limitaciones de hardware ausente.

## Acceso web educativo

Una casilla antes del arranque permanece desactivada por defecto y no se guarda entre visitas. Apagada, v86 no crea NIC ni adaptador de red. Activada, Linux usa una NE2000 emulada, IPv4 y ruta internas y el backend fetch de v86. El kernel contiene el controlador en ambos modos. No hay Internet general, SSH, conexiones entrantes ni acceso a la red local del visitante.

Las solicitudes HTTP de `wget` se interpretan dentro del emulador. El navegador llama a la pasarela del propio origen por HTTPS; ésta fuerza HTTPS hacia nombres exactos autorizados: `www.gnu.org`, `docs.python.org`, `www.kernel.org` y `busybox.net`. La interfaz explica que Linux no ejecuta TLS y que no deben enviarse contraseñas o datos personales.

La pasarela `/linux/api/web` permite sólo GET, no reenvía credenciales ni encabezados del visitante y revalida cada redirección. Límite por descarga: 1 MiB y 15 segundos. El navegador admite 60 solicitudes por máquina y dos transferencias completas simultáneas. Las respuestas son descargas binarias con nosniff y CSP restrictiva; HTML externo nunca se ejecuta bajo el origen del laboratorio. Los sitios pueden rechazar solicitudes.

## Diseño y estructura

Se mantiene la identidad crema y tinta, carcasa gris oscura, pantalla negra con fósforo verde, títulos serif locales y controles sans serif. La terminal conserva 80×24, sin filtros ni parpadeos pesados. En móvil se apilan los bloques y se permite desplazamiento horizontal de la consola. El catálogo y la explicación de red van debajo de la pantalla, sin alterar sus filas.

`src/app.js` integra terminal, estados, elección de red y tutorial. `src/machine.js` define las opciones; `src/linux-worker.js` verifica descargas, ejecuta CPU y puente serie. `src/educational-network.js` limita el transporte. `src/tutorial.js` contiene siete ejercicios y `src/command-catalog.js` presenta `vendor/linux/commands.json`. `cloudflare/gateway.js` implementa la pasarela. `vendor/` conserva binarios y fuentes; `tests/` cubre lógica y Linux real. El servidor de desarrollo ejecuta el mismo módulo de pasarela mediante un adaptador, no una implementación diferente.

## Publicación

El Worker Cloudflare existente conserva Static Assets y recibe un módulo pequeño y binding ASSETS. Sólo `/linux/api/*` ejecuta primero la pasarela; el resto se sirve directamente. No se cambian dominios, DNS, suscripciones ni servicios de pago. La pasarela está sujeta a las cuotas del plan vigente; no se contrata capacidad adicional si se agotan.

`prepare-staging.py` extrae los 140 archivos espaciales originales, sustituye únicamente `index.html` y `src/styles.css` con los cambios autorizados y comprueba los otros 138 byte a byte. El manifiesto incluye todos los archivos antiguos y nuevos. El build Manus conserva `sitio/` y auto_publish desactivado; el portal original no se publica en este ciclo. Las evidencias anteriores 0.1.0 se conservan como historial, no como descripción de la arquitectura nueva.

## Ampliación autorizada: gráficos y lista blanca

Se añade un visor adjunto debajo de la consola, sin sustituir xterm, cambiar sus 80×24 filas ni convertir el sistema en un escritorio. Dos utilidades de shell reales, `verimagen` y `grafica`, se instalan en RAM durante el arranque y envían bytes del archivo por el puerto serie mediante OSC 1777 con prefijo `computo`. El navegador interpreta esa extensión privada: raster PNG/JPEG/GIF/WebP de hasta 128 KiB, dimensiones acotadas, y CSV numérico `x,y` de hasta 500 puntos para una gráfica de líneas con ejes. No se acepta HTML/SVG ejecutable ni se hace fetch a URLs suministradas en el visor. Los ejemplos funcionan sin red; las descargas educativas siguen pasando por wget y la pasarela opcional existente.

El panel mantiene la identidad crema/tinta/verde, ejemplos, borrado y exportación PNG manual. Reiniciar, cambiar modo o salir descarta también los gráficos y evita que decodificaciones pendientes recuperen contenido de una sesión anterior. Las guías públicas explican que no es SIXEL, hardware VT100 ni X11.

La lista blanca sigue definida sólo en `educationalHosts` del módulo de servidor. Un endpoint GET de metadatos `/linux/api/sites`, sin acceso a destinos externos, expone los nombres para que la interfaz los refleje sin duplicar configuración. La guía pública explica cómo añadir hosts exactos, revisar redirecciones/CDN y redeplegar el mismo Worker conservando sus Static Assets. No se añaden sitios no especificados, comodines, DNS, persistencia ni pagos.
