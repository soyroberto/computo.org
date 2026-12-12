# Supercomputación, datos y arquitecturas paralelas

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

Una supercomputadora resuelve problemas que exigen muchos recursos de cálculo, memoria o movimiento de datos. Su utilidad depende de cuánto tarda en producir una respuesta científica válida. Para conseguirlo, puede coordinar miles de nodos: computadoras con procesadores, memoria y conexiones de red. El programa debe repartir el trabajo y gestionar las dependencias entre sus partes. [5]

Predecir la evolución de la atmósfera, calcular propiedades de un material o simular un plasma implica repetir operaciones sobre grandes conjuntos de datos. Algunas operaciones pueden ejecutarse simultáneamente; otras necesitan resultados anteriores. La historia de la supercomputación muestra distintas soluciones para aprovechar esa concurrencia, desde unidades funcionales especializadas hasta clústeres con aceleradores. También muestra por qué aumentar la capacidad aritmética exige mejorar memoria, comunicaciones y software. [5] [10] [16]

![Ilustración conceptual de una supercomputadora: nodos con procesadores y memoria local conectados por una red reparten una simulación y reúnen resultados; los aceleradores GPU son opcionales.](../sitio/assets/img/explicacion-supercomputadoras.webp)

*Una supercomputadora trabaja en equipo. Los nodos calculan partes del problema e intercambian datos según sus dependencias. Memoria, red y software condicionan el resultado; el dibujo no representa la topología ni el número de componentes de una máquina real. Ilustración original de computo.org. [5] [10] [16]*

## Del CDC 6600 al cálculo vectorial

### El CDC 6600: separar tareas para acelerar el cálculo

Control Data Corporation presentó el CDC 6600 en 1964. Su arquitectura descargaba tareas del procesador central en diez pequeñas unidades de procesamiento periférico. Esta organización permitía reservar más capacidad central para el cálculo, en lugar de dedicarla a gestionar todos los intercambios con el exterior. Es un ejemplo temprano de especialización y concurrencia dentro de un sistema. [1]

La ficha del Computer History Museum expresa su velocidad en instrucciones por segundo. Esa medida cuenta instrucciones ejecutadas, mientras que los FLOPS cuentan operaciones de coma flotante por segundo. Una instrucción puede realizar una operación distinta según la arquitectura. Por eso no corresponde convertir directamente una cifra histórica de instrucciones en una cifra moderna de FLOPS. [1] [11]

El interés del CDC 6600 va más allá de su posición frente a competidores de la época. Enseña que el rendimiento depende de la organización del trabajo. Un procesador rápido puede quedar esperando una entrada, una transferencia o una tarea de control. Separar funciones ayuda a reducir esas esperas, aunque exige mecanismos para coordinar los componentes. El mismo problema reaparece después entre CPU, aceleradores, red y almacenamiento. [1] [5]

### El Cray-1: una operación sobre una secuencia de datos

El Cray-1, asociado a 1976, llevó el procesamiento vectorial a aplicaciones científicas exigentes. Seymour Cray y su equipo combinaron esa arquitectura con una disposición compacta del sistema. La forma de la máquina reducía longitudes de cable; la refrigeración y el empaquetado permitían concentrar sus componentes. El diseño físico formaba parte de la solución al problema de rendimiento. [2]

Un vector es aquí una secuencia de valores. Para calcular `c[i] = a[i] + b[i]`, un programa escalar describe operaciones sobre elementos individuales. Una instrucción vectorial expresa el tratamiento de varios elementos de la secuencia. En una unidad segmentada, las distintas etapas de la operación pueden trabajar sobre elementos sucesivos: mientras uno avanza, otro entra. Existe un coste de arranque, por lo que las secuencias regulares y suficientemente largas aprovechan mejor la unidad. [2] [5]

El procesamiento vectorial requiere alimentar las unidades con datos. Accesos regulares a memoria facilitan esa tarea. Las dependencias entre elementos, los recorridos irregulares o las decisiones que cambian para cada dato dificultan aprovecharla. El compilador y la organización del algoritmo cuentan tanto como la disponibilidad de instrucciones vectoriales. [5] [9]

La vectorización tampoco desapareció cuando se extendieron los clústeres. Una máquina puede ejecutar programas independientes en muchos nodos y, dentro de cada procesador, aplicar instrucciones sobre varios datos. Son niveles diferentes de paralelismo que pueden combinarse. La distinción evita imaginar una sucesión en la que cada arquitectura elimina completamente a la anterior. [5]

## Clústeres, memoria y paso de mensajes

### Beowulf y los componentes estándar

Un clúster conecta varias computadoras para ejecutar trabajo coordinado. Sus nodos pueden construirse con componentes estándar, pero el sistema necesita red, software de ejecución y una organización adecuada de los datos. La capacidad agregada de sus memorias no forma automáticamente una memoria única que cualquier programa pueda usar sin cambios. [5]

En el verano de 1994, Thomas Sterling, Donald Becker y su equipo construyeron Beowulf en el centro Goddard de NASA. Emplearon PC, Linux y controladores de red desarrollados para el proyecto. James Fischer, responsable del proyecto de ciencias terrestres y espaciales, apoyó el trabajo. Beowulf fue un hito influyente en la construcción de sistemas paralelos con componentes comerciales y software accesible. [6]

La motivación incluía analizar los grandes conjuntos de datos producidos por satélites. El cambio reducía la dependencia de sistemas completos y herramientas incompatibles de un fabricante. Permitía experimentar con configuraciones y compartir mejoras. Sin embargo, el coste de las computadoras no eliminaba el trabajo de adaptar programas, administrar recursos ni superar límites de comunicación. [6] [5]

### Dónde están los datos

En la **memoria compartida**, varios núcleos pueden acceder a un espacio común de direcciones. Eso facilita compartir estructuras, pero también crea conflictos si dos tareas modifican el mismo dato sin coordinación. En sistemas NUMA, el tiempo de acceso depende de dónde se encuentre físicamente la memoria: una dirección accesible puede estar más lejos de un núcleo que de otro. [5]

En la **memoria distribuida**, cada nodo dispone de memoria local. Una tarea necesita comunicarse para obtener datos alojados en otro nodo. Esta organización permite aumentar la capacidad agregada añadiendo nodos, aunque obliga a decidir qué datos conserva cada uno y cuándo intercambiarlos. [5]

| Organización | Dónde se trabaja con los datos | Forma habitual de coordinación | Límite que debe atenderse |
| --- | --- | --- | --- |
| Procesamiento vectorial | Secuencias alimentadas a unidades vectoriales | Instrucciones vectoriales y dependencias del programa | Regularidad de accesos y suministro de datos |
| Memoria compartida | Espacio de direcciones común a varios núcleos | Hilos, sincronización y acceso compartido | Contención, coherencia y localidad NUMA |
| Memoria distribuida | Memoria local de cada nodo | Intercambio explícito de datos | Latencia, ancho de banda y partición |
| Sistema híbrido con aceleradores | Memorias de nodos y recursos CPU-GPU | Combinación de mensajes y ejecución local | Movimiento de datos y coordinación entre niveles |

La tabla compara aspectos que pueden coexistir; el procesamiento vectorial es una forma de ejecutar operaciones, mientras que compartida y distribuida describen organización de memoria. Un clúster híbrido puede incorporar todas esas posibilidades. [5] [9]

### MPI: acordar una interfaz, no una máquina

MPI significa *Message Passing Interface*, o interfaz de paso de mensajes. Es una especificación para escribir programas que intercambian datos entre procesos. Define qué deben hacer las operaciones; distintas bibliotecas implementan esa interfaz. El programa conserva la responsabilidad de descomponer su problema y usar correctamente las comunicaciones. [4] [5]

El esfuerzo de normalización partió de un taller celebrado en Williamsburg en abril de 1992. Participaron investigadores, laboratorios y fabricantes. Jack Dongarra, Rolf Hempel, Tony Hey y David Walker prepararon una propuesta preliminar; el foro integró aportaciones de sistemas de mensajes anteriores. La versión MPI 1.0 quedó fechada el 5 de mayo de 1994. [3] [4]

Las comunicaciones **punto a punto** intercambian información entre dos procesos. Las **colectivas** organizan una operación en un grupo: distribuir datos, reunir resultados o reducir valores mediante una suma, por ejemplo. Un comunicador delimita los procesos que participan y el contexto de esas comunicaciones. Esto permite construir programas con grupos de trabajo definidos. [4] [5]

Pensemos en una simulación de difusión de calor. Cada proceso calcula una región de la malla. Para actualizar puntos próximos al borde necesita temperaturas de regiones vecinas. Puede intercambiar una franja de datos, denominada habitualmente halo, y calcular el interior mientras se prepara el intercambio. Si todos esperan innecesariamente a todos en cada etapa, parte del paralelismo se pierde. [5]

La normalización facilitó la portabilidad, pero portar un programa no garantiza que conserve su velocidad. La biblioteca, la red, la partición de datos y el número de procesos alteran el comportamiento. La evolución de MPI incorporó nuevas funciones; MPI 2.0, de 1997, añadió, entre otras, entrada/salida paralela. MPI 4.1, de 2023, mantuvo y aclaró una interfaz mucho más amplia. [4] [5]

## GPU y arquitecturas heterogéneas

Una GPU es un procesador gráfico que también puede ejecutar determinados cálculos científicos. Ofrece abundante paralelismo para trabajar sobre muchos datos. Una CPU resulta útil para control y tareas con comportamientos diversos; una GPU puede acelerar regiones con suficiente trabajo paralelo. El reparto concreto depende del algoritmo y de la arquitectura. [5] [10]

Titan, presentado por Oak Ridge National Laboratory en octubre de 2012, combinaba una CPU AMD Opteron con un acelerador NVIDIA Tesla K20 en cada nodo. El anuncio describía aplicaciones de materiales, combustión, energía nuclear y clima. Su cifra de más de 20 PFLOP/s era un pico teórico anunciado, no el tiempo medido de esas aplicaciones. [10]

Usar un acelerador exige proporcionar trabajo y datos suficientes. Copiar una cantidad pequeña de datos, iniciar un cálculo breve y devolver inmediatamente el resultado puede consumir más tiempo que el cálculo útil. Mantener datos cerca de las unidades que los utilizan y agrupar operaciones ayuda a amortizar esos costes. [5] [9]

La distribución CPU-GPU tampoco es idéntica en todos los equipos. Algunas arquitecturas integran recursos más estrechamente y otras requieren intercambios entre memorias diferenciadas. La lista TOP500 de noviembre de 2025 muestra combinaciones de CPU con aceleradores AMD, Intel y NVIDIA. También incluye a Fugaku, basado en procesadores A64FX sin un acelerador GPU indicado en su ficha. Las GPU son una opción importante, no la definición de supercomputadora. [14]

![Comparación conceptual entre CPU para control y tareas variadas y GPU para abundantes operaciones paralelas, con el coste de mover datos y coordinar el trabajo.](../sitio/assets/img/explicacion-cpu-gpu.webp)

*CPU y GPU: distintas formas de repartir el trabajo. La cantidad de bloques es ilustrativa y no especifica núcleos o capacidad. Ambas arquitecturas pueden combinar formas de paralelismo; la GPU no acelera cualquier programa. Ilustración original de computo.org. [5] [9] [10] [14]*

## Cómo medir el rendimiento

### FLOPS, precisión y tiempo de solución

FLOP es una operación de coma flotante, empleada para representar y calcular con valores numéricos de precisión limitada. FLOP/s, también escrito FLOPS, es una tasa de operaciones por segundo. En el cómputo convencional de estas tasas, una suma y una multiplicación cuentan como operaciones distintas. Siempre importa qué operaciones y qué precisión incluye la medida. [11]

| Unidad de tasa | Operaciones de coma flotante por segundo |
| --- | --- |
| GFLOP/s | 10^9 |
| TFLOP/s | 10^12 |
| PFLOP/s | 10^15 |
| EFLOP/s | 10^18 |

Los prefijos son decimales. Un exa representa mil petas. Escribir las potencias evita ambigüedades al traducir nombres de números grandes entre idiomas. HPL, la prueba utilizada para clasificar TOP500, trabaja con sistemas lineales densos en doble precisión de 64 bits. [8] [11]

El **rendimiento teórico máximo** se calcula a partir de las capacidades del hardware. Como ejemplo hipotético, 32 núcleos a 3 GHz, capaces de realizar 16 FLOP por ciclo y núcleo, darían 1,536 TFLOP/s. El cálculo supone que todos mantienen esa frecuencia y ejecutan continuamente las operaciones previstas. [11]

El **rendimiento sostenido** procede de una ejecución concreta. Si un algoritmo contabiliza 2 × 10^12 operaciones y tarda 10 segundos, su tasa media es 200 GFLOP/s. Este ejemplo, calculado con Python, no describe una máquina real. Una comparación debe informar algoritmo, tamaño, precisión y tramo cronometrado: incluir carga de archivos o excluirla puede cambiar la conclusión. [5] [11]

Para una investigación suele ser más útil el **tiempo de solución**: cuánto tarda el flujo necesario para obtener el resultado. Interesa también si cabe en memoria, cuánto almacenamiento produce y qué recursos consume. Un sistema con mayor pico aritmético puede resultar menos adecuado para un programa dominado por comunicaciones o entrada/salida. [5] [9]

### TOP500 y LINPACK

TOP500 comenzó en junio de 1993 y publica ediciones semestrales. Ordena los sistemas por el mejor resultado LINPACK alcanzado, denominado **Rmax**. **Rpeak** representa el pico teórico. Jack Dongarra desarrolló el benchmark LINPACK; HPL proporciona una implementación paralela para computadoras de memoria distribuida. [7] [8] [11]

La prueba resuelve un sistema de ecuaciones lineales denso. Permite ajustar el tamaño y optimizar el software bajo reglas que incluyen factorización LU con pivoteo parcial. Ese trabajo regular favorece un uso intenso de las unidades aritméticas. La lista resulta útil para seguir una capacidad específica y comparar resultados bajo esa prueba. [8]

Una aplicación con matrices dispersas, accesos irregulares o muchas pequeñas comunicaciones puede comportarse de otra forma. En la edición de noviembre de 2025, El Capitan registró 1,809 EFLOP/s en HPL y 17,41 PFLOP/s en HPCG. Son pruebas distintas; la diferencia no representa una pérdida uniforme aplicable a cualquier programa. [8] [14]

## Memoria, comunicación y límites del escalado

### Calcular requiere mover datos

La **capacidad de memoria** indica cuánto puede almacenarse durante una ejecución. El **ancho de banda** indica cuántos bytes se transfieren por segundo. Tener espacio suficiente no garantiza alimentar rápidamente los procesadores. La localidad y la reutilización de datos en caché reducen tráfico hacia memoria principal. [5] [9]

Un ejemplo propio permite dimensionar el problema: una malla de 1000 × 1000 × 1000 puntos con seis campos de 8 bytes necesita 48 GB decimales. Esa cifra, calculada con Python, excluye temporales, halos y otras estructuras. Dividir la malla reparte almacenamiento, pero añade información de borde y comunicación. [5]

El modelo **Roofline**, descrito por Samuel Williams, Andrew Waterman y David Patterson en un informe de 2008, relaciona capacidad aritmética y memoria. Su intensidad operacional cuenta operaciones por byte transferido entre memoria principal y caché. Una expresión simplificada del límite es `R ≤ mínimo(Rpico, B × I)`, donde `B` es ancho de banda e `I` la intensidad. [9]

Supongamos un pico de 1000 GFLOP/s, un ancho de banda sostenido de 100 GB/s y una intensidad de 0,25 FLOP por byte. El producto es 25 GFLOP/s. Ése es el techo del modelo para ese trabajo, aunque las unidades aritméticas puedan realizar mucho más. El cálculo es didáctico; lograr siquiera ese techo requiere evitar otros límites. Reutilizar datos puede aumentar la intensidad y cambiar el límite dominante. [9]

### Latencia, sincronización y carga

La **latencia** es el coste temporal de iniciar y completar un intercambio pequeño. El ancho de banda limita las transferencias grandes. Muchos mensajes diminutos pagan repetidamente el coste inicial; agruparlos puede mejorar la eficiencia. La congestión y las esperas entre tareas añaden costes que no aparecen en el pico aritmético. [5]

El **equilibrio de carga** busca distribuir trabajo para mantener ocupados los recursos. Igual número de puntos no siempre significa igual trabajo: una región con refinamiento de malla o interacciones más complejas puede tardar más. En una barrera de sincronización, los procesos que terminan antes esperan al último. [5]

Al repartir un problema fijo entre más procesos, cada proceso recibe menos cálculo. Si los intercambios y las esperas disminuyen menos, adquieren mayor peso. Hay un punto en el que añadir recursos apenas ayuda, o incluso empeora el tiempo. Medir fases y comunicaciones permite identificarlo antes de solicitar una ejecución mayor. [5]

### Amdahl: un ejemplo calculado

La ley de Amdahl expresa un límite del paralelismo para un trabajo fijo. Sea `f` la fracción del tiempo original que permanece serial y `p` el número de unidades de cálculo. Suponiendo reparto perfecto del resto y ninguna sobrecarga, `T(p) = T(1) × [f + (1 − f)/p]`. La aceleración es `S(p) = T(1)/T(p)`. [5]

Supongamos una ejecución de 100 segundos, de los que 5 son seriales. Aquí `f = 0,05`: es una fracción del **tiempo**, no de las líneas de código. Los resultados siguientes se calcularon con Python mediante la fórmula anterior.

| Unidades p | Tiempo ideal, segundos | Aceleración S | Eficiencia S/p |
| --- | --- | --- | --- |
| 1 | 100,000 | 1,00 | 100,00 % |
| 2 | 52,500 | 1,90 | 95,24 % |
| 4 | 28,750 | 3,48 | 86,96 % |
| 8 | 16,875 | 5,93 | 74,07 % |
| 16 | 10,938 | 9,14 | 57,14 % |
| 64 | 6,484 | 15,42 | 24,10 % |

Con recursos ilimitados, el tiempo no baja de los 5 segundos seriales: la aceleración límite es 20. Con ocho unidades, añadir 2 segundos de sobrecarga eleva el tiempo a 18,875 segundos y reduce la aceleración a 5,30. Optimizar comunicación y parte serial puede ayudar más que aumentar el número de unidades. [5]

Este código permite reproducir la tabla sin medir el equipo que lo ejecuta:

```python
for p in (1, 2, 4, 8, 16, 64):
    tiempo = 100 * (0.05 + 0.95 / p)
    aceleracion = 100 / tiempo
    eficiencia = aceleracion / p
    print(p, tiempo, aceleracion, eficiencia)
```

El **escalado fuerte** mantiene fijo el problema y busca resolverlo antes. El **escalado débil** aumenta el problema junto con los recursos, manteniendo aproximadamente constante el trabajo por unidad. Resolver una malla mayor en un tiempo parecido puede ser un buen resultado de escalado débil, aunque el problema original deje de acelerarse. Son preguntas distintas, que deben declararse al publicar una gráfica de rendimiento. [5]

## Datos científicos: producir, analizar y conservar

### El flujo de datos también es parte del cálculo

Una simulación recibe condiciones iniciales, ejecuta etapas numéricas y produce datos para análisis. Un instrumento científico genera observaciones que deben organizarse y procesarse. En ambos casos, lectura, escritura y análisis pueden limitar el flujo completo, aunque la parte aritmética sea rápida. NASA vinculó Beowulf con datos de satélites; décadas después, los sistemas exascale siguen necesitando herramientas específicas de gestión de datos. [6] [16]

Un punto de control guarda un estado que permite continuar una ejecución. Escribirlo tiene un coste, pero puede evitar repetir todo el trabajo tras una interrupción. Los datos para análisis cumplen otra función: permiten investigar resultados y contrastar hipótesis. Decidir qué conservar exige considerar tanto capacidad y transferencia como utilidad científica. [5] [16]

La entrada/salida paralela distribuye el trabajo sobre almacenamiento, en vez de obligar a pasar todos los datos por un único proceso. Un sistema de archivos paralelo puede ofrecer esa infraestructura. Sin embargo, miles de escrituras pequeñas o una organización inadecuada de archivos pueden crear nuevos cuellos de botella. [4] [5]

### Análisis in situ y ADIOS

El análisis **in situ** procesa datos mientras se produce la simulación. Puede obtener medidas o visualizaciones sin escribir primero todos los estados completos. Reduce ciertos movimientos, pero también utiliza recursos durante la ejecución. Seleccionar resúmenes implica decidir qué preguntas se podrán responder después. [16]

ADIOS, el sistema adaptable de entrada/salida desarrollado por un equipo encabezado por Scott Klasky, permite describir variables y atributos autodescriptivos. Puede transportarlos a archivos o a memoria para análisis concurrente. Norbert Podhorszki y colaboradores de varias instituciones participaron en su evolución hacia una arquitectura modular. [16]

El ejemplo de WDMApp, dedicado a simulaciones de fusión, muestra una necesidad distinta del simple archivo final. ADIOS ayuda a intercambiar datos entre simulaciones de diferentes regiones del dispositivo y a realizar análisis mientras se ejecutan. La comunicación sirve para acoplar componentes científicos, además de repartir una sola operación. [16]

### Metadatos y reutilización

Un archivo numérico necesita contexto: unidades, significado de variables, origen de los datos y condiciones de producción. Los **metadatos** describen ese contexto. La **procedencia** documenta las transformaciones que llevaron a un resultado. Conservar código, parámetros y versiones ayuda a que otra persona comprenda y repita el flujo de investigación. [15]

En 2016, Mark Wilkinson y colaboradores publicaron los principios FAIR: datos localizables, accesibles, interoperables y reutilizables. Proponen identificadores persistentes, metadatos ricos, protocolos definidos, vocabularios compartidos y licencias claras. También contemplan autenticación y autorización cuando sean necesarias. Accesibilidad no obliga a eliminar controles sobre información sensible. [15]

FAIR ofrece criterios para organizar recursos, no una garantía de que una simulación sea científicamente correcta. Un conjunto bien descrito todavía necesita evaluación del modelo y de los resultados. La supercomputación útil combina capacidad de ejecución con decisiones que hacen esos resultados comprensibles y reutilizables. [15]

## De petascale a exascale: hitos medidos

Roadrunner alcanzó 1,026 PFLOP/s sostenidos en mayo de 2008. El sistema fue desarrollado por IBM, Los Alamos National Laboratory y la administración estadounidense de seguridad nuclear. Combinaba procesadores AMD Opteron con aceleradores IBM PowerXCell 8i; éstos no eran GPU. La medición precedió al traslado completo previsto a Los Alamos. [12]

Frontier superó el umbral de 1 EFLOP/s en HPL con un resultado de 1,102 EFLOP/s anunciado el 30 de mayo de 2022. Fue la primera máquina que lo demostró en esa prueba dentro de TOP500. Formular el hito con prueba y fecha evita confundirlo con picos teóricos o tasas obtenidas en otras precisiones. [13]

El recorrido se cierra con la **edición de noviembre de 2025** de TOP500. Los valores siguientes pertenecen a esa edición y no se presentan como clasificación de diciembre de 2026. Rmax procede de HPL; Rpeak es teórico. [14]

| Posición en noviembre de 2025 | Sistema y centro | Rmax, EFLOP/s | Rpeak, EFLOP/s |
| --- | --- | --- | --- |
| 1 | El Capitan, Lawrence Livermore, Estados Unidos | 1,809 | 2,82110 |
| 2 | Frontier, Oak Ridge, Estados Unidos | 1,353 | 2,05572 |
| 3 | Aurora, Argonne, Estados Unidos | 1,012 | 1,98001 |
| 4 | JUPITER Booster, Jülich, Alemania | 1,000 | 1,22628 |

JUPITER Booster alcanzó el umbral HPL en esa edición y fue el primer sistema europeo que lo hizo en TOP500. La tabla documenta un resultado de benchmark; elegir recursos para una aplicación requiere medir además su memoria, comunicación y tiempo de solución. [14] [5]

## Cronología de la supercomputación paralela

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1964 | Presentación del CDC 6600 | Diez procesadores periféricos descargan tareas del procesador central. [1] |
| 1976 | Cray-1 | Procesamiento vectorial combinado con diseño físico compacto. [2] |
| Abril de 1992 | Taller de Williamsburg | Comienza el esfuerzo de normalización del paso de mensajes que conduce a MPI. [3] |
| Junio de 1993 | Primera edición de TOP500 | Se establece una serie semestral basada en LINPACK. [11] |
| 5 de mayo de 1994 | MPI 1.0 | Interfaz común para programas de paso de mensajes. [4] |
| Verano de 1994 | Beowulf en NASA Goddard | PC, Linux y red para construir un clúster científico. [6] |
| 18 de julio de 1997 | MPI 2.0 | Extensiones que incluyen entrada/salida paralela. [4] |
| Mayo de 2008 | Roadrunner alcanza 1,026 PFLOP/s sostenidos | Arquitectura híbrida con aceleradores PowerXCell. [12] |
| Octubre de 2008 | Informe técnico Roofline | Relaciona intensidad operacional, memoria y capacidad aritmética. [9] |
| Octubre de 2012 | Presentación de Titan | Combinación CPU-GPU preparada para aplicaciones científicas. [10] |
| Marzo de 2016 | Publicación de los principios FAIR | Criterios para describir, acceder y reutilizar datos científicos. [15] |
| 30 de mayo de 2022 | Frontier registra 1,102 EFLOP/s en HPL | Umbral exascale demostrado en TOP500. [13] |
| Noviembre de 2025 | Cuatro sistemas alcanzan al menos 1 EFLOP/s en HPL en TOP500 | El Capitan encabeza la edición; JUPITER Booster alcanza el umbral. [14] |

## Glosario breve

- **Nodo:** computadora que integra recursos de cálculo, memoria y red dentro de un sistema mayor. [5]
- **Vectorización:** organización de operaciones para tratar secuencias de datos mediante recursos vectoriales. [5]
- **Acelerador:** recurso especializado que ejecuta una parte del cálculo junto con los procesadores principales. [10] [12]
- **MPI:** especificación de interfaz para comunicaciones entre procesos paralelos. [4]
- **FLOP/s:** tasa de operaciones de coma flotante por segundo; debe acompañarse de precisión y contexto. [11]
- **Rmax y Rpeak:** rendimiento LINPACK máximo alcanzado y pico teórico, respectivamente. [7]
- **Latencia:** coste temporal de una comunicación pequeña; distinto del volumen transferible por segundo. [5]
- **Intensidad operacional:** operaciones por byte transferido en el nivel de memoria considerado. [9]
- **Escalado fuerte y débil:** estudio de un problema fijo o de un problema que crece con los recursos. [5]
- **In situ:** análisis de datos durante la ejecución que los produce. [16]
- **Metadatos:** información que describe datos y facilita interpretarlos y reutilizarlos. [15]
- **Exascale:** escala de 10^18 operaciones por segundo, que requiere especificar prueba, precisión y fecha. [13]

## Actividades con respuestas

### 1. Identificar la medida

Una ficha anuncia un pico de 2 EFLOP/s. Una prueba HPL obtiene 1,3 EFLOP/s. ¿Qué valor usaría TOP500 para ordenar el sistema? ¿Se conoce con ello el tiempo de una simulación climática?

**Respuesta:** usaría el Rmax de 1,3 EFLOP/s. El pico describe capacidad teórica. El tiempo climático requiere ejecutar y medir su propio programa con un problema definido. [7] [8]

### 2. Explorar la parte serial

Reproduce el ejemplo de Amdahl. Cambia la fracción serial al 1 % y utiliza 64 unidades. ¿Qué tiempo y aceleración ideales obtienes? ¿Cuál es la aceleración límite?

**Respuesta:** el cálculo da 2,546875 segundos y una aceleración aproximada de 39,26. El límite con unidades ilimitadas es 100. Son resultados del modelo ideal, sin comunicación ni otras sobrecargas. [5]

### 3. Decidir cómo repartir una malla

Cuatro procesos calculan cuatro regiones de una malla térmica. ¿Qué deben compartir para actualizar sus bordes? ¿Qué ocurre si uno tarda mucho más antes de una barrera?

**Respuesta:** deben intercambiar los valores vecinos necesarios, por ejemplo mediante halos. En una barrera, los procesos rápidos esperan al último. Reducir el desequilibrio o reorganizar las comunicaciones puede ser más útil que añadir procesos. [5]

### 4. Preparar datos reutilizables

Diseña una ficha para un archivo de temperaturas de una simulación. Incluye seis campos y explica por qué guardar sólo el archivo puede resultar insuficiente.

**Respuesta orientativa:** identificador persistente; unidades y significado de variables; geometría de la malla; instante simulado; modelo, código, versión y parámetros; procedencia y condiciones de reutilización. Sin ese contexto puede ser imposible interpretar valores, repetir el cálculo o comprobar si dos conjuntos son comparables. La propuesta aplica los principios FAIR sin exigir una herramienta concreta. [15]

## Referencias

[1]: https://www.computerhistory.org/timeline/1964/ "Computer History Museum — 1964 | Timeline of Computer History"
[2]: https://www.computerhistory.org/revolution/supercomputers/10/7 "Computer History Museum — The Cray-1 Supercomputer"
[3]: https://www.mpi-forum.org/docs/mpi-3.1/mpi31-report/node8.htm "MPI Forum — Background of MPI-1.0"
[4]: https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/mpi41-report.htm "MPI Forum — MPI: A Message-Passing Interface Standard Version 4.1"
[5]: https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial "Lawrence Livermore National Laboratory — Introduction to Parallel Computing Tutorial"
[6]: https://spinoff.nasa.gov/Spinoff2020/it_1.html "NASA — Beowulf Clusters Make Supercomputing Accessible"
[7]: https://top500.org/project/top500_description/ "TOP500 — TOP500 Description"
[8]: https://top500.org/project/linpack/ "TOP500 — The Linpack Benchmark"
[9]: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/Archive/EECS-2008-134.pdf "University of California, Berkeley — Roofline: An Insightful Visual Performance Model for Floating-Point Programs and Multicore Architectures"
[10]: https://www.olcf.ornl.gov/2012/10/29/ornl-debuts-titan-supercomputer/ "Oak Ridge Leadership Computing Facility — ORNL Debuts Titan Supercomputer"
[11]: https://top500.org/resources/frequently-asked-questions/ "TOP500 — Frequently Asked Questions"
[12]: https://www.osti.gov/biblio/987139 "DOE Office of Scientific and Technical Information — Roadrunner Supercomputer Breaks the Petaflop Barrier"
[13]: https://www.top500.org/news/ornls-frontier-first-to-break-the-exaflop-ceiling/ "TOP500 — ORNL's Frontier First to Break the Exaflop Ceiling"
[14]: https://top500.org/lists/top500/2025/11/ "TOP500 — November 2025"
[15]: https://www.nature.com/articles/sdata201618 "Scientific Data — The FAIR Guiding Principles for scientific data management and stewardship"
[16]: https://www.olcf.ornl.gov/2024/05/20/exascales-new-frontier-adios/ "Oak Ridge Leadership Computing Facility — Exascale’s New Frontier: ADIOS"
