# Notas de investigación · Historia de la computación cuántica

Fecha de consulta: 12 de diciembre de 2026. Criterios editoriales leídos antes de investigar. Investigación directa con search y fetch, sin navegador ni delegaciones. Se prepararán exclusivamente los tres archivos asignados.

## Ronda 1 · Fundamentos y resultados de 2026

- Benioff, The computer as a physical system, mayo de 1980. URL abierta: https://link.springer.com/article/10.1007/BF01011339. La ficha y el resumen son públicos; el texto íntegro está bajo suscripción. El resumen documenta un modelo microscópico Hamiltoniano de una máquina de Turing y estados correspondientes a pasos de cálculo. Usar solamente ese aporte, corroborado por la introducción abierta de Shor. No afirmar lectura íntegra de Benioff ni atribuirle una ventaja cuántica.
- Feynman, Simulating Physics with Computers, revista de 1982, manuscrito recibido el 7 de mayo de 1981. PDF íntegro abierto por fetch: https://s2.smu.edu/~mitch/class/5395/papers/feynman-quantum-1981.pdf. Argumenta el costo de representar sistemas cuánticos generales y propone simuladores físicos cuánticos. Distinguir conferencia/manuscrito de publicación; no decir que todo sistema cuántico es intratable clásicamente.
- Deutsch, Quantum Theory, the Church-Turing Principle and the Universal Quantum Computer, 8 de julio de 1985. PDF abierto: https://www.cs.princeton.edu/courses/archive/fall04/cos576/papers/deutsch85.pdf. Modelo universal programable; preparación y medición son asimétricas. Su resumen aclara que no obtiene funciones no recursivas. Interpretaciones filosóficas no se incorporarán como consenso.
- Shor, Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer. Texto abierto: https://arxiv.org/html/quant-ph/9508027. La cabecera identifica la versión preliminar en FOCS, 20–22 de noviembre de 1994; la versión arXiv corresponde a 1995. Tiempo polinómico en el tamaño de entrada, no en el valor del entero. Introducción documenta aportes distintos de Benioff, Feynman y Deutsch, y la inspiración del algoritmo de Simon. Secciones 1–2 explican interferencia, amplitudes, medición y puertas; las afirmaciones técnicas se restringen a esos mecanismos.
- Grover, A fast quantum mechanical algorithm for database search, arXiv 29 de mayo de 1996; versión del trabajo de STOC 1996. PDF abierto: https://arxiv.org/pdf/quant-ph/9605043. Búsqueda sin estructura en modelo de oráculo: orden raíz de N consultas; el costo de construir el oráculo no desaparece. No convertirlo en aceleración exponencial general ni en solución polinómica de NP-completos.
- Shor, Scheme for reducing decoherence in quantum computer memory, octubre de 1995. PDF íntegro abierto: https://www.cs.miami.edu/~burt/learning/Csc670.052/pR2493_1.pdf. Codifica un qubit en nueve y corrige un error de un qubit bajo el modelo especificado. Ancillas revelan el error sin medir el estado lógico. Señala el costo adicional de qubits y de operaciones imperfectas.
- Bluvstein y colaboradores, A fault-tolerant neutral-atom architecture for universal quantum computation. Texto actualizado abierto: https://www.nature.com/articles/s41586-025-09848-5. Volumen 649, páginas 39–46, año del volumen 2026; verificar fecha de publicación online antes de fechar el hito. Hasta 448 átomos, corrección repetida, puertas lógicas, reinicialización/reutilización; factor 2,14(13) bajo umbral en un circuito de caracterización de cuatro rondas. Existe corrección editorial del 19 de enero de 2026. Evitar trasladar un resultado concreto a toda la arquitectura o a cualquier cálculo.
- Butt, Pogorelov y colaboradores, Demonstration of measurement-free universal logical quantum computation. Texto abierto: https://www.nature.com/articles/s41467-026-68533-x. Nature Communications 17, 995, 2026; verificar fecha exacta. Procesador de 16 iones de calcio, Grover con tres qubits lógicos codificados en ocho qubits físicos, búsqueda de dos elementos entre ocho. Código detector de errores [[8,3,2]]. Sin mediciones intermedias, sí lectura final y postselección. Algunas fidelidades lógicas no superan la puerta física; no afirmar ventaja computacional ni corrección completa por el mero uso de qubits lógicos.

## Decisiones editoriales iniciales

Explicar aceleración dependiente del problema, no computación de todas las respuestas simultáneamente accesibles. Separar diseño, publicación y experimento. Dar definición de qubit físico/lógico, entrelazamiento, puerta, medición y corrección de errores. No incluir anuncios futuros comerciales. Se mantendrá una cronología citada, glosario y actividades con respuestas.

## Pendiente al cerrar la ronda 1

Contrastar plataformas físicas; localizar puerta experimental temprana y factorización de 2001; documentar prueba exacta de ventaja y una actualización clásica; abrir el resultado bajo umbral de Google y una fuente NIST. Verificar metadatos y postselección de los artículos de 2026.

## Ronda 2 · Realización física, ventaja y estándares

### Puertas y algoritmo experimental

PDF abierto del NIST: https://tf.nist.gov/general/pdf/140.pdf. Monroe, Meekhof, King, Itano y Wineland, Demonstration of a Fundamental Quantum Logic Gate, diciembre de 1995. La puerta CNOT utiliza dos grados de libertad de un solo ion de berilio: estados internos y vibración. No fueron dos iones. Sigue la propuesta de Cirac y Zoller, citada explícitamente. La prueba mide tabla de poblaciones y dinámica condicional coherente; no reconstruye la matriz completa. Evitar convertir su prioridad declarada en primera computadora universal.

Vandersypen, Steffen, Breyta, Yannoni, Sherwood y Chuang, Nature 414, 883–887, diciembre de 2001. Texto abierto: https://arxiv.org/pdf/quant-ph/0112176. Factorización de 15 con siete espines nucleares en una molécula, colaboración IBM–Stanford. Circuito adaptado a esa instancia, muestra líquida de conjuntos moleculares y estado efectivo altamente mixto que permanece separable. No demuestra ventaja frente a ordenadores clásicos ni escalabilidad. No repetir la frase histórica de la introducción que llama exponenciales a los mejores algoritmos clásicos sin matizar: el capítulo usará la comparación polinómico frente a mejor algoritmo clásico conocido sin prueba de imposibilidad clásica.

### Requisitos y plataformas

DiVincenzo, The Physical Implementation of Quantum Computation, preprint 25 de febrero de 2000, versión consultada 13 de abril. Texto abierto: https://arxiv.org/pdf/quant-ph/0002077. Cinco requisitos: qubits caracterizados y escalables, inicialización, coherencia suficiente, puertas universales, medición selectiva. Contiene definición de entrelazamiento y ejemplos de iones, átomos neutros, fotones, espines en puntos cuánticos/impurezas y circuitos superconductores. Usar sus requisitos como historia, no trasladar sus predicciones o cifras de umbral de 2000 al estado actual.

### Pruebas de ventaja y competidor clásico

Arute y colaboradores, Quantum supremacy using a programmable superconducting processor, 23 de octubre de 2019. Texto abierto: https://www.nature.com/articles/s41586-019-1666-5. Sycamore: 54 qubits diseñados, 53 utilizados por uno inoperante. Tarea de muestreo de circuitos pseudoaleatorios, un millón de muestras en unos 200 segundos. Los 10.000 años clásicos eran una estimación del equipo, no una medición ni cota matemática universal. XEB compara probabilidades de cadenas con cálculo ideal; las mayores instancias requieren inferencia mediante circuitos simplificados. Temperatura por debajo de 20 mK para ese aparato.

Pan, Chen y Zhang, Solving the sampling problem of the Sycamore quantum circuits. Preprint 4 de noviembre de 2021; versión y publicación PRL 129, 090502, de 2022. Texto abierto: https://arxiv.org/pdf/2111.03011. Para 53 qubits y 20 ciclos generaron un millón de muestras no correlacionadas aproximadas con fidelidad estimada 0,0037 en unas 15 horas usando 512 GPU. El experimento original tenía fidelidad aproximada 0,002. El tiempo de decenas de segundos en supercomputador de exaFLOPS es sólo proyección, no ejecución; no usarlo como hecho medido. La mejora documenta que el patrón de comparación clásica cambia.

Madsen y colaboradores, Borealis, 1 de junio de 2022. Texto completo abierto: https://www.nature.com/articles/s41586-022-04725-x. Equipo de Xanadu con participación NIST. Muestreo gaussiano de bosones en 216 modos ópticos comprimidos, una muestra en 36 microsegundos. Más de 9.000 años por muestra corresponde a estimación de métodos clásicos exactos de entonces. No equivale a 216 qubits lógicos; tampoco a computador universal de puertas. Validación con probabilidades en regímenes pequeños, pruebas de entropía cruzada, comparación de hipótesis y correlaciones en régimen grande. No extender ese test a toda aplicación ni afirmar que excluye todos los métodos aproximados futuros.

### Memoria lógica y criptografía

Google Quantum AI y colaboradores, Quantum error correction below the surface code threshold, online 9 de diciembre de 2024; volumen Nature 638 de 2025. Texto actualizado abierto: https://www.nature.com/articles/s41586-024-08449-y. Willow: memoria de distancia 7 con 101 qubits utilizados, 49 de datos, 48 de medición y 4 de eliminación de fugas. Error lógico 0,143 % ± 0,003 puntos porcentuales por ciclo; factor de reducción 2,14 ± 0,02 al aumentar distancia en dos. Vida lógica 291 ± 6 microsegundos, factor 2,4 ± 0,3 respecto al mejor qubit físico según su protocolo. Es una memoria, no ejecución de Shor a escala. La página anuncia corrección de autores del 28 de abril de 2026: revisar su alcance.

NIST, 13 de agosto de 2024. Página íntegra abierta: https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards. FIPS 203 ML-KEM (encapsulación de claves), FIPS 204 ML-DSA y FIPS 205 SLH-DSA (firmas). Actualizada el 29 de agosto de 2025. No trasladar la predicción temporal de terceros que aparece en la nota. Criptografía poscuántica se implementa en sistemas clásicos, distinta de criptografía cuántica.

## Pendiente al cerrar la ronda 2

Hay 16 fuentes abiertas pertinentes, con acceso público al resumen y ficha de Benioff y texto completo de las otras. Antes de redactar: confirmar fechas online de Bluvstein y Butt, detallar postselección y verificar alcance de correcciones de Nature; comprobar si hay un resultado posterior de 2026 apropiado para cerrar la cronología sin añadir un catálogo de anuncios.

## Ronda 3 · Comprobaciones de fechas y resultados recientes

Butt y colaboradores se publicó el 26 de enero de 2026. La lectura dirigida verificó que la probabilidad experimental de obtener una de las dos soluciones de Grover fue 0,40 ± 0,04, inferior al 0,46 de la estrategia clásica de una consulta más adivinación que emplean como referencia. Las mejoras a 0,52 y 0,67 son simuladas. No citar esas proyecciones como experimento. El algoritmo con qubits físicos consiguió 0,76 ± 0,02, mejor que la implementación lógica. La detección usa postselección final; algunas tomografías aceptan sólo el 10 % de los ensayos. Estos límites son parte central de su lectura histórica.

Bluvstein y colaboradores se publicó online el 10 de noviembre de 2025, aunque el volumen es de 2026. La corrección editorial del 19 de enero de 2026, abierta en https://www.nature.com/articles/s41586-026-10108-3, corrige una etiqueta de figura: correlated decoding, no corrected decoding. La tasa bajo umbral corresponde a un circuito definido; algunos otros resultados emplean postselección, por lo que no se trasladarán cifras de un protocolo a otro.

La corrección de Willow, abierta en https://www.nature.com/articles/s41586-026-10559-8, cambia etiquetas y leyenda de la figura 3a, relativas al código de repetición. No cambia las métricas de memoria de código de superficie utilizadas en el capítulo. Se citará la página original actualizada, sin convertir una corrección editorial en nuevo resultado experimental.

Se abrió una retrospectiva de Paul Benioff en Argonne: https://www.phy.anl.gov/theory/workshops/qc2016/talks/qc2016_benioff.pdf. Confirma que su modelo inicial describe computación con dinámica reversible y reproduce la ficha de mayo de 1980. Es una charla de 2016, no el artículo original completo. Sus comentarios informales sobre D-Wave y paralelismo no se incorporarán.

Se abrieron también candidatos de 2026 para decidir el cierre: https://www.nature.com/articles/s41586-026-10759-2 (Sivak y colaboradores, control por aprendizaje por refuerzo; resultado experimental específico de estabilización frente a deriva inyectada, la escalabilidad grande se simula); https://www.nature.com/articles/s41586-026-10628-y (Paetznick y colaboradores, 10 de junio de 2026, resumen público, texto bajo suscripción, mejoras 11–800 respecto a distintos circuitos físicos con detección y postselección). No se incluirán como récords generales ni es necesario acumularlos en el artículo.

Noticia de Phys.org abierta: https://phys.org/news/2026-11-qubit-lifetime-error-syndrome.html, 29 de noviembre de 2026. Sirvió para localizar fuentes primarias de corrección autónoma, no para sustituirlas ni citar el resumen generado automáticamente. Artículos enlazados: https://www.nature.com/articles/s41567-026-03528-5 y https://www.nature.com/articles/s41567-026-03493-z.

MIT News abierto: https://news.mit.edu/2026/new-protocol-purifies-qubits-to-preserve-their-fragile-states-1209, 9 de diciembre de 2026. Documenta una prueba de amplificación de pureza con hasta cinco preparaciones de un estado de dos qubits en procesadores IBM Marrakesh y Boston de 156 qubits, y mejora de fidelidad de hasta unos diez puntos porcentuales. Fuente primaria enlazada: https://doi.org/10.1103/xk9x-3741. No repetir el párrafo divulgativo que sugiere que un qubit guarda muchos valores accesibles ni que desaparecen todos los obstáculos salvo el ruido. Distinguir preparación múltiple de clonación de un estado desconocido, y purificación de estados de memoria lógica tolerante a fallos.

## Ronda 4 · Cierre previsto

Última búsqueda dirigida al artículo de amplificación de pureza y lectura de primarios recientes. Después se redactará en una sola pasada. No se hará un catálogo exhaustivo de anuncios ni predicciones comerciales.

## Cierre de la ronda 4 y decisiones finales

El primario de Li y colaboradores se abrió con éxito en https://doi.org/10.1103/xk9x-3741. La ficha pública de PRX Quantum 7, 043047 identifica publicación el 9 de diciembre de 2026, recepción el 29 de abril de 2026 y aceptación el 2 de noviembre de 2026. El resumen y la explicación de los autores documentan optimalidad bajo ruido estocástico sin sesgo, implementaciones exactas y aproximadas y experimentos superconductores de tamaño finito. El capítulo sólo usa esos hechos, sin superlativos de prioridad.

Se abrió también el texto https://arxiv.org/html/2409.18167v4. La versión del 24 de agosto de 2026 describe experimentos de preparación de estados de dos qubits en IBM Marrakesh, con ruido despolarizante emulado y resultados combinados clásicamente para evitar control intermedio complejo. Esta versión no coincide necesariamente en todos sus detalles con la publicación final de diciembre. El capítulo omite por ello las cifras de cinco copias, Boston y diez puntos porcentuales de MIT News: no mezcla versiones.

Se abrió https://www.nature.com/articles/s41567-026-03528-5, Lida Sun y colaboradores, publicado el 16 de noviembre de 2026. Sólo el resumen es público: protocolo autónomo de corrección de pérdida de fotones, código binomial en modo bosónico, tiempo de coherencia lógico 1,04 veces el mejor qubit físico de ese aparato. No se incluye en el capítulo: el cierre con QPA ya es más reciente y evita sumar un resultado cuyos métodos completos no se pudieron leer.

Se seleccionaron 17 referencias citadas, una más que el rango preferente, para conservar los fundamentos, la diversidad de plataformas y un resultado primario del 9 de diciembre de 2026. Todas las URL de la lista se abrieron con fetch. La ficha/resumen de Benioff es de acceso público; sus afirmaciones se limitan al resumen y se corroboran con Shor. La publicación de QPA se consultó en su resumen público y explicación de autores, junto con el texto de una versión arXiv abierta. Los restantes trabajos citados se consultaron en texto abierto. Las correcciones de Nature y otras fuentes de contraste se conservan en estas notas, sin inflar el número de referencias del capítulo.

## Vacíos y hechos excluidos

No hay vacíos que impidan el alcance editorial entregado. El recorrido es selectivo, no una enumeración de cada publicación de 1980–2026. No se incorporan anuncios de hojas de ruta, fechas de disponibilidad comercial, afirmaciones de supremacía general, predicciones de ataque criptográfico ni métricas sin su prueba y comparación. Se omiten la demostración autónoma de noviembre y los candidatos de junio/julio de 2026 por selección editorial, no porque sus resúmenes respalden los hechos utilizados en el capítulo.

No se obtuvo texto íntegro público del artículo original de Benioff de 1980; el capítulo no atribuye a esa consulta detalles ausentes del resumen. Los resultados y los metadatos posteriores a 2025 usados en el artículo proceden de URL efectivamente abiertas. Las diferencias entre fecha online y año del volumen quedan explícitas. No se reutiliza prosa ni imágenes de las fuentes, ni se enlazan laboratorios como simuladores de hardware cuántico.

## Entregables

- Capítulo: /home/ubuntu/computo/contenidos/historia-computacion-cuantica.md.
- Lista JSON de fuentes citadas: /home/ubuntu/computo/referencias/historia-computacion-cuantica.json.
- Estas notas: /home/ubuntu/computo/investigacion/historia-computacion-cuantica.md.

Investigación cerrada tras cuatro rondas; redacción final en una sola pasada. Se respetaron los caminos exclusivos, sin navegador compartido, delegaciones, modificaciones de código, Git, configuración o laboratorios.
