# Notas de investigación: transistores, circuitos integrados y microprocesadores

Consulta editorial: 12 de diciembre de 2026. Alcance: 1947–2025. Se leyeron los criterios-articulos.md antes de investigar. Investigación propia sin navegador y sin subagentes; máximo cuatro rondas. Sólo se escriben los tres archivos asignados.

## Ronda 1: transistor e integración

1. Nobel Prize Outreach — The Nobel Prize in Physics 1956. Abierta con fetch: https://www.nobelprize.org/prizes/physics/1956/summary/
   - Premio compartido por William Bradford Shockley, John Bardeen y Walter Houser Brattain, un tercio cada uno, por investigaciones de semiconductores y descubrimiento del efecto transistor.
   - No se usa la fecha de copyright como fecha de publicación.
2. Nokia Bell Labs — 1956 Nobel Prize in Physics. Abierta: https://www.nokia.com/bell-labs/about/awards/1956-nobel-prize-physics/
   - Contexto: búsqueda de alternativa durable a relés y válvulas bajo dirección de Mervin Kelly.
   - Explicación de dopaje, portadores n y p, contactos puntuales.
   - Precisión pendiente: el relato dice primer funcionamiento el 16 de diciembre, demostración en Nochebuena, pero el pie del cuaderno señala 23 de diciembre. Se contrastará con museo; no trasladar estas fechas como si fueran un solo acontecimiento.
3. Computer History Museum — 1958: All Semiconductor Solid Circuit is Demonstrated. Abierta: https://www.computerhistory.org/siliconengine/all-semiconductor-solid-circuit-is-demonstrated/
   - Kilby, Texas Instruments: oscilador demostrado el 12 de septiembre de 1958 con elementos de germanio y conexiones finas de oro. Anuncio en marzo de 1959; Type 502 comercial en marzo de 1960, con pocas unidades para evaluación. Las conexiones volantes limitaban la producción.
   - Distinguir demostración funcional de solución monolítica fabricable. Evitar afirmar que el prototipo carecía de cables o que 1958 fue la comercialización masiva.
4. Computer History Museum — 1959: Practical Monolithic Integrated Circuit Concept Patented. Abierta: https://www.computerhistory.org/siliconengine/practical-monolithic-integrated-circuit-concept-patented/
   - Noyce propuso interconexiones de aluminio sobre óxido protector usando el proceso planar de Hoerni. Patente presentada en julio de 1959. Equipo Fairchild: circuitos funcionales en mayo de 1960.
   - Aislamiento mediante uniones p-n polarizadas en inversa, método patentado por Kurt Lehovec. Kilby y Noyce: aportes complementarios; no reducir a una competencia con ganador único.
5. Computer History Museum — 1960: Metal Oxide Semiconductor MOS Transistor Demonstrated. Abierta: https://www.computerhistory.org/siliconengine/metal-oxide-semiconductor-mos-transistor-demonstrated/
   - Mohamed M. Atalla y Dawon Kahng lograron un FET de puerta aislada en 1959; el hito de demostración está fechado 1960. Óxido térmico reduce estados superficiales de la interfaz.
   - MOS: metal, óxido y semiconductor. Mercado de transistores MOS en 1964; adopción posterior gradual.
   - Omitir porcentaje de microchips actuales que la página menciona sin fijar el año base. No convertir el título del hito 1960 en fecha del primer dispositivo 1959.

## Vacíos pendientes

Contrastar día de demostración del transistor; familias lógicas, microprocesadores tempranos, ley de Moore, física y calor, memorias, fabricación y un cierre documentado en 2025.

## Ronda 2: fechas, lógica, CPU y memoria

6. Computer History Museum — 1947: Invention of the Point-Contact Transistor. Abierta: https://www.computerhistory.org/siliconengine/invention-of-the-point-contact-transistor/
   - Bardeen: hipótesis de estados superficiales; Brattain: investigación experimental. Shockley organizó el grupo bajo estímulo de Mervin Kelly.
   - Primer amplificador funcional: 16 de diciembre de 1947. Demostración a responsables: 23 de diciembre. Anuncio público: 30 de junio de 1948.
   - Decisión: usar la secuencia del CHM; descartar Nochebuena del relato Bell Labs. No usar cifras de amplificación porque varían entre experimentos y no son necesarias.
7. Computer History Museum — 1963: Standard Logic IC Families Introduced. Abierta: https://www.computerhistory.org/siliconengine/standard-logic-ic-families-introduced/
   - DTL: primeras líneas de gran volumen; Signetics SE100 diseñada en 1962; Fairchild 930 en 1964.
   - James Buie: patente de TTL presentada en 1961. Thomas Longo: familia SUHL, 1963. TI SN5400 en 1964, SN7400 en 1966. No fechar toda TTL sólo en 1963 ni llamar CMOS una ISA.
8. Computer History Museum — 1963: Complementary MOS Circuit Configuration is Invented. Abierta: https://www.computerhistory.org/siliconengine/complementary-mos-circuit-configuration-is-invented/
   - Sah y Wanlass publican configuración complementaria en febrero de 1963; Wanlass patenta. Bajo consumo en reposo ideal, no consumo nulo en todo funcionamiento.
   - RCA: CD4000 en 1968, COSMAC 1802 en 1975; adopción inicial en aplicaciones de baja potencia y posterior mejora de velocidad.
9. Computer History Museum — 1971: Microprocessor Integrates CPU Function onto a Single Chip. Abierta: https://www.computerhistory.org/siliconengine/microprocessor-integrates-cpu-function-onto-a-single-chip/
   - AL-1 de Lee Boysel (1969): sección de CPU de 8 bits. MP944 de Geller y Holt (1970): conjunto de seis chips. No equivalen automáticamente a una CPU monolítica comercial de propósito general.
   - 4004: Hoff y Mazor conciben CPU; Faggin, con Shima, realiza diseño con puerta de silicio. 4 bits, 2300 transistores, MCS-4.
   - 8008 anunciado en 1972, para CTC/Datapoint; TI TMX1795 prototipo no comercializado. 8080 y Motorola 6800 en 1974. No extender capítulo a historia de PC.
10. IBM Heritage — Dynamic random-access memory. Abierta: https://www.ibm.com/history/dram
   - Dennard concibe celda de un transistor y capacitor en 1966, patente concedida 1968; refresco por fuga de carga. Intel 1970: DRAM de 1 kilobit, celda de tres transistores.
   - Omitir publicidad sobre sustitución instantánea de núcleos magnéticos, tamaños máximos actuales, mercado futuro y anécdotas de PC. Usar sólo historia propia y mecanismo de la celda.

## Ronda 3: escalado, mecanismo, ISA y fabricación

11. Intel Virtual Vault — Announcing a New Era of Integrated Electronics. Abierta: https://www.intel.com/content/www/us/en/history/virtual-vault/articles/the-intel-4004.html
   - Contrato Busicom de abril de 1969; propuesta alternativa de cuatro chips; serie terminada a comienzos de 1971. Derechos no exclusivos para aplicaciones distintas de calculadoras renegociados en mayo de 1971.
   - No usar proclamación absoluta de primer microprocesador sin definir categoría ni afirmación de que antes todos los chips eran de lógica especializada.
12. Gordon E. Moore — Cramming more components onto integrated circuits. Artículo primario de Electronics, 19 de abril de 1965, abierto como PDF alojado por Intel: https://download.intel.com/newsroom/2023/manufacturing/moores-law-electronics.pdf
   - Complejidad al mínimo costo por componente: duplicación aproximadamente anual; proyección de 65 000 componentes en 1975. Habla de componentes, no de duplicación universal de velocidad.
   - Examina rendimiento de fabricación y coste por componente. La proyección térmica de 1965 no se presenta como descripción válida de chips modernos.
13. Dennard, Gaensslen, Yu, Rideout, Bassous y LeBlanc — Design of Ion-Implanted MOSFETs with Very Small Physical Dimensions. IEEE Journal of Solid-State Circuits, octubre de 1974; PDF abierto alojado por Stanford: https://web.stanford.edu/class/cs114/readings/dennard.pdf
   - Escalado de dimensiones y tensiones por el mismo factor; aumento de dopaje. Conserva campo; permite reducir potencia por dispositivo y aumentar densidad en el modelo.
   - El propio artículo señala que el comportamiento subumbral no escala como se desea a temperatura ambiente. fetch extrajo el documento completo a fichero pero devolvió sólo parte por tamaño; se leyeron introducción y DEVICE SCALING, suficientes para las afirmaciones usadas.
14. MIT OpenCourseWare — A Student’s Guide to the Digital World, Margaret Chong, curso 6.004, primavera de 2009. Abierta: https://ocw.mit.edu/courses/6-004-computation-structures-spring-2009/8aab78cf087999514dd6e0b73c6ab43e_MIT6_004s09_study_digital_guide.pdf
   - Tensiones continuas y rangos digitales, márgenes de ruido, inversor CMOS, NAND, retardos y biestables. Se revisó parte relevante; extracción completa guardada por fetch aunque retorno truncado.
   - Hay errores tipográficos en el material extraído (inversor con dos casos idénticos; barras Booleanas perdidas). No copiar fórmulas extraídas sin recomponer su lógica.
15. University of California, Berkeley — The RISC-V Instruction Set Manual, Volume I: User-Level ISA, Version 2.1. Autores Waterman, Lee, Patterson, Asanović; 31 de mayo de 2016. Abierta: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2016/Archive/EECS-2016-118.pdf
   - Introducción: ISA evita fijar microarquitectura (microprogramada, en orden, fuera de orden) o tecnología (ASIC, FPGA). Base y extensiones. ABI y entorno de ejecución necesarios además de ISA para ejecutar aplicaciones.
   - Se usa como ejemplo conceptual histórico de 2016, no como manual vigente de 2025 ni descripción actual de mercados de Arm/x86.
16. IEEE IRDS — More Moore, edición 2024. Abierta: https://irds.ieee.org/images/files/pdf/2024/2024IRDS_MM.pdf
   - Coste/área/rendimiento/consumo dependen de reglas de diseño y parásitos. Nodos sin consenso de nomenclatura entre fabricantes; longitud de puerta y paso son métricas distintas.
   - Lentitud de reducción de tensión y capacitancia; resistencia de interconexiones, electromigración y calor. GAA y apilamiento requieren atención térmica.
   - Litografía EUV, integración 3D, chiplets, selección de dados funcionales y rendimiento de fabricación. Separar datos presentes de proyecciones 2029–2039: éstas no se tratarán como acontecimientos.
17. TSMC — 2nm Technology. Abierta: https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_2nm
   - La página consultada afirma que N2 inició producción en volumen en el cuarto trimestre de 2025 y usa transistores nanosheet.
   - Cierre histórico en 2025, atribuido a la empresa. No repetir superlativos ni porcentajes promocionales. Aunque la consulta es de 2026, el hecho descrito es de 2025.

## Ronda 4: comprobaciones finales

18. Computer History Museum — 1965: Moore’s Law Predicts the Future of Integrated Circuits. Abierta: https://www.computerhistory.org/siliconengine/moores-law-predicts-the-future-of-integrated-circuits/

El artículo de 1965 se publicó el 19 de abril y proyectaba duplicación anual. La revisión presentada en IEDM 1975 propuso duplicación cada dos años. La fuente explica que memorias y microprocesadores tienen densidades diferentes. Se cita esta síntesis para cubrir conjuntamente ambas formulaciones; el original de 1965 también fue consultado pero no recibe una definición separada.

19. MIT OpenCourseWare — 8.2.1 Power Dissipation, Computation Structures, primavera de 2017. Abierta: https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/ad62b47339d91756bd662c5b7540a1d0_9M0dd86FUoA.pdf

Explica fuga a través de aislante y conducción subumbral, carga/descarga de capacitancia y potencia proporcional a f C VDD². Las dos transiciones de un ciclo disipan conjuntamente C VDD². Distinguir potencia estática, dinámica y actividad. Evitar describir como dimensión actual universal el óxido antiguo; los materiales y geometrías han cambiado. Las cifras de ejercicios se presentan como casos hipotéticos, no medidas de productos.

20. Intel Newsroom — Intel Marks 50th Anniversary of the Intel 4004, 15 de noviembre de 2021. PDF abierto: https://download.intel.com/newsroom/archive/2025/en-us-2021-11-15-intel-marks-50th-anniversary-of-the-intel-4004.pdf

Documenta debut del 4004 en noviembre de 1971 y proyecto Busicom de cuatro chips. La propia extracción no fija inequívocamente día exacto del anuncio original, aunque conmemora el aniversario el día 15. Decisión: usar noviembre de 1971, no inventar el día a partir del aniversario. No repetir equivalencia publicitaria de potencia con computadora de 1946 porque no especifica prueba.

## Selección para el capítulo y JSON

Se abrieron efectivamente 20 fuentes. El capítulo y el JSON contienen 16 fuentes citadas, con IDs comunes: [1] CHM transistor 1947; [2] Nobel 1956; [3] CHM Kilby; [4] CHM Noyce; [5] CHM MOSFET; [6] MIT guía digital 2009; [7] CHM familias lógicas; [8] CHM CMOS; [9] CHM microprocesadores; [10] IBM DRAM; [11] CHM ley de Moore; [12] Dennard y colaboradores 1974; [13] Berkeley RISC-V 2016; [14] MIT potencia 2017; [15] IEEE IRDS 2024; [16] TSMC N2.

Bell Labs, Intel Virtual Vault, el original de Moore de 1965 y el comunicado Intel de 2021 permanecen como contraste en las notas, sin referencias huérfanas en el artículo. Se omite el proyecto Busicom del texto final para mantener una selección compacta de fuentes; el aporte de Intel y de los cuatro investigadores se documenta con CHM. No se desarrolla RTL/ECL ni la trayectoria comercial de cada procesador: DTL, TTL, NMOS/PMOS y CMOS bastan para explicar las familias sin ampliar el alcance.

## Decisiones de precisión y cierre

La física introductoria se centra en portadores, dopaje y MOSFET. No se equipara un transistor individual con un bit de memoria ni frecuencia con rendimiento. Se distingue CPU monolítica de sección de CPU, conjunto de chips y microcontrolador. ISA y microarquitectura se presentan como niveles distintos; compartir ISA no basta para ejecutar una aplicación sin ABI y entorno compatible. DRAM de Dennard y primera DRAM Intel no se confunden: una celda de un transistor no describe la celda de tres del 1103.

El recorrido termina explícitamente con un hecho de 2025 confirmado por una página corporativa abierta en 2026. No se narran sucesos de 2026 ni se toman las proyecciones IRDS posteriores a 2025 como realizaciones. El nombre de nodo no se trata como una dimensión física única ni como comparación universal entre empresas. Las actividades son originales, con respuestas razonadas; no se enlazan ni modifican laboratorios.

Vacíos pendientes que afecten a la entrega: ninguno. La discrepancia del archivo Bell Labs sobre Nochebuena queda resuelta para la redacción al usar la secuencia documentada por CHM. Los hechos no necesarios o con formulaciones promocionales se han omitido. No se reprodujeron prosa protegida ni imágenes.
