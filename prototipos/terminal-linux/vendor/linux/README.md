# Linux mínimo propio para v86

Esta distribución contiene Linux **6.8.12**, BusyBox **1.36.1** y musl **1.2.5**. El kernel es x86 de 32 bits, configurado para i486, con un initramfs integrado. No usa una imagen de disco ni un initramfs externo. No se ha reutilizado ni redistribuido `buildroot-bzimage68.bin`.

## Integración en el navegador

Publicar `linux-6.8.12-i486-bzImage.bin` bajo `/linux/`, junto con estas fuentes, configuraciones, scripts, licencias y checksums. Configurar v86 con 64 MiB de RAM, o 128 MiB para mayor margen. Pasar como `bzimage` únicamente este kernel y usar:

```text
console=ttyS0,115200 loglevel=3 panic=-1 rdinit=/init
```

La consola es `ttyS0` y el prompt es `# `. La sesión empieza como root en `/root`, sin contraseña ni login. Esta decisión es deliberada para un emulador aislado; no sirve para un servidor expuesto. Conectar el terminal a la UART del emulador y no adjuntar tarjetas de red, discos, CD-ROM ni mecanismos de guardado del estado. BIOS y sus licencias se gestionan aparte y no forman parte de este paquete.

`CONFIG_NET`, `CONFIG_BLOCK`, `CONFIG_PCI` y `CONFIG_MODULES` están desactivados. No hay red, clientes DHCP, tarjetas físicas ni persistencia. `/proc`, `/sys`, `/dev`, `/dev/pts`, `/tmp` y `/dev/shm` se montan durante el init; los datos son exclusivamente RAM y se pierden al reiniciar. La raíz es el initramfs integrado.

El init propio mantiene un supervisor en PID 1 y ejecuta `setsid cttyhack` para crear una sesión de ash en la consola serial. Dentro de ella se aplica `stty sane cols 80 rows 24` antes de `exec /bin/sh`. Esto permite Ctrl-C y control de trabajos sin getty, login ni servicios de fondo. `cd` y otros comandos de shell son builtins de ash; los demás comandos requeridos son applets de BusyBox.

## Fuentes correspondientes y reconstrucción

Los archivos de fuentes son releases oficiales originales, sin modificar. Se incluye un único parche propio, `linux-minimal-config.patch`: elimina la selección forzosa de DEBUG_KERNEL desde EXPERT en init/Kconfig. Así se pueden retirar bloques, VGA, input y otros subsistemas manteniendo DEBUG_KERNEL=n. El parche sólo afecta la selección de opciones de construcción, no cambia código de ejecución ni la versión 6.8.12. `build.sh` lo aplica explícitamente antes de configurar el kernel. BusyBox y musl no están parcheados.

Se incluye la configuración upstream suministrada como base, la configuración Linux efectiva, la configuración BusyBox efectiva, el init y el script completo de construcción. La lista `initramfs.list` explicita ownership root y nodos de consola sin requerir mknod del anfitrión; `build.sh` la regenera desde el directorio del rootfs en cada ejecución.

El archivo Linux original se divide en partes consecutivas de **20 MiB** para que cada archivo quede por debajo del límite de 25 MiB de Cloudflare Pages. Estas partes no son archivos tar independientes; deben concatenarse en orden:

```bash
cd /ruta/al/paquete
mkdir -p /home/ubuntu/linux-minimal-build
cat sources/linux-6.8.12.tar.xz.part-* > /home/ubuntu/linux-minimal-build/linux-6.8.12.tar.xz
cp sources/musl-1.2.5.tar.gz sources/busybox-1.36.1.tar.bz2 /home/ubuntu/linux-minimal-build/
(cd /home/ubuntu/linux-minimal-build && sha256sum -c /ruta/al/paquete/SHA256SUMS.sources)
sha256sum -c SHA256SUMS
```

En Ubuntu 24.04 ARM64 se emplea el compilador cruzado i686, porque el `gcc` nativo no acepta `-m32`. En un anfitrión x86 también puede usarse el mismo toolchain cruzado. Instalar las dependencias y ejecutar:

```bash
sudo apt-get update
sudo apt-get install -y build-essential gcc-i686-linux-gnu binutils-i686-linux-gnu \
    libelf-dev libssl-dev bc flex bison cpio xz-utils
JOBS=6 CROSS_COMPILE=i686-linux-gnu- bash ./build.sh
```

El script descarga cualquier fuente faltante desde los URLs oficiales fijados, verifica `SHA256SUMS.sources`, compila musl estático, compila BusyBox mediante `musl-gcc` estático y modifica la configuración Linux de base para retirar los subsistemas innecesarios antes de compilar `bzImage`. Emite progreso cada 15 segundos y deja registros en `/home/ubuntu/linux-minimal-build`. `BUILD` permite cambiar el directorio de trabajo; los caminos en la lista del initramfs se regeneran automáticamente. Se fijan fecha, usuario y host de construcción; las versiones del toolchain empleado están en `toolchain-versions.txt`. La reconstrucción binaria exacta requiere el mismo toolchain, no se promete igualdad de bytes entre versiones diferentes de GCC.

Fuentes oficiales:

- Linux: https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.8.12.tar.xz
- BusyBox: https://busybox.net/downloads/busybox-1.36.1.tar.bz2
- musl: https://musl.libc.org/releases/musl-1.2.5.tar.gz

El SHA-256 del tar Linux se ha contrastado con la lista oficial de kernel.org; `kernel-official-sha256.txt` conserva esa coincidencia. Los SHA-256 de las tres fuentes originales están en `SHA256SUMS.sources`, y los de los archivos publicados en `SHA256SUMS`.

## Validación

`validate.py` arranca el kernel integrado con QEMU TCG, CPU 486, sin tarjetas de red ni discos, y comprueba consola root, versión, comandos básicos, montajes, ausencia de red, Ctrl-C, trabajos en segundo plano y señales. Requiere `qemu-system-x86` y Python 3:

```bash
python3 validate.py
RAM_MB=128 python3 validate.py
```

Los registros y resultados correspondientes se guardan en `validation-64MiB.*` y `validation-128MiB.*`. Esta prueba valida el sistema Linux; el montaje y funcionamiento del terminal en v86 real deben comprobarse además en el navegador de la aplicación.

## Licencias

Linux: GPL-2.0-only, con la excepción de llamadas del sistema documentada en su distribución. BusyBox: GPL v2, conforme al archivo LICENSE incluido. musl: MIT, con los avisos completos de todos sus componentes conservados en COPYRIGHT. Los textos están en `licenses/` y las fuentes completas contienen los avisos originales. No se incluyen módulos, firmware externo ni otros programas de origen desconocido. Si el compilador enlaza rutinas de libgcc, se conserva también su aviso de copyright/licencia de runtime.

Al distribuir este binario, mantener accesibles las fuentes correspondientes, configuraciones y scripts incluidos, no sólo un enlace a un proyecto upstream. No eliminar los avisos de copyright ni las licencias.
