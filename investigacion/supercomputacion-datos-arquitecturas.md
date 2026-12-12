# Notas de investigación: supercomputación, datos y arquitecturas paralelas

Consulta: 12 de diciembre de 2026. Alcance editorial: 1964–2025. Máximo cuatro rondas de investigación. Fuentes abiertas con search/fetch, sin navegador ni subagentes. Prosa final original en español; no reproducción de imágenes.

## Ronda 1: historia, clústeres y modelos de programación

[1] Computer History Museum — 1964 | Timeline of Computer History.
URL abierta: https://www.computerhistory.org/timeline/1964/
Evidencia: introducción del CDC 6600 en 1964; diez unidades periféricas descargaban tareas del procesador central. La ficha expresa rendimiento en instrucciones por segundo, no en FLOPS. Decisión: no convertir esas unidades ni declarar una primera supercomputadora absoluta. La ficha fecha al sucesor CDC 7600 en 1968; no se utilizará ese detalle porque no es necesario y exige distinguir presentación e instalación.

[2] Computer History Museum — The Cray-1 Supercomputer.
URL abierta: https://www.computerhistory.org/revolution/supercomputers/10/7
Evidencia: Cray-1 asociado a 1976; procesamiento vectorial, cableado corto, disposición compacta y refrigeración. El propio documento mezcla 1976–1982 y cinco años como duración del liderazgo. Decisión: omitir duración del liderazgo y comparaciones sin prueba concreta; explicar diseño, aportación de Seymour Cray y trabajo del equipo.

[3] MPI Forum — Background of MPI-1.0, en MPI 3.1.
URL abierta: https://www.mpi-forum.org/docs/mpi-3.1/mpi31-report/node8.htm
Publicación/versionado: 2015-06-04.
Evidencia: taller de Williamsburg, 29–30 abril de 1992; unas 60 personas de 40 organizaciones; propuesta preliminar de Dongarra, Hempel, Hey y Walker en noviembre de 1992; borrador presentado en SC93. MPI sintetizó trabajos preexistentes, no surgió como software de un único fabricante.

[4] MPI Forum — MPI: A Message-Passing Interface Standard Version 4.1.
URL abierta: https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/mpi41-report.htm
Publicación/versionado: 2023-11-02.
Evidencia: MPI 1.0, 5 mayo de 1994; MPI 2.0, 18 julio de 1997; MPI 4.1, 2 noviembre de 2023. Define interfaz portable para paso de mensajes; operaciones punto a punto y colectivas, comunicadores, E/S y enlaces para C y Fortran. La fecha de generación HTML es distinta de la fecha de versión.

[5] Lawrence Livermore National Laboratory — Introduction to Parallel Computing Tutorial.
URL abierta: https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial
Versión visible: 2026-06-16. Se usa para fundamentos estables, no para añadir hitos posteriores a 2025.
Evidencia: nodos conectados, memoria compartida/distribuida/híbrida, NUMA; latencia y ancho de banda; partición, equilibrio de carga, sincronización; ley de Amdahl, escalado fuerte y débil; límites de E/S. Extracción completa guardada por fetch y leídas las líneas 475–700 y 1025–1310. Precisión: la fracción serial de Amdahl corresponde al tiempo de ejecución de referencia, no al porcentaje de líneas de código. Se evitará una afirmación del tutorial que fecha MPI-I/O en 1996: se prefiere la norma MPI 2.0 de 1997 para su incorporación.

[6] NASA — Beowulf Clusters Make Supercomputing Accessible.
URL abierta: https://spinoff.nasa.gov/Spinoff2020/it_1.html
Publicación: edición Spinoff 2020, sin fecha diaria verificada.
Evidencia: verano de 1994, Thomas Sterling, Donald Becker y equipo en Goddard construyen Beowulf con PC, Linux y controladores de red. Papel de James Fischer como responsable del proyecto ESS. Decisión: describir un hito influyente de clústeres de componentes estándar, no convertirlo en primer sistema paralelo. Omitir porcentajes de adopción presentados sin fecha y detalles accesorios sobre premios: el texto contiene atribuciones de premios inconsistentes que no son necesarias.

## Decisiones editoriales iniciales

Las fechas de consulta no equivalen a publicación. El recorrido se cerrará en un ranking explícito de 2025 efectivamente abierto, sin afirmar actualidad de diciembre de 2026. No se incluirá historia de semiconductores, IA ni computación cuántica. Los ejemplos numéricos serán cálculos didácticos propios ejecutados con Python, distinguidos de mediciones reales.

## Ronda 2: medición, límites de memoria y aceleradores

[7] TOP500 — TOP500 Description.
URL abierta: https://top500.org/project/top500_description/
Evidencia: Rmax es el máximo rendimiento LINPACK logrado; Rpeak es rendimiento máximo teórico. El orden usa primero Rmax. Número de núcleos no equivale a velocidad de una aplicación. Fuente sin fecha de publicación verificada.

[8] TOP500 — The Linpack Benchmark.
URL abierta: https://top500.org/project/linpack/
Evidencia: solución de un sistema lineal denso; tamaño ajustable y software optimizable; factorización LU con pivoteo parcial, cálculo en precisión de 64 bits. Un único benchmark no mide el rendimiento global de un sistema. Aporte atribuido a Jack Dongarra. Fuente sin fecha de publicación verificada.

[9] Williams, Waterman y Patterson — Roofline: An Insightful Visual Performance Model for Floating-Point Programs and Multicore Architectures.
Ficha abierta: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html
Fecha del informe: 2008-10-17. La ficha identifica autores y enlaza texto completo; se abre el PDF para verificar la relación entre intensidad operacional, rendimiento y ancho de banda antes de citar.
PDF: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/Archive/EECS-2008-134.pdf

[10] Oak Ridge Leadership Computing Facility — ORNL Debuts Titan Supercomputer.
URL abierta: https://www.olcf.ornl.gov/2012/10/29/ornl-debuts-titan-supercomputer/
Publicación: 2012-10-29; aparece actualización 2013-01-24.
Evidencia: Titan, Cray XK7, 18 688 nodos; CPU AMD Opteron y acelerador NVIDIA Tesla K20 por nodo; anuncio con más de 20 PFLOP/s teóricos. Aplicaciones WL-LSMS, S3D, Denovo y CAM-SE. Decisión: no presentar el pico anunciado como medición LINPACK, ni llamarlo primer sistema GPU. Se atribuirán aplicaciones y previsiones al anuncio, sin tratar publicidad de liderazgo como consenso.

[11] TOP500 — Frequently Asked Questions.
URL abierta: https://top500.org/resources/frequently-asked-questions/
Evidencia: lista desde junio de 1993 y actualización semestral; definición de FLOP/s y pico teórico; HPL como implementación portable para matrices densas de doble precisión en memoria distribuida. Leída la extracción de sus apartados pertinentes. Fuente sin fecha de publicación verificada.

## Ronda 3: petascale, exascale y cierre fechado en 2025

[12] DOE Office of Scientific and Technical Information / Los Alamos — Roadrunner Supercomputer Breaks the Petaflop Barrier.
URL abierta: https://www.osti.gov/biblio/987139
Publicación: 2008-06-09.
Evidencia: registro institucional fecha la medición el 26 mayo de 2008; 1,026 PFLOP/s sostenidos. Arquitectura híbrida con AMD Opteron y aceleradores IBM PowerXCell 8i. La medición ocurrió en instalaciones de IBM en Poughkeepsie; el traslado completo a Los Alamos se preveía desde julio. Decisión: distinguir medición/anuncio/traslado, usar mayo de 2008 sin día porque hay fuentes de búsqueda que citan día 25, y no confundir PowerXCell con GPU. No se usan sus otras afirmaciones genéricas de prioridad histórica.

[13] TOP500 — ORNL's Frontier First to Break the Exaflop Ceiling.
URL abierta: https://www.top500.org/news/ornls-frontier-first-to-break-the-exaflop-ceiling/
Publicación: 2022-05-30.
Evidencia: edición 59, Frontier obtuvo 1,102 EFLOP/s en HPL. CPU AMD EPYC y aceleradores AMD Instinct MI250X. Decisión: formular primera máquina que superó 1 EFLOP/s en HPL en TOP500, sin atribuir primera prioridad mundial absoluta. El comunicado contiene contradicciones entre gigabit Ethernet/Slingshot y cifras de núcleos/eficiencia; omitir esas cifras y usar la ficha de 2025 para interconexiones actuales.

[14] TOP500 — November 2025.
URL abierta: https://top500.org/lists/top500/2025/11/
Fecha documental: 2025-11 (edición 66), sin necesitar día de publicación.
Evidencia de tabla: El Capitan: Rmax 1809,00 PFLOP/s; Rpeak 2821,10 PFLOP/s. Frontier: 1353,00 y 2055,72. Aurora: 1012,00 y 1980,01. JUPITER Booster: 1000,00 y 1226,28. Se convierten a EFLOP/s dividiendo por 1000. Los cuatro primeros utilizan CPU y aceleradores; El Capitan MI300A, Frontier MI250X, Aurora Intel GPU Max, JUPITER NVIDIA GH200. JUPITER primero europeo en alcanzar umbral HPL en la lista. El Capitan HPL 1,809 EFLOP/s y HPCG 17,41 PFLOP/s, contraste entre pruebas diferentes, no entre precisiones iguales con idéntico trabajo. Tabla también incluye Fugaku A64FX (sin acelerador GPU indicado). Decisión: se cierra el capítulo con noviembre de 2025, no se afirma que sea la última lista disponible a fecha de edición de 2026.

### Cálculos ejecutados con Python

Ejemplo propio, no benchmark real: T1 = 100 s; fracción serial f = 0,05; T(p) = 100·(0,05 + 0,95/p); S(p) = T1/T(p); E = S/p.

| p | T en segundos | Aceleración | Eficiencia |
| --- | --- | --- | --- |
| 1 | 100,000000 | 1,000000 | 100,000000 % |
| 2 | 52,500000 | 1,904762 | 95,238095 % |
| 4 | 28,750000 | 3,478261 | 86,956522 % |
| 8 | 16,875000 | 5,925926 | 74,074074 % |
| 16 | 10,937500 | 9,142857 | 57,142857 % |
| 64 | 6,484375 | 15,421687 | 24,096386 % |

Límite teórico: 20. Ocho unidades y 2 s adicionales de sobrecarga: 18,875 s, aceleración 5,298013. Con f = 0,01 y p = 64: 2,546875 s, aceleración 39,263804.

Roofline didáctico: pico 1000 GFLOP/s; ancho de banda sostenido 100 GB/s; intensidad 0,25 FLOP/byte; mínimo(1000,100·0,25) = 25 GFLOP/s. Tráfico definido entre memoria principal y caché según el informe original [9], cuyo PDF se abrió correctamente y se leyó la sección 3 completa.

Otros cálculos propios: 2·10^12 operaciones / 10 s = 200 GFLOP/s. Malla 1000^3, seis campos de 8 bytes: 48 GB decimales antes de temporales y halos. Pico hipotético: 32 núcleos·3 GHz·16 FLOP/ciclo = 1,536 TFLOP/s.

## Ronda 4: datos científicos, E/S y reutilización

[15] Wilkinson y colaboradores — The FAIR Guiding Principles for scientific data management and stewardship, Scientific Data 3, 160018 (2016).
URL abierta: https://www.nature.com/articles/sdata201618
Evidencia: primera publicación formal de principios FAIR: localizables, accesibles, interoperables y reutilizables para personas y máquinas. Se aplican también a algoritmos, herramientas y flujos de trabajo. Importancia de metadatos, procedencia, licencias y repositorios. El artículo completo se extrajo y se leen los principios específicos antes de redactar. No equivale a acceso indiscriminado: accesibilidad admite autenticación/autorización. No se copian tablas ni prosa.

[16] Oak Ridge Leadership Computing Facility — Exascale’s New Frontier: ADIOS.
URL abierta: https://www.olcf.ornl.gov/2024/05/20/exascales-new-frontier-adios/
Publicación: 2024-05-20; actualización visible 2024-07-17.
Evidencia: ADIOS transporta variables y atributos autodescriptivos a archivos o memoria, permite análisis/visualización in situ y procesamiento desacoplado; equipo liderado por Scott Klasky, con contribuciones de Norbert Podhorszki y varias instituciones. Aplicación WDMApp de fusión acopla simulaciones de regiones y análisis concurrente. Decisión: explicar mecanismo y ejemplo, omitir tasas de E/S sin detalle de prueba y cualquier promesa general de rendimiento.

## Cierre de investigación

Completadas cuatro rondas. Hay dieciséis referencias seleccionadas efectivamente abiertas, además de la ficha bibliográfica auxiliar de Roofline. Las fuentes necesarias fueron accesibles. Las pequeñas contradicciones históricas o numéricas se han resuelto editorialmente mediante omisión del detalle no necesario o uso de la fuente primaria pertinente. No hay vacíos materiales para el alcance asignado. No se consultarán ni incorporarán rankings de 2026. No se modifica ningún otro archivo del proyecto.

## Redacción final

Confirmada en la extracción del artículo [15] la fecha de publicación 2016-03-15. Leídos los principios A1.2 y R1.1–R1.3: permiten autenticación/autorización y exigen licencia, procedencia y estándares pertinentes.

El capítulo desarrolla los mecanismos con ejemplos propios; conserva el alcance 1964–2025 y usa la edición de noviembre de 2025 como cierre explícito. Incluye arquitectura vectorial, clústeres, MPI, GPU, FLOPS, Rmax/Rpeak, Roofline, Amdahl con cálculo reproducible, memoria/comunicación, datos científicos y FAIR. Se añaden tablas comparativas, cronología citada, glosario y cuatro actividades resueltas.

Decisiones de precisión: no se atribuye una única primera supercomputadora; no se usa la duración contradictoria de liderazgo del Cray-1; no se llama GPU a PowerXCell; no se confunden picos con resultados sostenidos; no se usa la variante de precisión mixta HPL-AI; no se reproducen anuncios como garantía del rendimiento científico. Los cálculos hipotéticos se identifican como tales. La fuente conceptual de LLNL está versionada en 2026, fecha efectivamente comprobada, pero no agrega acontecimientos posteriores a 2025. Sin vacíos materiales pendientes.
