# Licencias y procedencia · Terminal Linux 0.3.0

Cada componente conserva su licencia. La integración no convierte el kernel, BusyBox, BIOS, v86 o xterm en software de otra licencia. Las fuentes correspondientes se ofrecen desde el mismo sitio en `vendor/sources/index.html`; sólo se descargan si el visitante las solicita, no durante el arranque.

## Integración propia

HTML, CSS, módulos propios de JavaScript, pasarela educativa de Cloudflare, pruebas y scripts de ensamblado son GPL-2.0-or-later. El texto completo está en `LICENSE`. El init y los scripts de construcción de la imagen mínima son código original de este laboratorio y se distribuyen bajo esa misma licencia; los archivos fuente incluidos corresponden a la imagen construida para esta entrega.

El visor y las utilidades originales `verimagen` y `grafica` se distribuyen bajo GPL-2.0-or-later. Sus fuentes completas están en `src/graphics.js`; se instalan en la RAM del invitado durante el arranque, sin modificar el binario del kernel ni BusyBox. `src/graphics-examples.js` conserva los ejemplos propios. No se incorpora una biblioteca externa de gráficos ni material de terceros al visor.

## Linux mínimo propio

Kernel **Linux 6.8.12**, x86 de 32 bits, configuración i486 y un initramfs integrado. El archivo fuente oficial original está en https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.8.12.tar.xz . Linux se distribuye bajo GPL-2.0-only; los avisos de llamadas del sistema están incluidos en su árbol y en `vendor/linux/licenses/`. El archivo fuente completo se ofrece como siete partes consecutivas, `linux-6.8.12.tar.xz.part-00` a `part-06`, en `vendor/linux/sources/`. No son tarballs independientes. Se reconstruye así:

```sh
cat linux-6.8.12.tar.xz.part-* > linux-6.8.12.tar.xz
sha256sum linux-6.8.12.tar.xz
```

El hash original se encuentra en `vendor/linux/SHA256SUMS.sources` y se contrastó con la suma oficial de kernel.org. Se incluyen la configuración efectiva `config-linux.txt`, su base `config-linux-base.txt`, la lista `initramfs.list`, el init y la receta completa `build.sh`. El único parche propio, `linux-minimal-config.patch`, elimina `select DEBUG_KERNEL` de EXPERT en Kconfig; no modifica código de ejecución. El script lo aplica explícitamente. La configuración elimina discos de bloque, módulos y drivers no necesarios; conserva consola serie, procesos, memoria y sistemas de archivos en RAM, y añade IPv4 y NE2000 para el acceso web opcional. Con la opción apagada, el emulador no crea NIC ni adaptador de red. No usa firmware externo.

La shell y las utilidades son **BusyBox 1.36.1**, GPLv2. Su fuente oficial sin parches está en `vendor/sources/busybox-1.36.1.tar.bz2` y procede de https://busybox.net/downloads/busybox-1.36.1.tar.bz2 . Se incluye la configuración efectiva `config-busybox.txt`, los textos de licencia y el script de compilación e instalación. Las rutinas incorporadas conservan los avisos que contiene el árbol fuente de BusyBox.

BusyBox 1.36.1 no incluye `banner`. Esta imagen añade una utilidad independiente original en shell y awk, con su propio alfabeto bitmap de 5×7 y licencia MIT. Las fuentes `vendor/linux/banner` y `vendor/linux/banner.awk` y su licencia acompañan el binario de Linux; no se ha parcheado BusyBox. El catálogo contiene 208 applets de BusyBox, el ejecutable `busybox`, `banner` y las utilidades gráficas instaladas al arrancar: 212 nombres, sin sumar los builtins adicionales de la shell.

La biblioteca C es **musl 1.2.5**, enlazada estáticamente. Fuente oficial sin parches: https://musl.libc.org/releases/musl-1.2.5.tar.gz ; copia en `vendor/sources/musl-1.2.5.tar.gz`. Su licencia es MIT, con las atribuciones completas de `COPYRIGHT` conservadas en `vendor/linux/licenses/`. Se conserva además el aviso de las rutinas de runtime GCC y su excepción de biblioteca, y las versiones del toolchain utilizado.

`vendor/linux/README.md` describe la reconstrucción completa. Los originales, configuraciones, scripts y fragmentos se mantienen accesibles junto al binario: un enlace genérico a linux.org o BusyBox no sustituye estas fuentes. El script permite reconstrucción desde fuentes y versiones fijadas; la identidad bit a bit exige también el mismo compilador y no se promete entre versiones de toolchain.

La imagen `buildroot-bzimage68.bin` de i.copy.sh se usó sólo para verificar compatibilidad local inicial. No se redistribuye: el sistema publicado es la imagen mínima propia, sin sus paquetes adicionales.

## v86 y BIOS

**v86 npm 0.5.494**, build `0.5.494+g3d290f2`, fuente fijada a commit `3d290f2fcdde31e41a70374fc87fc6ba19bc6849` de https://github.com/copy/v86 . Licencia BSD-2-Clause, texto en `vendor/v86/LICENSE`. Fuente completa: `vendor/sources/v86-3d290f2.tar.gz`. Los artefactos `libv86.mjs`, `v86.wasm` y `v86-fallback.wasm` proceden del paquete npm oficial. No se modifica su código; la configuración de dispositivos se hace desde la integración.

**SeaBIOS / SeaVGABIOS 1.16.2**, LGPLv3. Los binarios `seabios.bin` y `vgabios.bin` proceden del directorio `bios/` del commit v86 fijado. La receta upstream `fetch-and-build-seabios.sh` selecciona `rel-1.16.2` y la configuración `seabios.config`; ambos están incluidos. El binario SeaBIOS identifica `rel-1.16.2-0-gea1b7a0`. Fuente completa oficial: `vendor/sources/seabios-1.16.2.tar.gz`, obtenida de https://www.seabios.org/downloads/seabios-1.16.2.tar.gz . Se conservan `COPYING` (GPLv3) y `COPYING.LESSER` (LGPLv3) en `vendor/v86/`. Las BIOS son archivos sustituibles separados, no se enlazan con la integración.

## Terminal

**xterm.js 6.0.0**, MIT. Los módulos y CSS proceden del paquete npm oficial `@xterm/xterm`. Texto completo en `vendor/xterm/LICENSE`. La fuente completa del release está en `vendor/sources/xterm-6.0.0-source.tar.gz`, obtenida de https://github.com/xtermjs/xterm.js/tree/6.0.0 . No se modifica su código. xterm es un emulador de terminal, no la shell ni el sistema operativo.

## Integridad y conservación

`vendor/assets.json` contiene el tamaño y SHA-256 de los archivos que realmente arrancan la máquina. `vendor/SHA256SUMS` identifica los componentes distribuidos; los archivos fuente propios de Linux tienen además sus sumas del paquete de construcción. La aplicación verifica los bytes de núcleo, BIOS y WASM antes del arranque. Para reutilizar o redistribuir este módulo, conservar los avisos, las licencias y las fuentes correspondientes, y mantener disponible el paquete completo en el lugar de descarga de los binarios.
