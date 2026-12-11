# Procedencia de los componentes distribuidos

La imagen de ejecución se compila específicamente para este laboratorio a partir de Linux 6.8.12, BusyBox 1.36.1 y musl 1.2.5, con versiones fijadas, un init propio y fuentes correspondientes. No se distribuye la imagen Buildroot de i.copy.sh utilizada para la prueba inicial de compatibilidad. Su nota de inspección se conserva fuera del sitio sólo como evidencia de desarrollo.

v86 0.5.494, build 0.5.494+g3d290f2, procede del paquete npm oficial y del commit fuente 3d290f2fcdde31e41a70374fc87fc6ba19bc6849. xterm.js 6.0.0 procede del paquete npm oficial @xterm/xterm y se acompaña del árbol completo del release 6.0.0. Las BIOS proceden del directorio bios del mismo commit v86: su receta selecciona SeaBIOS 1.16.2, y se incluyen la configuración, fuentes oficiales y avisos LGPLv3.

Consulta ../NOTICE.md para el inventario de licencias, linux/README.md para la imagen propia y sources/index.html para las descargas de las fuentes correspondientes. assets.json fija los archivos de arranque por tamaño y SHA-256; SHA256SUMS identifica los archivos externos de esta versión.

La publicación mantiene el mismo Worker computo-laboratorio y añade sólo el módulo linux al asset set completo. Se conservan los 140 archivos espaciales originales byte a byte. No se cambia DNS, dominios, bindings, plan o publicación del portal sitio/.
