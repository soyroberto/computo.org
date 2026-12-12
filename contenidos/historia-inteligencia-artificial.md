# Historia de la inteligencia artificial

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

La inteligencia artificial reúne métodos para que las computadoras realicen tareas como reconocer imágenes, buscar soluciones, interpretar lenguaje o producir contenido. Su historia combina varias preguntas: cómo representar un problema, cómo aprender de ejemplos y cómo comprobar que una solución funciona. Las respuestas han cambiado con los algoritmos, los datos disponibles y los recursos de cómputo. Los enfoques anteriores tampoco desaparecieron cuando surgieron otros nuevos. [3] [4]

Una demostración tiene un alcance concreto. Clasificar fotografías, ganar una partida o responder preguntas permite medir ciertas capacidades bajo determinadas condiciones. La inteligencia general exigiría una competencia mucho más amplia y transferible entre situaciones. La historia de la IA se entiende mejor cuando distinguimos una tarea resuelta de esa aspiración. Esa diferencia sigue siendo necesaria al estudiar los sistemas de uso general descritos en 2026. [16]

## 1943–1956: neuronas lógicas, conversación y una comunidad científica

### McCulloch y Pitts: representar actividad mediante lógica

En 1943, Warren McCulloch y Walter Pitts publicaron un modelo matemático de redes de neuronas idealizadas. Cada unidad podía activarse o permanecer inactiva. Su respuesta dependía de las señales recibidas, un umbral y conexiones excitadoras o inhibidoras. Los autores mostraron cómo relacionar el comportamiento de esas redes con expresiones de lógica proposicional. [1]

La aportación consistía en establecer una conexión formal entre elementos sencillos y cálculos compuestos. Una red podía representar operaciones lógicas mediante su estructura. El modelo básico suponía conexiones que no cambiaban con el tiempo; no entrenaba millones de parámetros con fotografías o textos. También simplificaba considerablemente la fisiología. Los propios autores distinguían la equivalencia matemática de una explicación factual del funcionamiento nervioso. [1]

Este trabajo ayuda a entender dos tradiciones que después convivirían: representar razonamientos mediante símbolos y estudiar sistemas de unidades conectadas. La palabra «neurona» en una computadora designa un elemento de cálculo, no una reproducción completa de una célula cerebral. [1] [7]

### Turing: cambiar una pregunta por una prueba

En 1950, Alan Turing publicó *Computing Machinery and Intelligence*. En lugar de resolver primero qué significaba «pensar», propuso estudiar un juego de imitación. Un interrogador recibía respuestas escritas y debía distinguir a los participantes. Turing examinó qué ocurriría si una máquina ocupara una de esas posiciones. [2]

La comunicación escrita excluía pistas como la apariencia o la voz. El artículo discutía objeciones, capacidades de las computadoras y posibilidades de aprendizaje. Turing también separaba sus conjeturas sobre el futuro de los hechos establecidos. La propuesta convirtió una discusión filosófica en una pregunta que podía investigarse experimentalmente. [2]

El juego mide comportamiento conversacional en una interacción. Su interpretación depende de las preguntas, los participantes y las condiciones. No proporciona por sí solo una medida universal de comprensión, conciencia o competencia práctica. Esa delimitación resulta especialmente útil al analizar los asistentes conversacionales actuales. [2] [16]

### Dartmouth: propuesta de 1955, encuentro de 1956

John McCarthy, Marvin Minsky, Nathaniel Rochester y Claude Shannon redactaron la propuesta del proyecto de verano de Dartmouth el 31 de agosto de 1955. El encuentro se realizó en 1956. McCarthy empleó «inteligencia artificial» como nombre para una investigación que buscaba simular aspectos del aprendizaje y de otras capacidades intelectuales. [3]

Dartmouth ayudó a formar una identidad compartida y una comunidad de investigación. No creó desde cero todas sus ideas: ya existían trabajos sobre lógica, computación, redes y aprendizaje. Tampoco fue la demostración de una máquina capaz de resolver cualquier problema. La propuesta expresaba un programa de investigación, no un resultado conseguido. [3]

La distinción entre propuesta y realización evita una confusión frecuente: 1955 corresponde al documento, mientras que 1956 corresponde al taller. Reconocer ambos momentos permite entender cómo las instituciones, la financiación y los equipos también forman parte de la historia técnica. [3] [4]

## Sistemas simbólicos y perceptrones: dos maneras de abordar un problema

### Búsqueda y representación explícita

La IA simbólica representa hechos, relaciones y operaciones mediante estructuras que un programa puede manipular. En un problema lógico, por ejemplo, puede almacenar premisas y aplicar reglas para buscar una demostración. Una heurística es un criterio que orienta esa búsqueda hacia alternativas prometedoras sin garantizar siempre la mejor solución. [3]

Allen Newell, Herbert Simon y John C. Shaw participaron en los primeros trabajos de resolución automática de problemas. Logic Theorist abordó demostraciones de lógica; el posterior General Problem Solver exploró procedimientos de resolución más generales. Su contribución incluía tanto los programas como la representación de problemas y la búsqueda heurística. [3] [4]

El mecanismo se puede comprender con un rompecabezas: el programa describe el estado inicial, las acciones legales y la meta. Después explora estados posibles. Si cada acción abre nuevas alternativas, el número de recorridos puede crecer rápidamente. Esta dificultad, llamada explosión combinatoria, explica por qué un método satisfactorio en un entorno pequeño puede volverse impracticable al ampliar el problema. [4]

La representación explícita facilita inspeccionar ciertas reglas y cadenas de razonamiento. A cambio, alguien debe construir y mantener esas representaciones. Los datos ambiguos, las excepciones y la incertidumbre complican el paso desde un ejercicio formal a una aplicación real. [3] [4]

### Rosenblatt: aprender conexiones a partir de ejemplos

Frank Rosenblatt publicó en 1958 un artículo sobre el perceptrón. Investigaba cómo un sistema podía organizar información y cambiar sus respuestas mediante exposición a estímulos y refuerzo. El trabajo describía varias configuraciones, no solamente el clasificador lineal que suele enseñarse hoy. [5]

En su versión escolar más sencilla, un perceptrón recibe características numéricas, multiplica cada una por un peso y suma los resultados. Compara esa suma con un umbral para elegir una categoría. Durante el entrenamiento, una regla modifica los pesos según los errores observados. La información aprendida queda distribuida en esos valores. [5]

Este clasificador simple separa categorías mediante una frontera lineal. El problema lógico XOR ilustra su límite: debe responder de forma distinta cuando las dos entradas coinciden y cuando difieren. Los casos no se separan con una sola recta. Añadir unidades intermedias y funciones no lineales cambia la capacidad de representación del sistema. [4] [6]

El libro *Perceptrons*, de Minsky y Seymour Papert, publicado en 1969, examinó limitaciones de ciertas arquitecturas. Convertir esos resultados en una refutación de todas las redes neuronales sería extenderlos más allá de su alcance. Las dificultades de entrenamiento, el hardware y las expectativas de financiación también influyeron en la evolución de esta línea. [4] [6]

## Sistemas expertos e inviernos de la IA

### Conocimiento especializado: DENDRAL, MYCIN y XCON

Los sistemas expertos intentaban codificar conocimiento de un ámbito delimitado. Una base de conocimiento contenía hechos y reglas; un motor de inferencia combinaba esa información para obtener conclusiones. Separar ambos componentes permitía revisar reglas sin reconstruir todo el programa. [4]

DENDRAL, desarrollado en Stanford por Edward Feigenbaum, Bruce Buchanan y colaboradores, aplicó conocimiento especializado a problemas de química. MYCIN, investigado en los años setenta por Edward Shortliffe y su equipo, trabajó sobre diagnóstico de infecciones y recomendaciones de tratamiento. También incorporó un tratamiento de la incertidumbre. Estos proyectos muestran la importancia de colaborar con especialistas del dominio. [3] [4]

La investigación médica y la adopción clínica son acontecimientos distintos. Resolver casos de evaluación no basta para establecer que un sistema puede incorporarse de forma segura al trabajo hospitalario. Hay que comprobar los datos de entrada, las responsabilidades y las consecuencias de sus errores. Ese problema de evaluación sigue vigente en las aplicaciones actuales. [16]

XCON aplicó reglas a la configuración de sistemas informáticos de Digital Equipment Corporation. Su uso comercial muestra que los sistemas expertos no fueron únicamente ejercicios de laboratorio. Sus ventajas dependían de un ámbito suficientemente organizado y de disponer de conocimiento que pudiera mantenerse actualizado. [4]

### El primer invierno: expectativas, evaluación y financiación

«Invierno de la IA» designa periodos de pérdida de entusiasmo y reducción de apoyo, no una suspensión mundial de toda investigación. Sus límites varían según el país, la institución y el área. Para el primer periodo, asociado habitualmente con los años setenta, importan los resultados técnicos y las decisiones de los financiadores. [4]

El informe ALPAC de 1966 evaluó la traducción automática en Estados Unidos. Cuestionó su utilidad práctica frente a las expectativas de calidad, rapidez y coste. Era una evaluación de ese sector, no de todos los métodos de inteligencia artificial. El informe de James Lighthill de 1973 examinó la IA en el Reino Unido y criticó la distancia entre demostraciones limitadas y aplicaciones de mayor escala. [4]

La financiación disminuyó en áreas afectadas por esas evaluaciones. Las restricciones de memoria y procesamiento dificultaban ampliar los experimentos. La explosión combinatoria introducía otro obstáculo: aumentar el tamaño de un problema podía multiplicar el trabajo requerido mucho más rápidamente que mejorar la computadora. [4]

No hay una causa única que explique el invierno. Los límites de ciertos modelos, las promesas incumplidas y los criterios institucionales de financiación se combinaron de formas distintas. Presentarlo como una consecuencia automática de un solo libro o informe oculta esa diversidad. [4]

### El segundo invierno: mantener reglas y competir con hardware general

El auge de los sistemas expertos estuvo acompañado por empresas, herramientas y computadoras especializadas. Hacia finales de los años ochenta, los ordenadores de propósito general competían cada vez mejor con las costosas máquinas Lisp. Al mismo tiempo, extraer conocimiento de especialistas y mantener grandes conjuntos de reglas resultaba difícil. [4]

Una regla nueva podía entrar en conflicto con otras. Un cambio en productos, procedimientos o normativa podía exigir revisar numerosas dependencias. La adquisición de conocimiento y su mantenimiento eran parte del coste real de un sistema, aunque una demostración inicial pareciera convincente. [4]

El declive comercial y las expectativas frustradas contribuyeron al segundo invierno, asociado con finales de los ochenta y parte de los noventa. Continuaron trabajos sobre representación, razonamiento y aprendizaje. Los motores de reglas también dejaron aplicaciones duraderas. La periodización describe cambios de apoyo y visibilidad; no una desaparición de las técnicas. [4]

## Redes multicapa: entrenamiento y representaciones aprendidas

### Retropropagación: calcular cómo modificar los pesos

En 1986, David Rumelhart, Geoffrey Hinton y Ronald Williams publicaron una demostración influyente de aprendizaje de representaciones mediante retropropagación. Su artículo reconocía variantes desarrolladas independientemente por otros investigadores, entre ellos David Parker y Yann LeCun. Por eso, 1986 debe entenderse como un hito de demostración y difusión, no como una prioridad exclusiva sin antecedentes. [6]

El entrenamiento comienza con un recorrido hacia delante: la red calcula una salida a partir de la entrada. Una función de pérdida mide la diferencia respecto al objetivo. La retropropagación aplica la regla de la cadena del cálculo para obtener cómo cambia esa pérdida al variar cada peso. Un algoritmo de optimización usa esas derivadas para actualizar los parámetros. [6]

Retropropagación y actualización no son exactamente lo mismo. La primera calcula gradientes; el optimizador decide cómo utilizarlos. El proceso se repite con ejemplos, normalmente agrupados en lotes. Las unidades intermedias pueden aprender características útiles que no se especificaron manualmente en la entrada. [6] [10]

La inferencia es el uso del modelo para calcular una respuesta. En el uso ordinario, los pesos permanecen fijos mientras cambian las entradas y las activaciones. Entrenar e inferir necesitan cómputo, pero realizan trabajos diferentes. El artículo de 1986 también aclaraba que su procedimiento no era una explicación biológicamente plausible del aprendizaje cerebral. [6] [16]

### Hinton, LeCun y Bengio dentro de equipos más amplios

Hinton y sus colaboradores estudiaron representaciones internas y modelos probabilísticos. La máquina de Boltzmann, cuyo método se publicó en 1985, fue desarrollada con Terrence Sejnowski. Puede aprender una distribución de patrones y producir otros relacionados con los ejemplos. Esto sitúa los modelos generativos bastante antes de los asistentes de conversación. [8]

Yann LeCun y sus equipos desarrollaron y entrenaron redes convolucionales para reconocimiento de imágenes, incluidos dígitos manuscritos. Una convolución aplica un mismo filtro a diferentes regiones. Compartir pesos aprovecha la estructura espacial de las imágenes y reduce conexiones frente a una capa que conecte todos los píxeles con todas las unidades. [7] [10]

Yoshua Bengio trabajó sobre modelos de secuencias, representaciones numéricas de palabras y aprendizaje del lenguaje. Su grupo también contribuyó a mecanismos de atención y a modelos generativos. Estas líneas se alimentaron de colaboraciones entre universidades, laboratorios y comunidades de investigación. [7] [12]

El Premio Turing correspondiente a 2018, anunciado por ACM en marzo de 2019, reconoció a Bengio, Hinton y LeCun por avances conceptuales y de ingeniería. El Nobel de Física de 2024 reconoció a John Hopfield y Hinton por descubrimientos e invenciones que hicieron posible aprendizaje con redes neuronales. Hopfield había presentado en 1982 una red de memoria asociativa capaz de reconstruir patrones incompletos. Los premios reconocen aportes concretos dentro de una historia colectiva. [7] [8]

## ImageNet y AlexNet: datos, arquitectura y una comparación reproducible

### ImageNet también fue una obra de organización y anotación

En 2009, Jia Deng, Wei Dong, Richard Socher, Li-Jia Li, Kai Li y Fei-Fei Li publicaron ImageNet. El proyecto organizaba imágenes mediante categorías de WordNet, una estructura de relaciones entre conceptos. La versión descrita en aquel artículo contenía 3,2 millones de imágenes. Sus categorías sumaban 5247. [9]

El equipo reunió imágenes candidatas de la web, eliminó duplicados y recurrió a personas remuneradas mediante Mechanical Turk para verificar etiquetas. Varias personas podían examinar la misma imagen. El procedimiento ajustaba el acuerdo requerido según la dificultad de la categoría. [9]

Las aportaciones de Fei-Fei Li y Li-Jia Li forman parte de la autoría de ese trabajo sobre datos y reconocimiento visual. También fue necesario el trabajo de quienes anotaron las imágenes. Un conjunto de entrenamiento no aparece espontáneamente: requiere categorías, criterios de selección y controles de calidad. Esas decisiones condicionan lo que después puede medir una evaluación. [9]

### AlexNet y el significado de error top-5

Alex Krizhevsky, Ilya Sutskever y Geoffrey Hinton publicaron en 2012 una red convolucional conocida como AlexNet. Combinaba cinco capas convolucionales con tres completamente conectadas. Empleaba activaciones ReLU, aumento de datos y *dropout*, una técnica que desactivaba aleatoriamente unidades durante el entrenamiento para reducir dependencias excesivas. [10]

El artículo describe entrenamiento durante cinco o seis días. Utilizó dos GPU GTX 580, cada una con 3 GB de memoria. El resultado dependía de la arquitectura, la implementación y los datos, además del acceso a procesamiento paralelo. [10]

En ILSVRC-2012, la propuesta ganadora alcanzó un error top-5 del 15,3 %. La segunda obtuvo un 26,2 %. Top-5 significa que la etiqueta correcta no aparece entre las cinco categorías con mayor puntuación. Ese resultado correspondía a una combinación de redes; no debe atribuirse sin matices a una única red. [10]

La competición utilizaba un subconjunto de ImageNet, no todo su catálogo. Comparar participantes sobre una tarea común permitió identificar un avance concreto. El resultado no medía comprensión general de escenas ni capacidad de actuar en el mundo físico. [10] [16]

## AlphaGo: aprendizaje y búsqueda en una tarea delimitada

AlphaGo combinó redes neuronales con búsqueda. Una red de política orientaba las jugadas; una red de valor evaluaba posiciones. El sistema aprendió inicialmente de partidas humanas y después mediante autojuego. Durante una partida, la búsqueda exploraba continuaciones posibles apoyándose en esas estimaciones. [11]

En octubre de 2015 venció a Fan Hui, campeón europeo, por cinco partidas a cero. En marzo de 2016 ganó a Lee Sedol en Seúl por cuatro a una. Son encuentros diferentes; confundirlos altera la cronología. La descripción del proyecto atribuye el desarrollo a un equipo de DeepMind, no a un algoritmo aislado. [11]

El aprendizaje por refuerzo utiliza una señal de recompensa para ajustar el comportamiento. En Go, las reglas y la victoria proporcionan un objetivo definido. La búsqueda realizada al jugar es parte del cálculo de inferencia y decisión. Haber entrenado previamente no elimina la necesidad de ese cálculo adicional. [11]

Go ofrece una evaluación clara, pero su claridad también delimita la conclusión. El tablero y las acciones posibles están especificados. Trasladar ese éxito a tareas con información incompleta, objetivos discutibles o consecuencias sociales requiere nuevos métodos y nuevas evaluaciones. [11] [16]

## Atención y transformers: relacionar partes de una secuencia

### La atención precedió al transformer

En septiembre de 2014, Dzmitry Bahdanau, Kyunghyun Cho y Yoshua Bengio difundieron una propuesta de traducción neuronal que aprendía a alinear y traducir. El trabajo evolucionó en versiones posteriores. Su mecanismo permitía asignar distintos pesos a partes de la oración fuente al generar una palabra de destino. [12]

La atención evitaba exigir que toda la información de una oración quedara comprimida en un único vector fijo. El modelo podía combinar representaciones de diferentes posiciones según la predicción que realizaba. «Atención» describe aquí una operación matemática; no una experiencia subjetiva de concentración. [12]

### El transformer de 2017 y sus ocho autores

*Attention Is All You Need*, publicado en 2017, presentó el transformer. Sus autores fueron Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan Gomez, Łukasz Kaiser e Illia Polosukhin. El artículo declara contribución igual y detalla tareas del equipo. Parmar diseñó, implementó, ajustó y evaluó numerosas variantes del modelo. [13]

La autoatención relaciona posiciones de una misma secuencia. Cada posición produce vectores de consulta, clave y valor. La compatibilidad entre consultas y claves determina pesos; esos pesos combinan los valores. Varias cabezas de atención realizan operaciones en distintos espacios de representación. La arquitectura también incluye capas de transformación, conexiones residuales e información de posición. [13]

El título del artículo no implica que la red contenga solamente atención. Su propuesta prescindía de recurrencia y convoluciones como mecanismos principales de procesamiento secuencial. Esto facilitaba paralelizar el entrenamiento. En el decodificador, una máscara impedía utilizar posiciones futuras para predecir la siguiente salida. [13]

El entrenamiento puede procesar muchas posiciones conjuntamente porque ya conoce la secuencia del ejemplo. La generación autorregresiva, en cambio, produce elementos uno después de otro. Esa diferencia explica por qué una mejora en paralelización del entrenamiento no elimina automáticamente el coste secuencial de generar texto. [13]

## Modelos generativos y asistentes conversacionales

Un modelo generativo aprende regularidades para producir contenido relacionado con los datos de entrenamiento. Las máquinas de Boltzmann ya exploraban esta idea. Las redes generativas adversarias, difundidas en 2014 por Ian Goodfellow y colaboradores, enfrentan un generador con un discriminador: uno produce ejemplos y el otro intenta distinguirlos de los datos utilizados como referencia. [4] [7] [8]

En los modelos de lenguaje autorregresivos, el objetivo consiste en predecir el siguiente token, una unidad de representación del texto que puede ser una palabra o una parte de ella. Al repetir la predicción se genera una secuencia. La calidad de esa predicción favorece respuestas plausibles, pero no garantiza que cada afirmación sea verdadera. [14] [16]

GPT-3, presentado en 2020 por Tom Brown y un amplio equipo, estudió el uso de instrucciones y ejemplos dentro del contexto. Su versión mayor tenía 175 000 millones de parámetros. En las tareas evaluadas, los ejemplos proporcionados en la entrada no modificaban los pesos. Este aprendizaje en contexto se distingue del ajuste fino, que sí continúa entrenando el modelo. [14]

OpenAI presentó ChatGPT el 30 de noviembre de 2022 como una versión de investigación accesible mediante conversación. Según su anuncio, empleó ajuste supervisado con diálogos y aprendizaje por refuerzo a partir de preferencias humanas. Las personas comparaban respuestas y sus valoraciones ayudaban a construir una señal de recompensa. [15]

La interfaz conversacional reunió técnicas anteriores en un producto fácil de utilizar. El anuncio reconocía respuestas plausibles pero incorrectas, sensibilidad a la formulación y sesgos. Es una fuente del desarrollador sobre su propio lanzamiento, no una evaluación independiente de fiabilidad. [15]

## Entrenamiento, inferencia y evaluación: qué cambia y qué se mide

| Enfoque | Cómo se obtiene el comportamiento | Qué ocurre al utilizarlo | Límite característico |
| --- | --- | --- | --- |
| Sistema experto | Especialistas y desarrolladores construyen reglas. | Un motor combina reglas y hechos. | Adquisición y mantenimiento del conocimiento. [4] |
| Red supervisada | Los parámetros se ajustan con ejemplos y objetivos. | Calcula una salida con los parámetros aprendidos. | Fallos ante datos distintos de los del entrenamiento. [6] [10] |
| Sistema de refuerzo | Aprende a partir de interacción y recompensas. | Elige acciones; puede añadir búsqueda. | La recompensa representa solamente parte del objetivo real. [11] [16] |
| Modelo generativo | Aprende regularidades del contenido y puede recibir entrenamiento posterior. | Genera una salida condicionada por la entrada. | Plausibilidad, exactitud y seguridad son propiedades diferentes. [14] [16] |

La evaluación requiere separar los datos usados para ajustar parámetros de los usados para comprobar resultados. Un conjunto de validación ayuda a escoger configuraciones; un conjunto de prueba permite medir después el modelo elegido. El artículo de AlexNet documentaba estas separaciones. Reutilizar continuamente una prueba para tomar decisiones puede reducir su independencia. [10] [16]

Hay sobreajuste cuando un modelo se adapta demasiado a peculiaridades de sus ejemplos y pierde utilidad ante otros. Existe contaminación cuando información de la prueba entra en el entrenamiento. GPT-3 examinó ese problema porque sus grandes corpus web podían contener material de evaluaciones publicadas. Una puntuación elevada necesita interpretarse junto con el procedimiento que la produjo. [10] [14]

También importa quién está representado. Las categorías de un conjunto visual, los idiomas de un corpus y las preferencias de los evaluadores influyen en los resultados. Evaluar en un único contexto puede ocultar diferencias entre poblaciones o usos. La exactitud promedio tampoco describe por sí sola los errores más costosos. [9] [16]

![Ilustración conceptual de IA: el entrenamiento ajusta parámetros usando ejemplos y una señal de error; la inferencia utiliza el modelo entrenado para producir una salida ante una entrada nueva.](../sitio/assets/img/explicacion-ia-entrenamiento-inferencia.webp)

*Entrenar no es lo mismo que usar. El esquema muestra un modelo cuyos parámetros se ajustan durante el entrenamiento y permanecen fijos durante una inferencia habitual. Evaluación, ajuste posterior y actualización del sistema son procesos distintos. Una salida plausible no garantiza verdad factual. Ilustración original de computo.org. [10] [14] [16]*

## 2026: capacidades amplias y límites documentados

El *International AI Safety Report 2026*, publicado el 3 de febrero, reunió una evaluación científica internacional de sistemas de uso general. Describe avances en tareas de lenguaje, programación y otros ámbitos, junto con capacidades desiguales. Los sistemas pueden resolver problemas difíciles y fallar en otros aparentemente sencillos. [16]

El informe distingue preentrenamiento, entrenamiento posterior, integración y seguimiento después del despliegue. También documenta mejoras obtenidas al asignar más cómputo durante la inferencia. El progreso ya no se explica solamente por aumentar el número de parámetros: importan el procedimiento de entrenamiento y el trabajo realizado al producir cada respuesta. [16]

Su elaboración también fue colectiva. Carina Prunkl figura entre sus responsables principales de redacción y Shalaleh Rismani entre sus autoras centrales. La evaluación y la síntesis de evidencia forman parte de la investigación sobre IA, junto con el diseño de modelos. [16]

Persisten afirmaciones falsas o «alucinaciones», dificultades con tareas prolongadas y menor rendimiento en algunos idiomas y contextos menos representados. El informe identifica una brecha de evaluación: los resultados previos al despliegue no predicen siempre el funcionamiento real. La fiabilidad debe estudiarse en la aplicación completa, incluidas sus herramientas y la intervención humana. [16]

«Uso general» significa aquí que un sistema puede aplicarse a varias tareas. No equivale a una demostración de inteligencia general. Este recorrido llega hasta ese informe de febrero de 2026: no presupone cubrir todos los anuncios del año ni transforma sus escenarios futuros en acontecimientos realizados. [16]

## Cronología de la inteligencia artificial

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1943 | McCulloch y Pitts publican redes de neuronas lógicas. | Modelo formal idealizado, no red moderna entrenada. [1] |
| 1950 | Turing publica su juego de imitación. | Propone investigar comportamiento mediante interacción escrita. [2] |
| 1955–1956 | Propuesta y taller de Dartmouth. | El documento precede al encuentro que articula una comunidad. [3] |
| Años cincuenta y sesenta | Logic Theorist y General Problem Solver. | Representación simbólica y búsqueda heurística. [3] |
| 1958 | Artículo de Rosenblatt sobre el perceptrón. | Aprendizaje y organización de información mediante conexiones. [5] |
| 1966 y 1973 | Informes ALPAC y Lighthill. | Evaluaciones distintas que influyeron en apoyo y financiación. [4] |
| Años setenta y ochenta | Desarrollo y expansión de sistemas expertos. | Conocimiento especializado; DENDRAL, MYCIN y XCON. [3] [4] |
| 1982 y 1985 | Red de Hopfield y publicación del método de la máquina de Boltzmann. | Memoria asociativa y aprendizaje probabilístico. [8] |
| 1986 | Artículo de Rumelhart, Hinton y Williams. | Entrenamiento multicapa y representaciones aprendidas. [6] |
| Finales de los ochenta y parte de los noventa | Segundo invierno. | Costes de mantenimiento y cambios comerciales; investigación continuada. [4] |
| 2009 | Publicación de ImageNet. | Datos organizados y verificados mediante trabajo humano. [9] |
| 2012 | AlexNet obtiene el resultado ganador en ILSVRC. | Convoluciones, GPU y evaluación top-5 de una combinación de redes. [10] |
| 2014 | Propuesta de atención para traducción; difusión de GAN. | Dos desarrollos diferentes en lenguaje y generación. [12] [4] |
| 2015–2016 | AlphaGo juega contra Fan Hui y Lee Sedol. | Partidas distintas; aprendizaje combinado con búsqueda. [11] |
| 2017 | Publicación del transformer. | Autoatención y entrenamiento más paralelizable. [13] |
| 2018–2019 | Premio Turing y anuncio a Bengio, Hinton y LeCun. | Año del premio distinto del anuncio. [7] |
| 2020 | Publicación de GPT-3. | Evaluación con instrucciones y ejemplos sin actualizar pesos. [14] |
| 2022 | Presentación pública de ChatGPT. | Producto conversacional con entrenamiento posterior y preferencias humanas. [15] |
| 2024 | Nobel de Física a Hopfield y Hinton. | Reconocimiento de aportes a aprendizaje con redes neuronales. [8] |
| Febrero de 2026 | Segundo informe internacional sobre seguridad de IA. | Síntesis de capacidades, riesgos y límites de evaluación. [16] |

## Glosario breve

- **Parámetro:** valor ajustable de un modelo, como un peso de una conexión. [6]
- **Entrenamiento:** procedimiento que modifica parámetros para mejorar un objetivo definido. [6]
- **Inferencia:** cálculo realizado al utilizar un modelo; ordinariamente no actualiza sus pesos. [16]
- **Heurística:** criterio que orienta una búsqueda sin garantizar siempre una solución óptima. [3]
- **Retropropagación:** cálculo de gradientes a través de las operaciones de una red. [6]
- **Convolución:** aplicación de filtros compartidos a distintas regiones de una entrada. [10]
- **Token:** unidad de representación utilizada para procesar texto. [13] [14]
- **Autoatención:** combinación de información entre posiciones de una misma secuencia. [13]
- **Sobreajuste:** adaptación excesiva a peculiaridades del entrenamiento que perjudica el desempeño ante otros ejemplos. [10]
- **Contaminación de pruebas:** entrada de información de evaluación en los datos usados para entrenar. [14]
- **Alucinación:** salida que presenta información falsa o inventada con apariencia de respuesta válida. [16]

## Actividades con respuestas

### 1. Distinguir etapas de trabajo

Una red ajusta sus pesos después de comparar una imagen con su etiqueta. Más tarde clasifica otra fotografía sin cambiar esos pesos. ¿Qué etapa corresponde a cada operación?

**Respuesta:** la primera pertenece al entrenamiento. La segunda es inferencia. La comparación con un objetivo y la actualización de parámetros son la diferencia relevante, no que ambas operaciones utilicen una computadora. [6] [10]

### 2. Interpretar una medida de rendimiento

Un clasificador coloca la etiqueta correcta en la cuarta posición de su lista. ¿Ha acertado según top-1? ¿Y según top-5? ¿Qué demuestra sobre su comprensión de la escena?

**Respuesta:** falla en top-1 y acierta en top-5. Demuestra un resultado de clasificación según esas métricas. Para estudiar relaciones entre objetos, contexto o utilidad práctica hacen falta tareas adicionales. [10] [16]

### 3. Detectar contaminación

Se quiere evaluar un modelo con preguntas publicadas en una web. El entrenamiento incluye una copia de esa web con las respuestas. Propón una mejora del procedimiento.

**Respuesta:** hay contaminación potencial. Conviene excluir ese material y sus duplicados antes del entrenamiento, o preparar una evaluación independiente que no haya estado disponible. También debe documentarse el procedimiento y comprobar el rendimiento en situaciones nuevas. [14] [16]

### 4. Leer historia sin confundir promesas y resultados

Compara Dartmouth, AlexNet y el informe de 2026. Identifica qué aporta cada uno y escribe una conclusión que evite atribuirles una demostración de inteligencia general.

**Respuesta:** Dartmouth articula un programa y una comunidad; AlexNet aporta un resultado experimental en una competición; el informe reúne evidencia sobre capacidades y riesgos. Sus contribuciones tienen alcances distintos. Ninguno de esos hechos, considerado aisladamente, establece competencia general en cualquier contexto. [3] [10] [16]

## Referencias

[1]: https://home.csulb.edu/~cwallis/382/readings/482/mccolloch.logical.calculus.ideas.1943.pdf "McCulloch y Pitts — A Logical Calculus of the Ideas Immanent in Nervous Activity"
[2]: https://courses.cs.umbc.edu/471/papers/turing.pdf "Alan Turing — Computing Machinery and Intelligence"
[3]: https://ai100.stanford.edu/reports/2016-report/appendix-i-short-history-ai "Stanford AI100 — Appendix I: A Short History of AI"
[4]: https://publications.jrc.ec.europa.eu/repository/bitstream/JRC120469/jrc120469_historical_evolution_of_ai-v1.1.pdf "Comisión Europea JRC — Historical Evolution of Artificial Intelligence"
[5]: https://homepages.math.uic.edu/~lreyzin/papers/rosenblatt58.pdf "Frank Rosenblatt — The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain"
[6]: https://www.iro.umontreal.ca/~vincentp/ift3395/lectures/backprop_old.pdf "Rumelhart, Hinton y Williams — Learning representations by back-propagating errors"
[7]: https://awards.acm.org/binaries/content/assets/press-releases/2019/march/turing-award-2018.pdf "ACM — Comunicado del Premio Turing 2018 a Bengio, Hinton y LeCun"
[8]: https://www.nobelprize.org/prizes/physics/2024/popular-information/ "Real Academia Sueca de Ciencias — The Nobel Prize in Physics 2024: Popular information"
[9]: https://www.image-net.org/static_files/papers/imagenet_cvpr09.pdf "Equipo ImageNet — ImageNet: A Large-Scale Hierarchical Image Database"
[10]: https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf "Krizhevsky, Sutskever y Hinton — ImageNet Classification with Deep Convolutional Neural Networks"
[11]: https://deepmind.google/research/alphago/ "Google DeepMind — AlphaGo: métodos y encuentros"
[12]: https://arxiv.org/abs/1409.0473 "Bahdanau, Cho y Bengio — Neural Machine Translation by Jointly Learning to Align and Translate"
[13]: https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf "Vaswani y colaboradores — Attention Is All You Need"
[14]: https://proceedings.neurips.cc/paper/2020/file/1457c0d6bfcb4967418bfb8ac142f64a-Paper.pdf "Brown y colaboradores — Language Models are Few-Shot Learners"
[15]: https://openai.com/index/chatgpt/ "OpenAI — Introducing ChatGPT"
[16]: https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026 "International AI Safety Report — International AI Safety Report 2026"
