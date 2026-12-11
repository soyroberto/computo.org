# Resultados del módulo Linux

- [x] La página `/linux/` presenta una terminal verde de 80×24 inspirada en VT100, accesible por teclado, con estados visibles de descarga, arranque, listo y error, y controles de reinicio.
- [x] La computadora v86 arranca Linux real con BusyBox y admite comandos de shell, archivos, tuberías y señales; las respuestas provienen del invitado y no de una simulación textual.
- [x] El tutorial en español guía por identidad del sistema, directorios, lectura, escritura, búsqueda, tuberías y procesos, distingue terminal y Linux y explica que recargar elimina cambios.
- [x] No existe red del invitado, backend de shell ni almacenamiento de estado entre visitas; cada visitante tiene una máquina independiente.
- [x] Se incluyen versiones fijadas, procedencia y SHA de la imagen, avisos de licencia y acceso a fuentes de los componentes distribuidos.
- [x] Las pruebas persistentes de lógica y comandos reales pasan; la URL pública funciona por HTTPS y el laboratorio espacial anterior sigue intacto con sus dominios.

## Evidencia reunida

36 pruebas unitarias y de integración de componentes aprobadas. La prueba v86 real comprueba kernel y BusyBox, UTF-8, directorio inicial, creación/lectura/búsqueda de archivos, tuberías, procesos, geometría 80×24, Ctrl+C y que una segunda máquina no conserve el archivo de la primera. El mismo Web Worker de producción pasó su prueba de descarga SHA, arranque y serie bidireccional. El paquete de fuentes Linux completo pasó sus checksums; siete fragmentos reproducen el SHA oficial. El staging conserva los 140 archivos espaciales de la entrega anterior byte a byte.

Publicación confirmada en `https://lab.computo.org/linux/`, Worker `computo-laboratorio`, versión `2c854d2e-f6fd-435c-ad3b-52783e8191bc`, deployment `f533eae4-a384-42a4-bbcd-0997162481ab`. 234 archivos, sin script servidor, cambios de DNS, bindings o facturación; dominio personalizado y workers.dev conservados.

En el navegador público arrancó Linux 6.8.12, ejecutó `uname -a`, `pwd`, creación y lectura del archivo del tutorial y comandos pegados al teclado de xterm. Reiniciar descartó el archivo y restableció el tutorial al paso 1, sin marcas. La pantalla midió 24 filas y su altura coincide con la del contenedor, sin recorte. El kernel final mide 1.229.312 bytes y tiene SHA-256 `5ddc3454992346e86e43de672a6ffb6f50fcc5cd7afa7d1909f03d29e7bafb60`.
