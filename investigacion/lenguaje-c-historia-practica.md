# Investigación · Lenguaje C: historia, memoria y práctica

Solicitud directa del 12 de diciembre de 2026, 13:57 +11. Se crea un capítulo dedicado a C, manteniendo íntegro el de lenguajes/Unix/Linux y todos los laboratorios. Los ejemplos serán originales, C17 y verificables con GCC 13.3.0 disponible en este entorno; no se presupone que el Linux público tenga compilador.

## Evidencia abierta

https://www.nokia.com/bell-labs/about/dennis-m-ritchie/chist.pdf — Ritchie, The Development of the C Language, artículo presentado HOPL II abril de 1993. Abiertas introducción, BCPL/B, desarrollo de tipos, NB, portabilidad, bibliografía. C se forma 1969–1973; énfasis1972; reescritura Unix verano1973; Kernighan/Ritchie libro1978; pcc y lint de Steve Johnson, portable I/O de Mike Lesk. Síntesis propia, no reproducir texto ni ejemplos del documento.

https://gcc.gnu.org/onlinedocs/gcc/Standards.html — Abierta sección C. C89 ratificado1989 publicado1990, ISO1990; C99; C11; C17 preparado2017 publicado2018; C23 publicado2024. Distinción hosted/freestanding y biblioteca. La documentación vigente dice dialecto GNU23 por defecto; NO atribuir ese valor al GCC13.3 local. Seleccionar explícitamente -std=c17 en ejemplos y pruebas.

https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf — Borrador WG14 de12abril2011, no la norma ISO final. Abiertas secciones de entornos, main, máquina abstracta, diagnósticos, duración de objetos y literales de cadena. Se usará para la base C11 compartida por C17: tipos, objetos, duración, arrays/punteros y biblioteca. No identificar automáticamente variable con una celda DRAM, sizeof(int) con4universal, char con8bitsuniversal, archivo conpersistencia automática, ni puntero con dirección física.

## Criterios de edición y pruebas

Prosa original detallada, cronología con enlaces a secciones, glosario, ejercicios. Ejemplos completos salvo fragmentos indicados: saludo; tipos; condicional/bucle; funciones y punteros; arreglos; cadenas; entrada validada; malloc/free; archivos temporales; módulos. Todos los programas completos se extraerán y compilarán con advertencias, y se ejecutarán con casos de entrada/salida. No ejecutar ejemplos de comportamiento indefinido ni incluir pruebas destructivas de disco. El compilador web sigue siendo propuesta, no una función implementada.

https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html — Abiertas fases y -E,-S,-c,-o. Preprocesamiento, compilación, ensamblado y enlace en orden; código objeto no equivale a ejecutable.

https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html — Abiertas -Wall,-Wextra,-Wpedantic,-Wformat y limitaciones. Wall no significa todas las advertencias; algunas dependen de optimización. No prueba corrección.

https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html — Abiertas ASan/UBSan; acceso fuera de límites/use-after-free, cálculos indefinidos instrumentados. No afirmar detección de todo UB ni ejecutar fallos deliberados en sistema del usuario. No recomendar desactivar ASLR aunque aparezca en la fuente.

https://wiki.sei.cmu.edu/confluence/display/c/ARR30-C.+Do+not+form+or+use+out-of-bounds+pointers+or+array+subscripts — Abierta regla, ejemplos y soluciones; índices fuera de rango, aritmética en mismo arreglo, one-past no desreferenciar. Sólo ejemplo original benigno y explicación, no copiar código vulnerable.

https://wiki.sei.cmu.edu/confluence/display/c/MEM35-C.+Allocate+sufficient+memory+for+an+object — Abierta: calcular tamaño del objeto, no del puntero, comprobar n*sizeof y reserva. Usar ejemplo original con n fijo pequeño y comprobación SIZE_MAX; sin dependencia de tamaño int.

https://wiki.sei.cmu.edu/confluence/display/c/ERR34-C.+Detect+errors+when+converting+a+string+to+a+number — Abierta regla redirigida al sitio oficial nuevo CMU-SEI. strtol+end+errno+límites para detectar no-número, sobrantes y rango. No asumir que scanf o atoi validan todos los errores.

Viñetas RAM: https://www.ti.com/lit/pdf/smou002 — Referencia histórica técnica TI TMS626162/TMS626812 SDRAM; abiertas2.1,2.4,2.5,2.10 y3.18. Activar banco/fila antes de READ/WRITE, seleccionar columna, precarga y refresco/selfrefresh requieren alimentación. No trasladar tamaños, bancos, latencias, voltajes o ventanas de esa memoria a DDRactual. El primer storyboard ilustra mecanismos de forma conceptual, no ondas eléctricas exactas ni medidas. La ampliación C no requiere incorporar esta fuente de DRAM a su bibliografía si no la utiliza.

https://www.iso.org/standard/82075.html — Abierta ficha oficial. Quinta edición, publicación2024-10, etapa60.60 fechada31oct2024; reemplaza ISO9899:2018. Sólo hechos bibliográficos, no reproducir texto de la norma ni comprar/redistribuirla. Se utiliza etiqueta C23 conforme documentación GCC; no inventar publicación en2023.

https://pubs.opengroup.org/onlinepubs/9799919799/functions/fsync.html — Abierta especificación POSIX2024. fsync solicita transferencia y retorna tras completion/error; depende de implementación y synchronized I/O. fsync no forma parte de ISO C. fflush actúa en biblioteca; no convertirlo en garantía universal de persistencia. No pedir cortes de energía reales.

https://www.gnu.org/gnu/thegnuproject.html — Abierto relato Stallman sobre diseño de GCC y separación del compilador Pastel; selección obtenida no aporta fecha exacta1987. No usar para ese hito, sólo como contexto o consultar historial oficial de versiones.

Fuentes de WebAssembly reutilizables, ya abiertas/verificadas en la solicitud directa previa del mismo día: https://webassembly.org/docs/security/ y https://github.com/binji/wasm-clang. Describen aislamiento por APIs del anfitrión, memoria lineal con límites por región y demostración Clang/LLD/WASI en memoria. No implican seguridad de objetos C ni depuración genérica, y no son un compilador implementado en el portal.

La investigación de C tiene suficiente cobertura técnica y bibliográfica. C11N1570 se cita como borrador público, no como norma C17 final; la base de ejemplos utiliza construcciones estables y -std=c17. Se completa con la fuente oficial de releases sólo para fechas de herramientas seleccionadas.

https://gcc.gnu.org/releases.html — Abierto historial oficial: GCC0.9 beta22mar1987 y1.0 el23may1987. No llamar1.0 a la beta de marzo. También GCC13.3 fechado21may2024; coincide con versión local de pruebas pero no equivale a versión más reciente2026.

Fuente visual adicional abierta: https://www.cs.utexas.edu/~hunt/class/2016-spring/cs350c/lectures/DRAMNotes.pdf — DRAM Notes, apuntes de curso UT2016 con material Micron y Wikipedia atribuido dentro delPDF. Describe condensador, fugas, senseamp y realimentación del valor detectado a la fila. Se utiliza para explicación conceptual de restauración, no se reproducen figuras ni texto. Parámetros de MT48LC32M8A2 son históricos y no universales. La fuente TI complementa secuencia activate/read/write/precharge/refresh.
