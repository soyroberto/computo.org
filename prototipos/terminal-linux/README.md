# Terminal Linux de computo.org · 0.3.0

Esta página incorpora un Linux mínimo real al laboratorio en https://lab.computo.org/linux/ . La apariencia se inspira en una terminal VT100 verde de 80 columnas y 24 filas; no emula la electrónica DEC ni pretende conformidad exhaustiva con todas sus secuencias. La raíz https://lab.computo.org/ muestra un acceso visible a la terminal, sin alterar los motores espaciales.

## Uso y comandos

Pulsa **Arrancar Linux**, espera el prompt y haz clic en la pantalla para escribir. El tutorial conserva siete ejercicios. **Ejecutar en Linux** envía las órdenes de cada lección a la shell real; también puedes escribirlas. **Ya lo probé** es una marca manual, no una evaluación. Las teclas auxiliares envían Esc, Tab, Ctrl+C y Ctrl+L. **Reiniciar Linux** descarta la máquina y arranca otra desde la imagen original.

El catálogo bajo la pantalla enumera las herramientas de esta imagen, ofrece búsqueda y permite consultar cómo pedir ayuda. BusyBox utiliza versiones compactas de comandos: las opciones no siempre coinciden con GNU o Ubuntu. Para listar sus applets escribe `busybox --list`; para consultar una utilidad escribe, por ejemplo, `busybox awk --help`. La shell incorpora además órdenes como `cd`, `export`, `alias` y `help`. `banner COMPUTO` dibuja letras grandes con caracteres. También puedes probar `vi /tmp/notas.txt`, `find`, `sort`, `uniq`, `tar`, `gzip` y `sha256sum`. No hay escritorio, compilador completo ni gestor de paquetes.

El navegador necesita WebAssembly, módulos ES y Web Workers. En teléfonos se mantienen 80×24 con desplazamiento horizontal; se recomienda un teclado físico. La CPU emulada dispone de 64 MiB; el navegador utiliza memoria adicional para WASM, pantalla y compilación JIT. El arranque es explícito, nunca automático al abrir la página.

## Imágenes y gráficos sencillos

El panel adjunto muestra imágenes raster y gráficas de líneas sin alterar las filas de la consola. `verimagen /tmp/imagen.png` envía un archivo real de Linux; `grafica /tmp/datos.csv` envía pares numéricos `x,y`, con cabecera opcional. Se aceptan PNG, JPEG, GIF y WebP de hasta 128 KiB, 2048 píxeles por lado y 4 millones de píxeles; la gráfica admite hasta 500 puntos. Los botones crean ejemplos reales en `/tmp` y funcionan con la red apagada. No se ejecuta HTML ni SVG, ni se abre una URL desde el visor.

Las dos utilidades originales se instalan en RAM durante el arranque. El catálogo ofrece 212 nombres: los 210 anteriores más estas utilidades independientes, no applets adicionales de BusyBox. Los archivos viajan por el puerto serie mediante la extensión privada OSC 1777; xterm la interpreta y el navegador dibuja en canvas. No es hardware VT100, SIXEL, X11 ni un escritorio Linux. Borrar el visor no borra el archivo del invitado; reiniciar descarta ambos. La exportación PNG es una descarga manual, no guardado automático de la sesión. Consulta [la guía de gráficos](./GRAFICOS.md).

## Acceso web educativo opcional

La casilla **Activar acceso web educativo** está desactivada al entrar y no se guarda entre visitas. Sin activarla, v86 no crea NIC ni adaptador de red. Con ella activada, Linux utiliza una tarjeta NE2000 emulada, dirección y ruta internas y el backend fetch de v86. El acceso sirve para descargar documentación real con `wget`, no para proporcionar Internet general. **Cambiar modo y reiniciar** descarta la sesión y vuelve a mostrar la elección.

Los destinos permitidos son los nombres exactos https://www.gnu.org/ , https://docs.python.org/ , https://www.kernel.org/ y https://busybox.net/ . Escribe `http://` en la orden del invitado: `wget -qO- http://www.gnu.org/ | head -20`. La solicitud HTTP se interpreta dentro del emulador; el navegador llama a la pasarela del propio laboratorio por HTTPS y ésta fuerza HTTPS hacia el sitio educativo. No es TLS ejecutado por Linux, y no debe usarse para contraseñas o datos personales. No hay SSH, puertos entrantes, acceso a la red local ni protocolos generales; los pings o el DNS internos del backend no demuestran conectividad externa.

La ruta `/linux/api/web` permite sólo GET, exige un marcador del cliente y rechaza solicitudes de otros orígenes cuando el navegador los declara. Ese marcador no es una credencial ni un mecanismo de autenticación. El destino y cada redireccionamiento se contrastan con una lista exacta; no se reenvían cookies, autorización o encabezados del invitado. Cada descarga se limita a 1 MiB y 15 segundos. El transporte del navegador admite 60 solicitudes por máquina y dos simultáneas. La respuesta se devuelve como descarga binaria con `nosniff` y CSP restrictiva para que HTML externo no se ejecute bajo el origen del laboratorio. Los sitios de origen pueden rechazar solicitudes.

No se contratan servidores o servicios de pago, ni se modifican suscripciones. La pasarela usa el Worker Cloudflare existente y está sujeta a las cuotas del plan vigente. Si se agotan, el acceso educativo puede dejar de responder; no se amplía capacidad automáticamente. No se registran destinos ni contenido en código propio, pero Cloudflare y los sitios de origen procesan las solicitudes según sus políticas de servicio.

`educationalHosts` en `cloudflare/gateway.js` es la única lista de autorización del servidor. El endpoint GET `/linux/api/sites` publica esos nombres y sus límites sin conectar con sitios externos; la interfaz los refleja. Sólo el administrador modifica el código y publica el mismo Worker conservando ASSETS y rutas. No se aceptan hosts elegidos por visitantes. La [guía de lista blanca](./LISTA-BLANCA.md) explica la ampliación y comprobación de redirecciones, sin cambios de DNS ni nuevos servicios.

## Sesiones efímeras

No hay cuentas, backend de shell, snapshots, IndexedDB, localStorage o discos persistentes. Recargar, reiniciar o salir elimina los cambios del Linux y el progreso del tutorial, incluidos archivos descargados. La caché normal del navegador puede conservar archivos públicos del sitio, pero no el estado del invitado. Cada visitante tiene una máquina independiente. La pasarela no almacena archivos ni estado de la sesión.

## Arquitectura y fuentes

`xterm.js` interpreta bytes; no simula comandos. `v86` ejecuta x86 de 32 bits en WebAssembly dentro de un Web Worker de navegador. Linux con initramfs y BusyBox ejecutan cada orden. `serial0-output-byte` alimenta xterm mediante bytes; las teclas UTF-8 regresan por `serial_send_bytes`. El tutorial y catálogo permanecen en el hilo de interfaz.

`src/machine.js` fija geometría, memoria y los dos modos de red. `src/linux-worker.js` descarga y verifica kernel, BIOS y WASM, arranca v86 y conecta la serie. `src/educational-network.js` limita el transporte web a la pasarela del propio origen. `cloudflare/gateway.js` es el módulo de pasarela. `src/app.js` integra estado, elección de red, controles y lecciones. `src/command-catalog.js` presenta la lista real de herramientas. `vendor/assets.json` identifica los bytes de arranque mediante SHA-256.

La imagen conserva Linux 6.8.12, BusyBox 1.36.1 y musl 1.2.5, configuraciones, receta, licencias y fuentes correspondientes. El kernel incluye ahora IPv4 y el controlador de red; el modo apagado se aísla por ausencia de NIC y backend. La opción `net_device: {type: 'none'}` depende de esta versión fijada de v86: su fábrica sólo crea NIC para `ne2k` o `virtio`; las pruebas verifican que el modo apagado no crea esos dispositivos. Una actualización del emulador requiere repetir esa comprobación.

## Pruebas y publicación

Desde esta carpeta, `npm test` comprueba lógica, catálogo, transporte, terminal y pasarela. `npm run test:linux` arranca el Linux real bajo v86 y prueba utilidades, lista de applets, archivos, tuberías, UTF-8, procesos, Ctrl+C, geometría y descarte de archivos. `npm run test:worker` ejecuta el mismo Worker de navegador de producción. Node.js sólo se usa en desarrollo y pruebas; no hay servidor Node en producción.

La publicación mantiene Cloudflare Static Assets y añade un módulo pequeño con binding ASSETS. Sólo `/linux/api/*` ejecuta primero la pasarela; los archivos existentes se sirven directamente. `prepare-staging.py` extrae los 140 archivos espaciales, sustituye exclusivamente `index.html` y `src/styles.css` con los cambios de navegación autorizados y comprueba los otros 138 byte a byte. El manifiesto siempre incluye raíz y Linux. Custom Domain, workers.dev, DNS, www y correo se conservan. El portal original en `sitio/` mantiene su build independiente y no se publica en este ciclo.

Las versiones anteriores 0.1.0 carecían de red y script servidor; sus evidencias son históricas y no describen la arquitectura de 0.2.0. Consulta https://lab.computo.org/linux/NOTICE.md y https://lab.computo.org/linux/vendor/sources/ para licencias y fuentes completas. La integración propia conserva GPL-2.0-or-later; cada componente externo mantiene su licencia original.
