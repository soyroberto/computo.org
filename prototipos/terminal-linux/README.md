# Terminal Linux de computo.org · 0.1.0

Esta página añade un Linux mínimo real al laboratorio de computo.org. Está diseñada para `https://lab.computo.org/linux/`, como módulo independiente del simulador espacial. La apariencia se inspira en una terminal VT100 verde de 80 columnas y 24 filas; no emula la electrónica original DEC ni pretende conformidad exhaustiva con todas sus secuencias.

## Uso

Pulsa **Arrancar Linux**, espera la descarga verificada y el prompt, y haz clic en la pantalla para escribir. El tutorial contiene siete ejercicios. **Ejecutar en Linux** envía los comandos que muestra cada lección a la shell real; también puedes escribirlos uno a uno. **Ya lo probé** es una marca manual, no una certificación de resultado. Los botones auxiliares envían Esc, Tab, Ctrl+C y Ctrl+L al puerto serie. **Reiniciar Linux** descarta la máquina y arranca otra desde el núcleo original.

El navegador descarga los archivos de este sitio y necesita WebAssembly, ES modules y Web Workers. Linux no dispone de Internet: no se crea tarjeta de red ni relay del emulador. No hay SSH, backend de shell, cuentas ni instalación de paquetes remotos. Tampoco se guarda la máquina, el tutorial o los archivos entre visitas. Recargar, reiniciar o salir elimina los cambios. La caché normal del navegador puede conservar los archivos públicos descargados del sitio, pero no el estado del invitado.

En teléfonos la consola conserva 80×24, con tipografía reducida y desplazamiento horizontal; para practicar cómodamente se recomienda un navegador de escritorio y teclado físico. La memoria de CPU configurada es 64 MiB; el navegador utiliza además memoria para WASM, pantalla y compilación JIT. El arranque es explícito, nunca automático al abrir la página.

## Funcionamiento real

`xterm.js` interpreta bytes de terminal; no simula comandos. `v86` ejecuta una computadora x86 de 32 bits en WebAssembly, dentro de un Web Worker de navegador. El kernel Linux con initramfs y la shell BusyBox ejecutan cada orden. El canal `serial0-output-byte` alimenta xterm con `Uint8Array`; las teclas UTF-8 vuelven mediante `serial_send_bytes`. El tutorial permanece en el hilo de interfaz.

`src/machine.js` fija geometría, memoria, opciones, codificación e integridad. `src/linux-worker.js` descarga y verifica kernel, BIOS y WASM, arranca v86 y transmite la consola. `src/app.js` integra estado, controles y lecciones. `src/tutorial.js` contiene siete lecciones y sus transiciones inmutables. `vendor/assets.json` identifica los bytes de arranque por SHA-256. `NOTICE.md` y `vendor/sources/` describen las fuentes correspondientes y las licencias.

La opción `net_device: {type: 'none'}` es deliberada para esta versión fijada: la fábrica de dispositivos de v86 sólo crea NIC para `ne2k` o `virtio`. No es una opción documentada para cualquier versión futura; se comprueba en el arranque y en la prueba real que no exista `devices.ne2k`, `devices.virtio_net` ni `network_adapter`. Una actualización de v86 requiere repetir esta comprobación.

## Pruebas y alojamiento

Desde esta carpeta: `npm test` comprueba lógica e integración; `npm run test:linux` arranca el kernel real bajo v86 y prueba comandos, archivos, tuberías, UTF-8, procesos, Ctrl+C, geometría y descarte de archivos al recrear la máquina. Node.js se usa sólo para desarrollo y pruebas; no existe servidor Node en producción.

La publicación es un conjunto de **Cloudflare Static Assets**, sin script servidor, bindings, modificación de plan o `run_worker_first`. `prepare-staging.py` extrae los 140 archivos espaciales de la entrega original, los comprueba byte a byte y añade `linux/`. El asset manifest de cada actualización incluye la raíz antigua y el módulo nuevo. Se conserva el Custom Domain y workers.dev; no se modifica DNS de computo.org, www o correo. El portal original en `sitio/` conserva su build independiente.

## Fuentes y licencias

El código propio está bajo GPL-2.0-or-later. Los componentes externos conservan sus licencias, no se relicencian por estar en esta carpeta. Consulta [NOTICE.md](NOTICE.md) para las versiones fijadas, fuentes de Linux/BusyBox/musl/BIOS/v86/xterm y reconstrucción de los fragmentos del archivo fuente Linux. La imagen de referencia del servidor i.copy.sh se usó sólo para una prueba local de compatibilidad y no forma parte de la publicación.
