# Investigación: computación espacial, Apollo y Soyuz

Consulta editorial: 12 de diciembre de 2026. Alcance histórico: 1957–2025. Se usan search y fetch, sin navegador ni modificación de laboratorios. Máximo previsto: cuatro rondas de investigación.

## Ronda 1 — Apollo y laboratorio

### Fuentes abiertas y evidencias

- NASA, Computers in Spaceflight, capítulo 2, hardware: https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-5.html. Block II: 36 Kpalabras fijas y 2 Kpalabras borrables; palabra almacenada de 16 bits = 14 magnitud + signo + paridad. Memoria rope de seis módulos de 6144 palabras. AGC idéntico en CM/LM, dos DSKY en CM y uno en LM. Raytheon fabricó, bajo AC Electronics; ensayos ambientales y selección de componentes.
- MIT Instrumentation Laboratory, R-700: https://www.ibiblio.org/apollo/Documents/R-700.pdf. Tabla 2-1: 15 bits + paridad, 36864 palabras fijas y 2048 borrables; ciclo 11,7 microsegundos; suma 23,4 microsegundos y multiplicación Block II 46,8 microsegundos. Explica canales, contadores, alarmas y prueba. Extraído con selección temática, archivo completo disponible mediante fetch.
- George W. Cherry, 4 de agosto de 1969: https://www.ibiblio.org/apollo/Documents/CherryApollo11Exegesis.pdf. Cinco alarmas, cuatro 1202 y una 1201. Los contadores del radar de encuentro consumieron aproximadamente 15 % del tiempo de CPU. Relación de fase no controlada entre referencias de 800 Hz de resolvers/ECDU, con radar en AUTO TRACK o SLEW. 1201 = no VAC; 1202 = no coreset. Reinicio por tablas de fase: limpia colas, reanuda trabajos previstos en puntos definidos, descarta monitores prescindibles. Recomendó mejores simuladores y comunicación hardware/software.
- NASA, Apollo 11 Program Alarms: https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.1201-pa.html. Testimonio retrospectivo: limitaciones de memoria, áreas temporales, reinicio y continuidad del descenso. Don Eyles escribió P60; autor del testimonio P40. No utilizar la explicación simplificada de interruptor mal configurado como causa única.
- MIT News, 18 de julio de 2019: https://news.mit.edu/2019/behind-scenes-apollo-mission-0718. Eldon Hall, hardware; Margaret Hamilton, directora Software Engineering Division; Hal Laning, ejecutivo por prioridades; Dana Densmore, supervisión software de descenso; Eyles, programas de alunizaje. Fabricación de ropes en Raytheon mayoritariamente por mujeres. La página confunde kilobytes y kilopalabras en un pasaje: NO usar sus cifras de memoria.
- Virtual AGC: https://www.ibiblio.org/apollo/Luminary.html. Archivo de software del módulo lunar, ensamblado YUL/GAP y emulación yaAGC; verificar en sección Apollo 11 la revisión 099 y sus límites de procedencia.
- Laboratorio computo.org: https://lab.computo.org/. Abierto con éxito. Declara CPU histórica emulada por Virtual AGC con Luminary 099 cuando se confirma la carga; práctica de teclado separada; dinámica docente no gobernada por Luminary. Neptun adaptado, aproximación 1D e inyección de fallos educativas; no se ejecuta Argon-16 original. No se modifica el laboratorio.

### Decisiones de precisión

- Mantener como unidad principal la palabra: 36864 y 2048 palabras de 15 bits útiles + uno de paridad. Si se convierten a bytes, explicar convención de empaquetado; nunca escribir 36 KB ROM/2 KB RAM sin convertir.
- Preferir Cherry 1969 para el mecanismo de alarmas frente al recuerdo simplificado posterior. Evitar número de coresets y palabras VAC, pues cambian entre versiones y las fuentes muestran diferencias (43/44; 7/8).
- No presentar el AGC como triple redundante, ni los AGC de CM y LM como tres computadoras votantes. Investigar AGS y redundancia Soyuz.
- La emulación de instrucciones no equivale a una nave histórica completa ni a un alunizaje cerrado por Luminary.

## Pendientes tras ronda 1

Fechas de Argon-16/Soyuz-T/T-2; Neptun como panel; navegación y respaldo AGS; Sputnik 1957; Shuttle, sondas, rad-hard y último hito documentado hasta 2025.

## Ronda 2 — Soyuz, Sputnik y respaldo Apollo

Se abrieron con éxito las siguientes fuentes:

- Russian Virtual Computer Museum, ficha Argon-16: https://www.computer-museum.ru/english/argon16.htm. Diseñado en NICEVT, desarrollo concluido 1973, producción iniciada 1974; Solovyov, Yeryomin y Monakhov como jefes, Vlasov ingeniero. Tres computadoras síncronas con mayoritación por unidades; palabras de 16 bits. La ficha incluye cifras de memoria y velocidad con problemas de unidades/transcripción, por ejemplo 80 000 Kbps. No trasladarlas al capítulo.
- Vitalii I. Shteinberg, historia Argon-16, publicada en el museo 19-02-2008: https://www.computer-museum.ru/histussr/argon16_i.htm. Autor jefe de diseño del complejo Argon. Desarrollo ordenado 30-06-1969 para 11F732–11F734; prototipos previstos desde junio 1970. Estructura triple síncrona y mayoritación por bloques, ocho niveles, enlaces duplicados o triplicados. Memorias declaradas para primeros ejemplares: RAM 6 KB y ROM 144 KB, divergentes de ficha inglesa (3×2 KB y 3×16 KB); excluir cifras soviéticas. Atribuir nombres de equipo con transliteración sencilla.
- Yurii Tiapchenko, diseñador de sistemas de visualización, traducción Slava Gerovitch alojada en MIT: https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm. Neptun es IDS, sistema de visualización y mando para Soyuz-T/TM, interfaz con complejo de cómputo en aproximación, acoplamiento y descenso. Panel anterior Sirius; modernización por carga operacional y ergonomía. No es la computadora Argon-16 ni réplica exacta T-2 del laboratorio. Fecha propia no indicada; actualización global del sitio 08-11-2004, no confundir con publicación.
- NASA, David S. F. Portree, Mir Hardware Heritage, parte Soyuz: https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part1.pdf. Soyuz original 1967–1971; Soyuz-T otra generación. T-1 no tripulado 16-12-1979 a 25-03-1980, acoplamiento 19-12. T-2 primera misión tripulada Soyuz-T 05–09-06-1980, Yuri Malyshev y Vladimir Aksyonov; tomaron control manual tras error de guiado en aproximación. Chayka/Argon aumentó autonomía frente a cómputo terrestre anterior. Dice 16 KB RAM, contradictorio con fuentes Argon: se omite cifra. Las afirmaciones de ausencia absoluta de fallos del museo no se reproducen: NASA describe anomalías T-2 y T-6, que tampoco prueban por sí solas avería física de CPU.
- NASA, Roger D. Launius: https://www.nasa.gov/history/sputnik/sputorig.html. Sputnik 1 lanzado 04-10-1957, primer satélite artificial terrestre y radiobaliza; NASA comenzó operaciones 01-10-1958. No dar a Sputnik una computadora digital de vuelo tipo AGC.
- NASA, historia del AGS: https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-8.html. Respaldo independiente de posición, velocidad y orientación en LM, sensores fijados a estructura, computadora AEA, sensor ASA y panel DEDA. Desarrollado por TRW. No era AGC idéntico ni triplicación con voto. Omitir la comparación errónea de complemento a dos de AGC que aparece en esta página.

Se precisó Virtual AGC mediante selección temática: Luminary 099/1 (LMY99 revisión 001) voló en Apollo 11, mientras 099/0 fue fabricado pero no voló. https://www.ibiblio.org/apollo/Luminary.html. Fecha de modificación 12-04-2025; archivo digital histórico, no hito de vuelo nuevo.

Se identificó la portada de R-700: Eldon C. Hall, MIT’s Role in Project Apollo, Volume III: Computer Subsystem, agosto 1972, publicado por Charles Stark Draper Laboratory. Tabla 15 bits + paridad.

### Pendientes tras ronda 2

Shuttle; sondas/autonomía; radiación y un hito realmente documentado de 2025. No hay datos de memoria soviética suficientemente uniformes para una comparación numérica: el capítulo comparará arquitectura y función, no capacidad inventada.

## Ronda 3 — Shuttle, autonomía y radiación

Fuentes efectivamente abiertas:

- NASA, Computers in Spaceflight, sincronización y redundancia Shuttle: https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch4-4.html. Cuatro computadoras con software idéntico en conjunto redundante durante fases críticas; quinta respaldo de funciones limitadas. Sincronización en I/O y cambios de proceso, comparación de estados y resultados; votación de actuadores. Software de respaldo contra error genérico de código primario. En órbita se reconfiguraban funciones: no afirmar cinco votantes equivalentes durante todo el vuelo.
- NASA, Dennis Jenkins, Advanced Vehicle Automation and Computers Aboard the Shuttle: https://www.nasa.gov/history/sts1/pages/computer.html. AP-101, arquitectura 32 bits. STS-1 12–14 abril 1981, banner. PASS desarrollado por IBM, BFS por Rockwell sin reutilización de código; HAL/S. Skylab anterior, dos computadoras y memoria de recarga. Omitir calificaciones de software sin errores y superlativos históricos de la página.
- NASA/JPL, 07-06-1999: https://www.jpl.nasa.gov/news/remote-agent-experiment-meets-all-objectives/. Experimento Remote Agent en Deep Space 1 durante 17 y 21 mayo 1999, equipos Ames/JPL. Planificación desde objetivos, ejecución y diagnóstico de fallos simulados. Bug real de temporización interrumpió ensayo al no apagar motor iónico, equipo diagnosticó y completó pruebas; no vender autonomía infalible ni confundir fallos inyectados con averías físicas reales.
- ESA, 10-12-2024: https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Swarm_vs._space_radiation_the_first_10_years. Radiación por Sol, cinturones terrestres y rayos cósmicos. SEU simples/múltiples, bits atascados, latch-up. Blindaje y detección/corrección de errores. Estudio de 3327 días de memoria de tres Swarm lanzados 2013, tasa menor que predicción conservadora; conexiones Sentinel-6/BepiColombo.
- ESA, 25-03-2025: https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-tested-self-driving-technique-at-mars. Durante sobrevuelo de Marte 12-03-2025, Hera ensayó 20 minutos seguimiento autónomo de rasgos no cartografiados; imagen cada 48 segundos; procesamiento en núcleo separado de computadora principal. Tecnología GMV España/Rumanía. La IPU FPGA adicional todavía no operaba con su software definitivo en esta prueba. No convertir una prueba de seguimiento visual en operación autónoma completa junto a Didymos ni narrar como realizados planes posteriores a 2025.

### Decisiones de redacción

Comparar independencia funcional Apollo, triplicación síncrona Argon-16 y conjunto más respaldo diverso Shuttle. Tratar autonomía en niveles: cálculo, control, planificación y diagnóstico. Último hito de vuelo seleccionado: seguimiento visual de Hera en Marte, marzo 2025; seguimiento de radiación ESA publicado diciembre 2024.

## Ronda 4 — Cierre técnico y unidades

Se abrió NASA, 08-01-2025: https://www.nasa.gov/missions/artemis/clps/nasa-to-test-solution-for-radiation-tolerant-computing-in-space/. Diseño RadPC de Montana State University: procesadores redundantes sobre FPGA, detección de región afectada y recuperación en segundo plano. El texto anuncia el ensayo lunar; el capítulo no atribuye resultados del vuelo a esta fuente. La fecha de actualización de la página en 2026 no se interpreta como fecha de un hito histórico nuevo.

Se consultó nuevamente R-700 con selección sobre DSKY e interfaces. PROG identifica programa; VERB acción; NOUN datos. Tres registros numéricos, relés y segmentos electroluminiscentes, petición desde computadora por parpadeo y secuencia de carga de ángulos. No se reproduce su afirmación general de verbos octales: los códigos se describen como dos cifras y se reserva octal para presentación de palabras.

Cálculos realizados con Python, a partir de las capacidades de R-700:

| Palabras | Bits contados por palabra | Bits totales | Bytes equivalentes | KiB |
| --- | --- | --- | --- | --- |
| 36864 | 15 | 552960 | 69120 | 67,5 |
| 36864 | 16 | 589824 | 73728 | 72 |
| 2048 | 15 | 30720 | 3840 | 3,75 |
| 2048 | 16 | 32768 | 4096 | 4 |

## Cierre editorial

Se completaron cuatro rondas de investigación y una redacción final. La bibliografía del capítulo contiene 16 fuentes efectivamente abiertas. Se abrieron además tres fuentes de contraste conservadas en estas notas: NASA hardware Ch2-5, NASA Apollo 11 Program Alarms y Shteinberg en ruso; no se incluyen en la bibliografía final porque sus hechos pertinentes están respaldados por las fuentes citadas o sus cifras se descartaron.

Se omitieron las cifras soviéticas de RAM/ROM y rendimiento por discrepancias entre ficha inglesa, historia de Shteinberg y NASA. No se reprodujo la afirmación de que Argon-16 nunca falló. Se omitió una revisión específica del programa del módulo de mando al no necesitarse para el alcance Luminary del capítulo. Se evitó presentar al AGC como microprocesador de un solo chip, al conjunto Apollo como triple votante, a Neptun como computador y al panel educativo como simulador validado de vuelo histórico. No hay hechos pendientes necesarios para el capítulo terminado; las omisiones de cifras inciertas son decisiones de precisión solicitadas.

El recorrido histórico finaliza con la prueba de seguimiento visual de Hera en Marte, marzo de 2025. No se narran como realizadas operaciones posteriores en Didymos. Las actividades son originales, con respuestas, y utilizan conversiones explícitas o escenarios señalados como didácticos. No se añadieron imágenes ni se modificaron motores, código, configuración, Git o laboratorios.
