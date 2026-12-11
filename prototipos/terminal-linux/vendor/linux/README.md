# Linux ampliado para v86

Paquete de Linux **6.8.12 i486**, BusyBox **1.36.1** y musl **1.2.5 estático**, con initramfs integrado. La imagen conserva el nombre `linux-6.8.12-i486-bzImage.bin`. El tamaño, SHA-256 y número exacto de comandos están en `manifest.json`; `applets.txt` se obtiene ejecutando `busybox --list` dentro del kernel real en QEMU. `commands.json` añade a esa lista el despachador `busybox` y el comando independiente `banner`. Los builtins de ash no se cuentan como applets adicionales.

## Integración

Usar v86 con CPU x86 y **64 MiB de RAM**, sin discos, CD-ROM ni guardado de estado. La imagen admite red educativa opcional: sin NIC funciona offline; con NIC NE2K y el adaptador fetch del navegador puede usar la pasarela educativa de sólo lectura. No requiere NAT ni un relay externo. La imagen tiene el initramfs integrado; no adjuntar un initramfs externo. BIOS y sus licencias se gestionan aparte. Parámetros:

```text
console=ttyS0,115200 loglevel=3 panic=-1 rdinit=/init
```

Se conserva el init original: supervisor PID 1, sesión `setsid cttyhack`, ash con control de trabajos, `stty sane cols 80 rows 24`, prompt `# ` y directorio inicial `/root`. `/proc`, `/sys`, `/dev`, `/dev/pts`, `/tmp` y `/dev/shm` se montan al arrancar. Todos los archivos son volátiles: se pierden al reiniciar. No hay backend ni almacenamiento persistente.

Si existe `/sys/class/net/eth0`, el init configura `192.168.86.100/24`, gateway `192.168.86.1` y DNS `192.168.86.1`, y muestra `Red web educativa disponible`. Si no existe, no configura red ni muestra ese mensaje. El kernel incorpora IPv4, sockets UNIX y el controlador NE2K PCI con núcleo 8390; no incorpora IPv6. Los clientes son `ifconfig`, `route`, `wget` y `nslookup`.

El wget del invitado usa HTTP por el puerto 80. La integración de navegador/pasarela convierte las solicitudes permitidas a HTTPS externo y restringe destinos; esa integración se entrega y valida aparte. No se incluye un cliente HTTPS/TLS dentro del invitado. La configuración sugerida de v86 es `net_device: {type: 'ne2k', relay_url: 'fetch', cors_proxy: origin + '/linux/api/web?url='}` sólo cuando se habilita acceso educativo.

## Comandos y límites

BusyBox parte de `defconfig`, con funciones amplias para archivos, texto, scripts, procesos, compresión, hashes y editores; se retiran servidores, correo, impresión y hardware sin soporte. Incluye `vi`, `ed`, `awk`, `find`, `cp`, `mv`, `sort`, `tar`, `gzip`, `bzip2`, descompresión xz/lzma, hashes, `cal`, `date`, `seq`, `yes`, `timeout`, calculadoras, herramientas de terminal y diagnóstico de `/proc`. Consultar la lista exacta, no una lista estimada, en `applets.txt`.

**`banner` no existe en el tar oficial de BusyBox 1.36.1 incluido.** Por ello se entrega `/usr/bin/banner`, script original que usa el awk de BusyBox y la fuente original `/etc/banner.awk`. `banner COMPUTO` imprime siete filas de letras ASCII grandes; también soporta letras latinas, dígitos y puntuación básica. No se presenta como applet de BusyBox. Sus fuentes están en `banner`, `banner.awk` y `sources/`, con licencia MIT. `banner-COMPUTO.txt` conserva la salida real comprobada en QEMU.

No se incluyen servidores, NAT, relay externo, discos, montaje de imágenes, módulos, USB, audio, framebuffer, teclado físico, utilidades inotify/System V IPC, login/contraseñas, gestores de paquetes ni compiladores. No hay Python, Bash o GNU coreutils: son applets de BusyBox, con sus propias opciones y limitaciones. Las opciones de archivos o procesos que requieren funciones del kernel retiradas pueden no estar disponibles. `xz`/`lzma` son alias de descompresión; no son compresores xz/lzma completos. La fecha depende del reloj de la máquina virtual.

## Reconstrucción y fuentes

Las tres fuentes son releases oficiales originales fijados por `SHA256SUMS.sources`. Linux se publica en siete partes consecutivas de 20 MiB, que deben concatenarse en orden para obtener `linux-6.8.12.tar.xz`. BusyBox y musl no tienen modificaciones de código. El único parche upstream sigue siendo `linux-minimal-config.patch`, que elimina la selección forzosa de DEBUG_KERNEL desde EXPERT; sólo modifica Kconfig.

`build.sh` verifica fuentes, compila musl estático para i486, ejecuta `make ARCH=x86 headers` para generar las cabeceras UAPI saneadas y copia exclusivamente `linux`, `asm` y `asm-generic` al include de musl. Este es el paso saneador de `headers_install`; se copia manualmente porque su etapa final necesita rsync. No se mezclan cabeceras glibc. Después aplica `configure-busybox.py` a `defconfig`, resuelve dependencias con `oldconfig` y compila BusyBox con musl-gcc. Usa un árbol separado `busybox-expanded-1.36.1` y un rootfs limpio `rootfs-expanded`.

Se conserva la configuración mínima Linux como base y se habilitan exclusivamente los subsistemas necesarios para IPv4/UNIX, PCI y NE2K. `BLOCK`, `MODULES`, `IPV6`, `DEBUG_KERNEL` y `VIRTIO_CONSOLE` permanecen desactivados. La receta reconstruye el kernel incrementalmente, rechaza imágenes de 25 MiB o más y ejecuta el validador QEMU antes de regenerar manifiesto y checksums.

Dependencias de anfitrión: build-essential, gcc-i686-linux-gnu, binutils-i686-linux-gnu, libelf-dev, libssl-dev, bc, flex, bison, cpio, xz-utils, curl, Python 3 y qemu-system-x86. Ejecutar `JOBS=6 CROSS_COMPILE=i686-linux-gnu- bash ./build.sh`. `BUILD` permite cambiar el directorio reutilizable; su valor por defecto es `/home/ubuntu/linux-minimal-build`. Las fuentes pueden prepararse desde `sources/`; las que falten se descargan únicamente desde sus URLs oficiales y se verifican.

Se fija `SOURCE_DATE_EPOCH=1716508800` y la identidad/fecha de Kbuild. El progreso se emite cada 15 segundos y los registros quedan en el directorio BUILD. La igualdad binaria requiere también el mismo toolchain; sus versiones se conservan en `toolchain-versions.txt`.

## Validación y licencias

`validate.py` arranca QEMU TCG con CPU 486 y 64 MiB, explícitamente `-nic none`, sin discos, y obtiene la lista real de applets. Prueba banner, cp/mv/awk/sort/find, tar+gzip+sha256sum, vi, calendario/fecha/seq/yes/timeout, hashes, montajes, procesos, `/proc`, modo offline sin eth0, ausencia de bloques, ayuda de los clientes de red, Ctrl-C y señales. Resultados y transcripción: `validation-64MiB.json` y `.log`. La comprobación de HTTP educativo en v86 real corresponde a la integración de navegador/pasarela, no a esta prueba QEMU offline.

`validate-ne2k.py` arranca la misma imagen con un NE2K PCI en un hub QEMU aislado, sin peers externos, NAT ni relay. Comprueba detección real del controlador, dirección IPv4, gateway, DNS, aviso educativo, ausencia de IPv6 y discos y funcionamiento de comandos locales. Su evidencia está en `validation-ne2k-64MiB.json` y `.log`. BusyBox `timeout` conserva el estado del proceso terminado: el caso probado devuelve 143 (SIGTERM), no el 124 de GNU.

Linux: GPL-2.0 con excepción de llamadas del sistema; BusyBox: GPL v2; musl y banner: MIT. Se conservan los avisos completos en `licenses/` y en las fuentes. Al distribuir la imagen, mantener accesibles las fuentes correspondientes, configuraciones, init, receta, parche y licencias de este paquete. `SHA256SUMS` cubre todos los archivos entregados.
