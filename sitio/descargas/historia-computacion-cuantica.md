# Historia de la computación cuántica

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

La computación cuántica nació de una pregunta física: ¿qué cambia en el cálculo cuando la información se almacena y transforma siguiendo las leyes cuánticas? Entre 1980 y 2026, esa pregunta produjo modelos de computadoras, algoritmos y experimentos con circuitos superconductores, átomos, iones y luz. Su historia también incluye el aprendizaje de cómo proteger información que pierde coherencia al interactuar con el entorno. [1] [2] [3] [14] [15]

Una computadora cuántica no acelera todos los programas. La mejora depende del problema, del algoritmo y de los recursos necesarios para ejecutarlo. Factorizar enteros, buscar sin estructura y reproducir una distribución de resultados son tareas diferentes. Sus ventajas requieren comparaciones diferentes. Esta distinción permite entender tanto los avances teóricos como los límites de las demostraciones físicas. [4] [5] [8]

## 1980–1985: convertir una pregunta física en un modelo de computadora

### Benioff: describir el cálculo mediante dinámica cuántica

En mayo de 1980, Paul Benioff publicó un modelo microscópico de una computadora representada por una máquina de Turing. Esta máquina es una descripción abstracta del cálculo: un cabezal lee y modifica símbolos de una cinta siguiendo reglas. Benioff construyó una dinámica cuántica cuyos estados, en determinados instantes, corresponden a los pasos de esa computación. [1]

Su herramienta fue un Hamiltoniano, el objeto matemático que determina la evolución de un sistema físico. El resultado conectó dos descripciones que suelen estudiarse por separado: la ejecución de un algoritmo y el comportamiento de un sistema cuántico. El trabajo mostraba cómo realizar computación mediante esa dinámica; no ofrecía un algoritmo más rápido para factorizar números. Shor reconoció después esta diferencia al explicar los antecedentes de su propio trabajo. [1] [4]

Por eso, asignar a una sola persona la invención de la computadora cuántica oculta aportes distintos. Un modelo físico del cálculo, una propuesta de simulación y una máquina universal programable responden a preguntas relacionadas, pero no idénticas. Tampoco una publicación teórica equivale a construir un aparato. [1] [2] [3]

### Feynman: usar sistemas cuánticos para simular física

Richard Feynman abordó el costo de simular la naturaleza. En un texto recibido en 1981 y publicado en 1982, explicó que describir un sistema cuántico general puede exigir una cantidad de información que crece muy rápidamente con su tamaño. Propuso explorar máquinas formadas por elementos cuánticos para reproducir la evolución de otros sistemas cuánticos. [2]

El punto era el crecimiento de los recursos. Una simulación que funciona para pocos componentes puede necesitar demasiada memoria al aumentar su número. Feynman quería evitar esa expansión y planteó la búsqueda de un simulador cuántico universal. Esta motivación sigue siendo distinta de ejecutar más deprisa cualquier aplicación cotidiana. [2]

La dificultad de representar un estado general tampoco vuelve intratable cada sistema físico. Una simulación concreta puede aprovechar simetrías, aproximaciones o una estructura sencilla. La historia posterior de las comparaciones con algoritmos clásicos muestra por qué importa especificar el sistema y la precisión buscada. [2] [11]

### Deutsch: una máquina cuántica universal y programable

David Deutsch publicó en 1985 un modelo de computadora cuántica universal. Su planteamiento incorporó la programación a una máquina descrita cuánticamente y relacionó la computación con un principio físico de simulación. La cuestión pasó de reproducir un fenómeno particular a estudiar una familia general de cálculos cuánticos. [3]

La universalidad tiene aquí un significado técnico: disponer de operaciones que permitan realizar la computación del modelo. No significa que cualquier problema se resuelva con pocos pasos. El propio artículo distingue sus propiedades cuánticas de la capacidad de calcular funciones no computables por una máquina de Turing. [3]

Los trabajos de Benioff, Feynman y Deutsch establecieron así tres bases complementarias: describir físicamente la computación, investigar la simulación cuántica y formular una computadora programable. Los algoritmos de la década siguiente dieron ejemplos concretos de lo que podía cambiar en la eficiencia. [4]

## Qubits, entrelazamiento, puertas y medición

Un qubit es una unidad de información asociada a dos estados distinguibles, escritos habitualmente como |0⟩ y |1⟩. Puede prepararse en una superposición a|0⟩ + b|1⟩. Los coeficientes a y b son amplitudes; sus módulos al cuadrado determinan las probabilidades de obtener cada resultado al medir en esa base. [4] [8]

La superposición no funciona como una lista de respuestas que podamos leer completa. Una medición de un registro devuelve un resultado y modifica el estado según la medición realizada. Los algoritmos deben transformar las amplitudes para que la lectura revele información útil. Conocer únicamente las probabilidades tampoco describe todo el estado: las fases de las amplitudes influyen en las operaciones posteriores. [3] [4]

### La interferencia hace útil la superposición

Las amplitudes pueden reforzarse o cancelarse. Esa interferencia permite que un algoritmo aumente la probabilidad de ciertos resultados y reduzca la de otros. La explicación de Shor incluye ejemplos en los que estados con las mismas probabilidades iniciales producen salidas diferentes porque sus amplitudes tienen signos distintos. [4]

Una puerta cuántica es una transformación controlada del estado. En el modelo de circuitos, las puertas ideales son unitarias: conservan la normalización de las probabilidades y son reversibles. Un circuito combina puertas sobre pocos qubits, prepara un estado y realiza las mediciones previstas. [4]

La puerta Hadamard, llamada H, transforma |0⟩ en una superposición equilibrada. Aplicar H otra vez devuelve |0⟩. Entre ambas operaciones hay probabilidades equilibradas de lectura, pero medir en ese momento cambia el experimento. La interferencia de la segunda puerta necesita conservar la coherencia de la primera preparación. [5]

### El entrelazamiento pertenece al estado conjunto

Dos qubits están entrelazados cuando su estado conjunto no puede expresarse como el producto de un estado individual para cada uno. La definición exige estudiar el sistema completo. No basta con que dos lecturas tengan el mismo valor: una correlación clásica también puede producir coincidencias. [8]

Una puerta CNOT cambia el qubit objetivo cuando el control está en |1⟩ y lo deja igual cuando está en |0⟩. Si el control se prepara en una superposición y el objetivo en |0⟩, la operación puede generar el estado (|00⟩ + |11⟩)/√2. La medición en esa base produce resultados correlacionados; otras operaciones permiten estudiar las propiedades del estado antes de leerlo. [4] [8]

El entrelazamiento cumple también una función en la protección de información. Los códigos cuánticos distribuyen la información entre componentes físicos para que ciertos errores puedan identificarse sin averiguar el valor del estado protegido. Así, puertas, mediciones y entrelazamiento son parte de la arquitectura de corrección, además de formar parte de los algoritmos. [7] [14]

## 1994–1996: algoritmos con ventajas diferentes

### Shor: encontrar períodos para factorizar

Peter Shor presentó en 1994 algoritmos cuánticos para factorizar enteros y calcular logaritmos discretos. La versión extensa explica que su costo es polinómico en el tamaño de la entrada, por ejemplo, en el número de dígitos del entero. Esa unidad importa: el tamaño del problema no es el valor numérico que queremos factorizar. [4]

La factorización se transforma en una búsqueda de períodos. Se escoge un número adecuado a y se considera la función a elevado a x, tomando el resto módulo N. El circuito cuántico combina exponenciación modular con una transformada de Fourier cuántica. La interferencia concentra información relacionada con el período en los resultados de medición. Un procesamiento clásico posterior intenta obtener los factores. [4] [9]

El algoritmo no descubre los factores simplemente por representar muchos valores de x. Necesita organizar las amplitudes para que una propiedad global, la periodicidad, pueda extraerse. Shor reconoció que el algoritmo de Daniel Simon para un problema de oráculo inspiró este desarrollo. La construcción también depende de operaciones aritméticas reversibles y de comprobaciones clásicas. [4]

La comparación es con los mejores procedimientos clásicos conocidos, no con una prueba de que la factorización jamás tendrá un algoritmo clásico polinómico. El resultado de Shor es una propuesta matemática de eficiencia bajo el modelo cuántico; su ejecución a gran escala exige suficiente memoria protegida y operaciones fiables. [4] [14]

### Grover: una mejora cuadrática en consultas

Lov Grover presentó en 1996 un algoritmo de búsqueda sin estructura. Se dispone de N candidatos y de un procedimiento que reconoce una solución. En el modelo de oráculo, una consulta permite aplicar ese reconocimiento. Para una solución, la búsqueda cuántica necesita del orden de √N consultas, frente al orden de N de la búsqueda clásica general. [5]

El algoritmo comienza con amplitudes equilibradas. Un oráculo cambia la fase de la solución y otra transformación redistribuye las amplitudes. Al repetir estas operaciones un número apropiado de veces, aumenta la probabilidad de medir la solución. Repetir indefinidamente no sirve: la dinámica puede volver a reducir esa probabilidad. [5]

La mejora es cuadrática, no exponencial. Tampoco el modelo hace gratuito preparar los datos o construir el oráculo. Si esas partes resultan costosas, pueden dominar el tiempo total. Una base de datos indexada ofrece además una estructura que cambia la comparación clásica. Grover enseña a distinguir el número de consultas del costo completo de una aplicación. [5] [8]

## 1995–2001: llevar puertas y algoritmos al laboratorio

### Una puerta controlada con un solo ion

En diciembre de 1995, Christopher Monroe, David Meekhof, Brian King, Wayne Itano y David Wineland publicaron en el NIST una demostración de una puerta CNOT. Siguiendo una propuesta de Ignacio Cirac y Peter Zoller, utilizaron los estados internos y la vibración de un ion de berilio atrapado. Los dos qubits correspondían a dos grados de libertad de ese mismo ion, no a dos iones diferentes. [6]

Pulsos láser controlaban transiciones entre los estados. El equipo comprobó la tabla de poblaciones de la puerta y su dinámica condicional coherente. También identificó errores de preparación, lectura y decoherencia. Era una prueba de componentes necesarios para calcular, todavía con un registro mínimo. [6]

La demostración ilustra cómo se conectan teoría y aparato: una operación matemática debe convertirse en interacciones físicas controladas. La precisión de un pulso, el calentamiento del movimiento y las fluctuaciones externas pasan a formar parte del problema computacional. [6]

### Los requisitos de una computadora física

En 2000, David DiVincenzo reunió cinco requisitos para la realización física de la computación cuántica. Incluyen qubits bien caracterizados en un sistema escalable, inicialización y coherencia suficiente. También requieren un conjunto universal de puertas y la posibilidad de medir qubits de manera adecuada. [8]

Contar componentes satisface sólo una parte de esos requisitos. Un dispositivo puede tener numerosos qubits y pocas operaciones fiables antes de acumular errores. La conectividad entre componentes determina qué puertas se ejecutan directamente y cuáles necesitan operaciones adicionales. La inicialización cobra otra función cuando la corrección requiere un suministro de qubits auxiliares preparados. [8]

### Factorizar 15 con resonancia magnética nuclear

En diciembre de 2001, Lieven Vandersypen y colaboradores de IBM y Stanford publicaron una realización de la factorización de 15 mediante Shor. Utilizaron siete espines nucleares de una molécula, manipulados con resonancia magnética nuclear en una muestra líquida. El circuito se simplificó para esa instancia concreta. [9]

La lectura procedía de un conjunto de moléculas y no de un único registro medido como en otros dispositivos. La preparación produjo un estado efectivo muy mixto que, según el artículo, permanecía separable durante las transformaciones. El interés del experimento estaba en controlar una secuencia compleja y modelar la decoherencia. Factorizar 15 así no proporcionaba una ventaja práctica frente al cálculo clásico ni demostraba que esa técnica pudiera escalar sin cambios. [9]

## Plataformas físicas: distintas maneras de controlar información

El qubit es una descripción lógica que admite realizaciones diferentes. Un átomo ofrece niveles internos; un circuito fabricado puede tener niveles de energía cuánticos. Los espines de partículas y los estados de la luz aportan otras posibilidades. Cada elección cambia los métodos de control, lectura y aislamiento. [8]

| Plataforma | Cómo representa o procesa información | Control y lectura | Ejemplo y límite histórico |
| --- | --- | --- | --- |
| Iones atrapados | Niveles internos de partículas cargadas; el movimiento puede mediar interacciones | Campos de confinamiento, pulsos láser y lectura óptica | La CNOT de 1995 usó un ion; en 2026 se ejecutó un circuito con qubits lógicos y auxiliares. [6] [16] |
| Circuitos superconductores | Niveles de energía de circuitos, como los transmones | Pulsos de microondas, acopladores y resonadores de lectura | Sycamore estudió muestreo; Willow estudió memoria corregida. Son pruebas distintas. [10] [14] |
| Átomos neutros | Niveles internos de átomos retenidos en trampas ópticas | Pinzas ópticas, desplazamiento de átomos, láseres y excitación a estados de Rydberg | Una arquitectura publicada en 2025 combinó corrección, operaciones lógicas y reutilización. [15] |
| Fotónica | Estados de luz y modos ópticos; ciertos experimentos trabajan con variables que no son qubits de dos niveles | Interferómetros, cambios de fase y detectores de fotones | Borealis realizó muestreo gaussiano de bosones; sus modos no eran qubits lógicos. [12] |
| Espines nucleares | Estados de espín de núcleos en moléculas | Pulsos de radiofrecuencia y resonancia magnética nuclear | La factorización de 2001 mostró control de una instancia pequeña con lectura de conjunto. [9] |

Estas categorías no constituyen una clasificación por rendimiento. La calidad de las puertas, las pérdidas, la preparación y el protocolo de lectura deben compararse junto con el número de componentes. Incluso dentro de una plataforma, distintos aparatos pueden perseguir objetivos diferentes. [8] [14] [15]

## 2019–2022: experimentos de ventaja computacional

### Sycamore y el muestreo de circuitos aleatorios

En octubre de 2019, Frank Arute y colaboradores publicaron un experimento con Sycamore, desarrollado por Google y sus colaboradores. El chip contenía 54 qubits superconductores, de los cuales se utilizaron 53. La tarea consistía en muestrear la distribución de salida de circuitos pseudoaleatorios. [10]

El equipo obtuvo un millón de muestras de una instancia en unos 200 segundos. Estimó que la tarea equivalente requeriría aproximadamente 10.000 años con su comparación clásica de entonces. El primer tiempo era experimental; el segundo era una estimación dependiente del método clásico y de los recursos considerados. [10]

Para validar las salidas utilizaron pruebas de entropía cruzada, o XEB. Estas relacionan las cadenas medidas con sus probabilidades ideales calculadas clásicamente. En las mayores instancias, la dificultad de calcular todas esas probabilidades exigió apoyarse en circuitos simplificados y estimaciones del comportamiento del dispositivo. El resultado correspondía a un experimento de muestreo, no a ejecutar Shor ni a resolver un problema industrial general. [10]

### La comparación clásica siguió avanzando

En un trabajo publicado en 2022, Feng Pan, Keyang Chen y Pan Zhang emplearon redes de tensores para simular los circuitos de Sycamore. Generaron un millón de muestras aproximadas no correlacionadas para un circuito de 53 qubits y 20 ciclos. La ejecución tardó unas 15 horas en un conjunto de 512 GPU. [11]

Su fidelidad estimada era aproximadamente 0,0037, frente a alrededor de 0,002 en la prueba cuántica original. Estas cifras describen la cercanía a la distribución ideal bajo el modelo usado. La comparación es entre muestreadores imperfectos, no entre una salida cuántica exacta y una simulación obligatoriamente exacta. [11]

El avance clásico cambió la lectura de la estimación de 10.000 años. También mostró que una prueba de ventaja debe especificar distribución, precisión, independencia de las muestras y recursos. La rapidez frente a los métodos conocidos en una fecha no constituye una cota demostrada para todo algoritmo clásico posible. [11]

### Borealis: una prueba fotónica diferente

En junio de 2022, Lars Madsen y colaboradores de Xanadu, con participación del NIST, publicaron el experimento Borealis. Realizaron muestreo gaussiano de bosones en 216 modos de luz comprimida. El aparato combinaba interferencia entre pulsos y detección del número de fotones. [12]

Una muestra se obtenía en 36 microsegundos. Los autores estimaron más de 9.000 años para producir una muestra mediante los mejores métodos clásicos exactos que consideraron. Esa comparación no evaluaba todos los métodos aproximados posibles. El artículo contrastó las salidas con varias hipótesis clásicas y examinó probabilidades y correlaciones en regímenes accesibles a la validación. [12]

Borealis era programable dentro de su arquitectura de muestreo, pero no realizaba un conjunto universal de puertas sobre qubits lógicos. Los 216 modos tampoco equivalían a 216 qubits protegidos. Las pruebas fotónicas y superconductoras ampliaron la experimentación sobre ventaja, manteniendo preguntas diferentes sobre utilidad y verificación. [10] [12]

## Corrección de errores: del qubit físico al lógico

### Proteger sin leer el estado almacenado

Un qubit físico es el componente que se controla directamente. Un qubit lógico es información codificada en un espacio de estados de varios componentes físicos, o mediante otra codificación protegida. Su fiabilidad depende del código, de las operaciones y de cómo se detectan o corrigen los errores. El nombre lógico no garantiza por sí mismo un rendimiento mejor. [7] [14] [16]

En 1995, Shor propuso un código que distribuía un qubit entre nueve qubits físicos y permitía recuperar el estado ante un error de un qubit bajo las condiciones estudiadas. La redundancia cuántica no consiste en copiar el estado desconocido nueve veces. La información se almacena en relaciones entre los componentes codificados. [7]

Los qubits auxiliares, llamados ancillas, permiten obtener un síndrome: información sobre qué error pudo ocurrir. Se miden esas relaciones sin revelar el valor lógico que se desea conservar. La corrección también introduce errores, porque necesita puertas, lecturas y reinicialización imperfectas. Su beneficio depende de que compense ese costo. [7] [8]

La tolerancia a fallos añade una exigencia: un fallo local durante las operaciones debe mantenerse controlado, sin propagarse de una manera que el código no pueda manejar. Una memoria que conserva un estado y un conjunto de puertas lógicas fiables son piezas relacionadas, pero ambas deben demostrarse. [8] [16]

### Willow: menos error al aumentar la protección

Google Quantum AI y sus colaboradores publicaron online en diciembre de 2024 un resultado de memoria cuántica con Willow. El artículo apareció en un volumen de Nature de 2025. Utilizaron códigos de superficie, en los que mediciones repetidas de relaciones entre qubits permiten interpretar los errores. [14]

El resultado de mayor distancia empleó 101 qubits, incluidos componentes de datos, medición y eliminación de fugas hacia otros niveles físicos. El error lógico fue del 0,143 % por ciclo de corrección, con una incertidumbre de 0,003 puntos porcentuales. La tasa disminuyó por un factor de 2,14 ± 0,02 al aumentar la distancia del código en dos unidades. [14]

La distancia indica la capacidad del código para distinguir y manejar errores. Operar bajo umbral significa que, dentro del régimen considerado, añadir protección reduce el error lógico. Si los componentes físicos y las operaciones son demasiado ruidosos, sumar qubits puede empeorar el resultado. [14]

La memoria lógica también superó la vida del mejor qubit físico del aparato según el protocolo del estudio. El hito fue la protección y conservación de información. Una computadora capaz de ejecutar algoritmos largos necesita además puertas lógicas, recursos auxiliares y control sostenido. [14] [16]

### Átomos neutros y operaciones lógicas

En noviembre de 2025, Dolev Bluvstein, Alexandra Geim y colaboradores publicaron una arquitectura con hasta 448 átomos neutros. Participaron Harvard, MIT y otras instituciones, junto con colaboradores de QuEra y del NIST. El trabajo estudió corrección repetida, entrelazamiento lógico y operaciones necesarias para una arquitectura universal. Su volumen de revista está fechado en 2026. [15]

El aparato separaba zonas de almacenamiento, interacción y lectura. Los átomos podían desplazarse y reutilizarse durante los circuitos. Esta organización conecta la calidad de las operaciones con la retirada de errores y la preparación de recursos nuevos. Algunos protocolos empleaban postselección, es decir, descartaban ensayos según señales de error; su rendimiento debe leerse junto con esa selección. [15]

## 2026: algoritmos codificados y supresión del ruido

### Grover con qubits lógicos y sin mediciones intermedias

En enero de 2026, Friederike Butt, Ivan Pogorelov y colaboradores publicaron una realización de Grover con tres qubits lógicos codificados en ocho qubits físicos. El procesador de iones disponía también de componentes auxiliares. El código detectaba errores y el circuito sustituía mediciones intermedias y respuestas clásicas por operaciones coherentes; seguía existiendo lectura final. [16]

La búsqueda marcaba dos soluciones entre ocho candidatos. La probabilidad experimental total de obtener una solución fue 0,40 ± 0,04. La estrategia clásica de referencia del artículo, con una consulta seguida de una adivinación, alcanzaba aproximadamente 0,46. Las mejoras que los autores estudiaron mediante simulación no fueron el resultado medido. [16]

El aporte estaba en implementar operaciones lógicas universales y un algoritmo pequeño con un diseño tolerante a fallos. La detección y postselección final formaban parte de la evaluación. El experimento muestra por qué ejecutar un algoritmo sobre qubits lógicos y demostrar ventaja computacional son logros separados. [16]

### Amplificación de pureza: mejorar estados antes de reutilizarlos

El 9 de diciembre de 2026, Zhaoyi Li, Honghao Fu, Takuya Isogawa, Caio Silva e Isaac Chuang publicaron un trabajo sobre amplificación de pureza cuántica, o QPA. Estudiaron cómo transformar varias preparaciones ruidosas de un estado en una salida de mayor fidelidad que pueda reutilizarse en otra computación. [17]

Su contribución combina resultados matemáticos de optimalidad bajo modelos especificados de ruido con implementaciones de circuitos y pruebas finitas en procesadores superconductores. Preparar varias entradas mediante un procedimiento repetible es diferente de clonar un estado desconocido que sólo se recibe una vez. El número de preparaciones y las operaciones adicionales forman parte del costo. [17]

La publicación amplía las herramientas de supresión de ruido, pero no es una demostración de ventaja computacional ni una computadora universal tolerante a fallos. Este recorrido llega hasta ese resultado documentado de diciembre de 2026. Los hitos experimentales conservan su significado cuando se identifica qué operación realizaron y cómo se evaluó su rendimiento. [17]

## Una consecuencia práctica: criptografía poscuántica

El algoritmo de Shor afecta a sistemas cuya seguridad depende de la dificultad de factorizar o calcular logaritmos discretos. Su impacto no implica que todos los métodos criptográficos tengan la misma vulnerabilidad. La preparación de defensas puede avanzar antes de disponer de una computadora que ejecute el ataque a la escala necesaria. [4] [13]

En agosto de 2024, el NIST publicó los primeros tres estándares finalizados de su proyecto de criptografía poscuántica. ML-KEM se utiliza para encapsular claves. ML-DSA y SLH-DSA proporcionan firmas digitales. Se diseñaron para resistir ataques clásicos y cuánticos conocidos y pueden implementarse en computadoras clásicas. [13]

Poscuántico describe aquí el modelo de amenaza, no el hardware requerido. La normalización tampoco fija una fecha para la disponibilidad comercial de máquinas cuánticas avanzadas. Es una respuesta de ingeniería de seguridad a un riesgo derivado de algoritmos conocidos. [13]

## Cronología de modelos, algoritmos y demostraciones

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| Mayo de 1980 | Benioff publica un modelo Hamiltoniano de una máquina de Turing. [1] | Descripción física del cálculo; no una demostración de aceleración algorítmica. |
| 1981–1982 | Feynman plantea la simulación cuántica; el artículo se publica en 1982. [2] | El costo de representar sistemas generales motiva otro tipo de simulador. |
| Julio de 1985 | Deutsch publica su computadora cuántica universal. [3] | Formaliza un modelo programable, sin prometer rapidez para todo problema. |
| 1994 | Shor presenta algoritmos para factorización y logaritmos discretos. [4] | Costo polinómico en el tamaño de entrada bajo el modelo cuántico. |
| Octubre de 1995 | Shor publica su código de protección con nueve qubits. [7] | Propone recuperar un estado ante un error de un componente. |
| Diciembre de 1995 | El NIST demuestra una puerta CNOT con un ion. [6] | Los qubits utilizan estados internos y movimiento del mismo ion. |
| Mayo de 1996 | Grover presenta su algoritmo de búsqueda sin estructura. [5] | Mejora cuadrática en consultas para el problema de oráculo. |
| 2000 | DiVincenzo expone requisitos de realización física. [8] | Integra escalabilidad, preparación, coherencia, puertas y lectura. |
| Diciembre de 2001 | Vandersypen y colaboradores realizan Shor para factorizar 15. [9] | Experimento de siete espines nucleares, adaptado a una instancia pequeña. |
| Octubre de 2019 | Se publica el muestreo con Sycamore. [10] | Tiempo cuántico medido y costo clásico estimado para una prueba concreta. |
| Junio de 2022 | Borealis demuestra muestreo gaussiano de bosones programable. [12] | Ventaja atribuida a una tarea fotónica, no a computación universal protegida. |
| 2022 | Pan, Chen y Zhang publican una simulación clásica de los circuitos de Sycamore. [11] | La mejora de métodos clásicos modifica la comparación original. |
| Agosto de 2024 | El NIST finaliza ML-KEM, ML-DSA y SLH-DSA. [13] | Estándares de seguridad poscuántica para sistemas clásicos. |
| Diciembre de 2024 | Se publica online la memoria bajo umbral con Willow. [14] | El volumen es de 2025; la protección reduce el error al aumentar la distancia. |
| Noviembre de 2025 | Se publica una arquitectura lógica con átomos neutros. [15] | El volumen es de 2026; combina corrección, operaciones y reutilización. |
| Enero de 2026 | Se publica Grover sobre tres qubits lógicos sin mediciones intermedias. [16] | La prueba detecta errores; su resultado medido no supera la referencia clásica elegida. |
| Diciembre de 2026 | Li y colaboradores publican resultados sobre amplificación de pureza. [17] | Teoría e implementaciones finitas para mejorar estados ruidosos reutilizables. |

## Glosario breve

- **Qubit:** información cuántica asociada a dos estados de base; admite superposiciones con amplitudes complejas. [8]
- **Amplitud y fase:** cantidades que determinan probabilidades e interferencia durante la evolución del estado. [4]
- **Entrelazamiento:** propiedad de un estado conjunto que no se descompone en estados individuales independientes. [8]
- **Puerta cuántica:** transformación controlada; las puertas ideales del modelo de circuitos son unitarias. [4]
- **Decoherencia:** pérdida de coherencia del sistema de interés por su interacción con el entorno. [7] [8]
- **Qubit lógico:** información codificada mediante un esquema de protección; debe evaluarse con su código y protocolo. [14] [16]
- **Síndrome:** información que permite inferir errores sin medir directamente el valor lógico protegido. [7]
- **Tolerancia a fallos:** diseño que mantiene controlada la propagación de fallos durante las operaciones. [16]
- **Postselección:** conservación de ensayos que satisfacen un criterio, descartando otros; modifica el rendimiento condicionado y el costo. [15] [16]
- **Ventaja computacional:** rendimiento superior para una tarea definida frente a una comparación clásica especificada, con precisión y recursos comparables. [10] [11] [12]

## Actividades con respuestas

### 1. Separar contribuciones históricas

**Actividad:** Asigna a Benioff, Feynman y Deutsch estas contribuciones: modelo físico de una máquina de Turing, simulación de física cuántica y computadora cuántica universal programable. Explica por qué no representan tres aparatos terminados.

**Respuesta:** Benioff corresponde al modelo físico; Feynman, a la simulación; Deutsch, a la máquina universal. Sus publicaciones formulan modelos y propuestas. Una realización experimental exige componentes, control y medición, como muestra la prueba posterior del NIST. [1] [2] [3] [6]

### 2. Superposición frente a una lectura intermedia

**Actividad:** Un qubit empieza en |0⟩ y recibe H seguida de H. Compara el resultado ideal con otro experimento en el que se mide en la base |0⟩, |1⟩ entre ambas puertas.

**Respuesta:** Sin la medición intermedia, H aplicada dos veces devuelve |0⟩. Con la medición, la primera superposición se convierte en el estado observado. La segunda H produce probabilidades equilibradas de lectura. El cambio se debe a que la medición elimina la coherencia necesaria para la cancelación original. [5]

### 3. Interpretar una prueba de velocidad

**Actividad:** Examina los tiempos de Sycamore y la simulación de Pan, Chen y Zhang. Identifica qué tiempos se ejecutaron realmente y cuál fue una estimación. Añade dos condiciones que deberían acompañar cualquier comparación nueva.

**Respuesta:** Los 200 segundos cuánticos y las aproximadamente 15 horas con 512 GPU corresponden a ejecuciones. Los 10.000 años eran una estimación clásica del anuncio original. Una comparación nueva debe especificar, entre otras condiciones, la fidelidad y la independencia de las muestras. También debe informar los recursos y el número de muestras. [10] [11]

### 4. Evaluar un anuncio de qubits lógicos

**Actividad:** Un titular afirma que ejecutar Grover con tres qubits lógicos demuestra una computadora más rápida que cualquier computadora clásica. Usa el experimento de 2026 para corregir esa afirmación y plantea una pregunta sobre su protección.

**Respuesta:** La prueba realizó una búsqueda pequeña con operaciones lógicas y detección de errores. Su probabilidad medida de éxito fue 0,40 ± 0,04, frente a aproximadamente 0,46 para la referencia clásica del artículo. Por tanto, no demostró esa afirmación de rapidez. Una pregunta pertinente es qué ensayos se descartaron por postselección y cómo se compara el rendimiento lógico con la ejecución física equivalente. [16]

## Referencias

[1]: https://link.springer.com/article/10.1007/BF01011339 "Paul Benioff — The computer as a physical system"
[2]: https://s2.smu.edu/~mitch/class/5395/papers/feynman-quantum-1981.pdf "Richard Feynman — Simulating Physics with Computers"
[3]: https://www.cs.princeton.edu/courses/archive/fall04/cos576/papers/deutsch85.pdf "David Deutsch — Quantum Theory, the Church-Turing Principle and the Universal Quantum Computer"
[4]: https://arxiv.org/html/quant-ph/9508027 "Peter Shor — Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer"
[5]: https://arxiv.org/pdf/quant-ph/9605043 "Lov Grover — A fast quantum mechanical algorithm for database search"
[6]: https://tf.nist.gov/general/pdf/140.pdf "NIST — Demonstration of a Fundamental Quantum Logic Gate"
[7]: https://www.cs.miami.edu/~burt/learning/Csc670.052/pR2493_1.pdf "Peter Shor — Scheme for reducing decoherence in quantum computer memory"
[8]: https://arxiv.org/pdf/quant-ph/0002077 "David DiVincenzo — The Physical Implementation of Quantum Computation"
[9]: https://arxiv.org/pdf/quant-ph/0112176 "Vandersypen y colaboradores — Experimental realization of Shor's quantum factoring algorithm using nuclear magnetic resonance"
[10]: https://www.nature.com/articles/s41586-019-1666-5 "Arute y colaboradores — Quantum supremacy using a programmable superconducting processor"
[11]: https://arxiv.org/pdf/2111.03011 "Pan, Chen y Zhang — Solving the sampling problem of the Sycamore quantum circuits"
[12]: https://www.nature.com/articles/s41586-022-04725-x "Madsen y colaboradores — Quantum computational advantage with a programmable photonic processor"
[13]: https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards "NIST — Releases First 3 Finalized Post-Quantum Encryption Standards"
[14]: https://www.nature.com/articles/s41586-024-08449-y "Google Quantum AI y colaboradores — Quantum error correction below the surface code threshold"
[15]: https://www.nature.com/articles/s41586-025-09848-5 "Bluvstein y colaboradores — A fault-tolerant neutral-atom architecture for universal quantum computation"
[16]: https://www.nature.com/articles/s41467-026-68533-x "Butt y colaboradores — Demonstration of measurement-free universal logical quantum computation"
[17]: https://doi.org/10.1103/xk9x-3741 "Li y colaboradores — Optimal Quantum Purity Amplification: A Top-Down Approach to Error Suppression via Symmetry and Reversibility"
