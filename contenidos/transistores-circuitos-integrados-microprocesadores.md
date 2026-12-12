# Transistores, circuitos integrados y microprocesadores

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

Un transistor controla una corriente eléctrica mediante una señal aplicada a sus terminales. Puede amplificar una señal o actuar como elemento de conmutación. Un circuito integrado reúne dispositivos y conexiones en una misma estructura de fabricación. Un microprocesador aplica esa integración a la unidad central de procesamiento, o CPU. Son tres niveles relacionados: el dispositivo físico, el circuito y la máquina que interpreta instrucciones. [1] [4] [9]

Entre 1947 y 2025, la evolución de estos niveles cambió tanto la construcción de los equipos como la manera de diseñarlos. La reducción de tamaño permitió incorporar más funciones. También exigió controlar superficies, materiales, interconexiones y calor. El número de transistores es una medida de complejidad, pero el funcionamiento de un procesador depende de cómo se organizan y de cómo llegan los datos hasta ellos. [11] [15]

## Del material semiconductor a una señal digital

### Portadores, dopaje y campo eléctrico

El silicio es un semiconductor: su conducción puede modificarse mediante la composición del material y los campos eléctricos aplicados. En el dispositivo interesa controlar los portadores móviles de carga. Entre ellos están los electrones y los huecos. Un hueco describe la ausencia de un electrón en un estado que podría ocupar; su desplazamiento se trata como el de una carga positiva.

El dopaje introduce cantidades controladas de otros elementos para modificar la población de portadores. En una región de tipo n predominan los electrones; en una de tipo p predominan los huecos. Estas etiquetas indican el tipo de portador mayoritario, no que todo el trozo de material tenga una carga eléctrica neta negativa o positiva. La concentración y la distribución del dopaje forman parte del diseño del dispositivo. [5] [12]

Cuando distintas regiones y electrodos se combinan, sus tensiones modifican el movimiento de las cargas. La geometría importa: una separación menor entre terminales puede favorecer la velocidad, pero también permitir que un terminal altere una región que debía controlar otro. Este problema aparece en el estudio de los MOSFET pequeños como efecto de canal corto. [12]

### El MOSFET como dispositivo de puerta aislada

MOSFET significa transistor de efecto de campo metal-óxido-semiconductor. En una descripción introductoria tiene una puerta, una fuente y un drenador; el cuerpo del semiconductor constituye otro terminal. La puerta está separada del semiconductor por un aislante. Su campo eléctrico modifica la concentración de portadores cerca de la superficie y controla un canal conductor entre fuente y drenador. [5] [12]

En un MOSFET de canal n de enriquecimiento, una tensión suficiente de puerta respecto de la fuente permite formar el canal de electrones. La tensión umbral caracteriza aproximadamente el comienzo de una conducción apreciable. Los dispositivos de canal p requieren la polaridad correspondiente y emplean huecos. Para estudiar lógica digital suele simplificarse cada transistor como un interruptor gobernado por tensión. [6]

Esa simplificación es útil para razonar sobre conexiones, pero deja fuera la corriente residual, las capacitancias y el tiempo de respuesta. Tampoco basta con decir que una puerta aislada nunca consume corriente. El circuito necesita cargar y descargar sus capacitancias; los dispositivos reales presentan fugas. La tensión de control regula el dispositivo, mientras la fuente de alimentación aporta la energía que utiliza el circuito. [12] [14]

El nombre MOS conserva la historia de una estructura de metal, óxido y semiconductor. Los procesos posteriores cambiaron materiales y geometrías. La propiedad central sigue siendo el control electrostático del canal mediante una puerta aislada. [5] [15]

### Cómo aparecen los ceros y unos

Un circuito digital asigna significado binario a intervalos de tensión. Los valores físicos son continuos; las categorías lógicas son discretas. Una salida válida debe encontrarse dentro de un intervalo que la entrada siguiente pueda reconocer. La diferencia entre los límites de salida y entrada proporciona un margen de ruido. [6]

Por eso una señal digital no necesita tener una tensión absolutamente exacta. Necesita permanecer dentro del intervalo permitido y llegar a tiempo. Cerca de la transición entre estados puede quedar fuera de los márgenes válidos. Las reglas eléctricas y temporales permiten conectar muchas etapas sin que pequeñas perturbaciones destruyan la información. [6]

Un inversor CMOS conecta su salida a la alimentación mediante un transistor de canal p y a tierra mediante uno de canal n. Con entrada baja conduce el primero y la salida queda alta. Con entrada alta conduce el segundo y la salida queda baja. En los estados ideales estables no hay un camino conductor completo entre alimentación y tierra. [6]

Al cambiar la entrada, la salida tarda en cargar o descargar su capacitancia. Ese retardo de propagación limita la rapidez de una cadena de puertas. Las puertas NAND y NOR combinan varios transistores para producir funciones booleanas. Los biestables añaden almacenamiento de estado; a partir de estas piezas pueden construirse registros y circuitos secuenciales. Un transistor aislado, por tanto, no equivale automáticamente a un bit almacenado. [6]

## Bell Labs y el transistor de 1947

Bell Telephone Laboratories buscaba alternativas a las válvulas y a los interruptores electromecánicos de sus sistemas telefónicos. Mervin Kelly impulsó la investigación de estado sólido. William Shockley organizó un grupo que investigó amplificadores controlados mediante campos eléctricos. Sus primeros intentos no funcionaron como esperaba. [1]

John Bardeen propuso que las cargas asociadas a estados de la superficie impedían que el campo penetrara como se había previsto. Walter Brattain investigó experimentalmente esos fenómenos con Bardeen. El 16 de diciembre de 1947 obtuvieron amplificación en un pequeño fragmento de germanio con dos contactos de oro muy próximos. La señal aplicada a un contacto modulaba la corriente del otro. [1]

El dispositivo era un transistor de contactos puntuales. Su funcionamiento y su construcción diferían del MOSFET de puerta aislada que después dominaría la integración digital. La delicadeza de los contactos también planteaba dificultades de fabricación y uso. [1] [5]

El 23 de diciembre lo demostraron a responsables del laboratorio. Bell Labs lo anunció públicamente el 30 de junio de 1948. Separar estas fechas permite distinguir el resultado experimental, su presentación interna y su comunicación pública. John Pierce propuso el nombre transistor. [1]

Bardeen, Brattain y Shockley recibieron conjuntamente el Nobel de Física de 1956 por sus investigaciones sobre semiconductores y el descubrimiento del efecto transistor. Sus aportes se complementaron: teoría de superficies, experimentación y dirección de la investigación. La explicación del descubrimiento también requiere el contexto institucional y el trabajo de materiales del laboratorio. [1] [2]

El transistor hizo posible construir circuitos sin la estructura de una válvula al vacío. Sin embargo, sustituir cada válvula por un transistor separado dejaba otro problema: conectar y ensamblar muchos componentes. La historia del circuito integrado comienza con ese límite de organización y fabricación. [3]

## Kilby, Noyce y la integración de circuitos

### La demostración de Kilby

El 12 de septiembre de 1958, Jack Kilby, de Texas Instruments, construyó un oscilador con elementos semiconductores que realizaban funciones de transistor, resistencia y condensador. Su prototipo empleaba germanio y conexiones finas de oro entre los elementos. Una semana después demostró un amplificador. [3]

El resultado mostraba que podían obtenerse funciones activas y pasivas con material semiconductor. Una función activa controla o amplifica señales; una pasiva, como una resistencia o un condensador, modifica la corriente o almacena energía. Reunir esas funciones reducía la dependencia de componentes fabricados y montados por separado. [3]

Texas Instruments anunció el concepto en marzo de 1959 y ofreció el biestable Type 502 en marzo de 1960. Sus conexiones volantes dificultaban una producción práctica; se enviaron pocas unidades para evaluación. Demostrar una idea funcional y disponer de una técnica reproducible de fabricación eran etapas diferentes. [3]

### La estructura monolítica de Noyce

Robert Noyce, de Fairchild Semiconductor, aprovechó el proceso planar de Jean Hoerni. Propuso fabricar dispositivos en silicio y conectarlos con líneas metálicas depositadas sobre una capa protectora de óxido. Así podían definirse las conexiones como parte del proceso de fabricación, en vez de tender hilos individuales entre elementos diminutos. [4]

Noyce presentó su patente en julio de 1959. Un equipo de ingenieros de Fairchild produjo circuitos monolíticos funcionales en mayo de 1960. También era necesario aislar eléctricamente los dispositivos que compartían el sustrato. El equipo adoptó un método de uniones p-n polarizadas en inversa patentado por Kurt Lehovec. [4]

Monolítico significa aquí que los dispositivos y sus conexiones se forman en una misma estructura de semiconductor. No implica que desaparezcan todos los componentes externos: alimentación, encapsulado y conexiones con otros circuitos siguen siendo necesarios. [4]

Kilby y Noyce resolvieron aspectos distintos del problema. Kilby demostró circuitos con sus elementos formados a partir de semiconductor. Noyce propuso una interconexión compatible con la fabricación planar. Hoerni, Lehovec y los equipos de proceso contribuyeron a convertir esas ideas en dispositivos producibles. La disputa de patentes entre empresas forma parte de esa historia, pero no sustituye la explicación técnica de los aportes. [3] [4]

## MOSFET y familias de lógica

Mohamed M. Atalla y Dawon Kahng lograron un transistor de efecto de campo de puerta aislada en Bell Labs en 1959. Su demostración se sitúa en 1960. El tratamiento de la interfaz entre silicio y óxido redujo los estados superficiales que habían obstaculizado dispositivos anteriores. El control de una superficie permitió realizar una idea de amplificación por campo que llevaba décadas planteándose. [5]

Los primeros MOS no fueron adoptados de inmediato por Bell Labs. Su velocidad y su relación con las necesidades telefónicas no favorecieron esa decisión. Fairchild y RCA exploraron sus posibilidades, y los dispositivos MOS llegaron al mercado en 1964. Una invención, su comercialización y su predominio industrial pueden estar separados por años. [5]

Una familia lógica reúne circuitos con reglas eléctricas compatibles y una técnica común de implementación. Los diseñadores comparan tensión de alimentación, niveles de señal, retardo, consumo y carga que una salida puede manejar. Tener la misma función NAND no garantiza que dos circuitos puedan conectarse directamente. [6] [7]

| Tecnología o familia | Cómo implementa la lógica | Aporte y compromiso principal |
| --- | --- | --- |
| DTL, lógica diodo-transistor | Combina diodos y transistores | Fue una de las primeras bases de líneas de circuitos integrados de gran volumen. [7] |
| TTL, lógica transistor-transistor | Emplea transistores para las funciones de entrada y salida | Amplió el mercado de lógica estándar con ventajas de velocidad, coste y variedad de funciones. [7] |
| MOS de canal p o canal n | Utiliza dispositivos MOS de una misma clase de canal | Facilitó la integración de funciones complejas; el circuito y el proceso determinaban sus compromisos de velocidad y potencia. [5] [9] |
| CMOS, MOS complementario | Combina canales p y n | Reduce el consumo ideal en reposo y permite gran integración; al conmutar consume energía y en dispositivos reales hay fugas. [8] [14] |

James Buie presentó una patente de TTL en 1961. Thomas Longo dirigió la familia SUHL de Sylvania en 1963. Texas Instruments introdujo después SN5400 y anunció SN7400 en 1966. La normalización de funciones y compatibilidades permitió ensamblar sistemas con piezas de distintos proveedores. [7]

En 1963, Chih-Tang Sah y Frank Wanlass describieron la configuración complementaria MOS. Wanlass patentó la idea. RCA desarrolló producción de CMOS, incluida la familia CD4000 en 1968. Las primeras aplicaciones de gran volumen favorecieron el bajo consumo, mientras las mejoras de proceso permitieron después competir en velocidad. [8]

## Qué integra un microprocesador

Una CPU reúne circuitos que interpretan instrucciones y operan sobre datos. Sus registros mantienen valores de trabajo; una unidad aritmético-lógica realiza operaciones; el control selecciona qué ocurre en cada paso. El contador de programa identifica la instrucción que debe buscarse. Un microprocesador coloca esas funciones de CPU en un circuito integrado, pero puede necesitar memorias y circuitos de entrada y salida externos. [6] [9]

### El 4004 y sus colaboradores

En 1971, Intel reunió una CPU de 4 bits en el 4004, integrante del conjunto MCS-4. Ted Hoff y Stanley Mazor concibieron la CPU integrada. Federico Faggin realizó el diseño con tecnología MOS de puerta de silicio, asistido por Masatoshi Shima. El chip contenía unos 2 300 transistores. [9]

El ancho de 4 bits describe su tratamiento básico de datos, no el tamaño máximo de todos los problemas que podía resolver. Un programa puede construir operaciones mayores mediante varias instrucciones. Tampoco había una computadora completa dentro del 4004: el conjunto requería componentes de apoyo. [6] [9]

La novedad práctica de una CPU programable era que parte del comportamiento del sistema podía cambiarse mediante instrucciones, sin rediseñar todas sus conexiones físicas. Las mismas clases de operaciones podían organizarse de formas distintas para cada aplicación. La integración reducía el espacio y las conexiones necesarios para realizar la CPU. [6] [9]

### Otras rutas tempranas

La prioridad cambia según se considere una sección de CPU, un conjunto de chips o una CPU completa monolítica. Lee Boysel diseñó en 1969 el AL-1 de Four-Phase Systems, una sección de CPU de 8 bits. Steve Geller y Ray Holt diseñaron en 1970 el conjunto MP944 para un computador de datos aéreos del F-14A, implementado con seis chips. Estas soluciones pertenecen al mismo proceso de integración, aunque su organización era diferente de la del 4004. [9]

El Intel 8008, anunciado en 1972, fue un diseño de 8 bits destinado inicialmente a CTC, después Datapoint. Texas Instruments construyó prototipos de una función equivalente, TMX1795, que no ofreció comercialmente. Intel 8080 y Motorola 6800, de 1974, ayudaron a extender la aceptación del microprocesador. Después aparecieron diseños como MOS Technology 6502 y Zilog Z80. [9]

Un microcontrolador integra una CPU con funciones de apoyo para controlar una aplicación. Frente a la CPU aislada, suele reunir memoria y periféricos en el mismo dispositivo. Esta distinción ayuda a entender por qué integrar la CPU y reunir un sistema completo son hitos relacionados, pero diferentes. [9]

## ISA y microarquitectura: instrucciones y realización

La arquitectura del conjunto de instrucciones, o ISA, define la interfaz de máquina visible para el software. Especifica instrucciones, registros accesibles, formatos y efectos de las operaciones. Una suma debe producir el resultado definido para sus operandos; una carga debe obtener datos de memoria según las reglas de la arquitectura. [13]

La microarquitectura es la organización interna que ejecuta esa interfaz. Decide cómo se distribuye el trabajo, cuántas unidades de cálculo hay y cómo se coordinan. Dos procesadores pueden implementar la misma ISA con estructuras diferentes. El manual RISC-V de Berkeley de 2016, por ejemplo, expresa el objetivo de admitir realizaciones en orden, fuera de orden o microprogramadas, sin fijar una única tecnología. [13]

En un diseño sencillo, las instrucciones avanzan siguiendo una secuencia directa. En uno segmentado, diferentes instrucciones ocupan simultáneamente etapas de búsqueda, decodificación y ejecución. La segmentación puede aumentar la cantidad de instrucciones completadas por unidad de tiempo, aunque añade registros y restricciones temporales. No elimina las dependencias entre operaciones. [6]

Una realización fuera de orden puede aprovechar operaciones listas mientras otras esperan. Debe mantener el comportamiento que exige la ISA. Si una instrucción necesita el resultado de otra, el diseñador no puede ignorar esa relación para ganar velocidad. La libertad de implementación existe dentro de unas reglas observables. [13]

Compartir ISA tampoco basta por sí solo para ejecutar cualquier programa ya compilado. La interfaz binaria de aplicación, o ABI, incluye convenciones como el uso de registros y la representación de datos. También importan bibliotecas, sistema operativo y dispositivos esperados por el programa. La compatibilidad de instrucciones es una capa de una compatibilidad mayor. [13]

La frecuencia de reloj mide ciclos por segundo. El rendimiento mide cuánto trabajo se completa en un tiempo dado. Un procesador puede necesitar distintos números de ciclos para ejecutar un programa, y puede esperar datos de memoria. Compararlo sólo por gigahercios omite esas diferencias. [6]

## La memoria también es un circuito integrado

Los registros y la memoria conservan información mediante estados físicos. En una SRAM, memoria estática de acceso aleatorio, la celda mantiene su estado mediante un circuito realimentado mientras recibe alimentación. La estructura habitual utiliza varios transistores por bit. En una DRAM, memoria dinámica, el dato se representa mediante carga en un condensador y un transistor permite acceder a ella. [6] [10]

La carga de una celda DRAM se pierde gradualmente. El sistema debe refrescarla, recuperando y restaurando los datos de forma periódica. Estática y dinámica distinguen mecanismos de conservación, no permanencia después de desconectar la alimentación. Ambas son memorias volátiles. [10]

Robert Dennard, de IBM, concibió en 1966 una celda DRAM de un transistor con condensador; la patente fue concedida en 1968. Intel introdujo en 1970 una DRAM de aproximadamente un kilobit con celdas de tres transistores. La idea de Dennard y la organización de esa primera memoria comercial no deben confundirse. [10]

La densidad favorece a la DRAM para almacenar cantidades mayores de información. La SRAM se utiliza en memorias próximas a la CPU, como cachés, para reducir el tiempo de acceso. La jerarquía de memoria aprovecha la localidad: los programas suelen volver a usar datos o instrucciones recientes y acceder a posiciones próximas. Una pequeña memoria rápida puede atender una parte importante de los accesos. [6]

Aumentar la capacidad no resuelve por sí solo todos los problemas. También cuentan la latencia, o tiempo de respuesta de un acceso, y el ancho de banda, o cantidad de datos transferidos por unidad de tiempo. El movimiento entre memoria y lógica requiere interconexiones y energía. La integración avanzada busca mejorar esas relaciones además de aumentar el número de dispositivos. [6] [15]

## Fabricar chips: patrones, conexiones y rendimiento de producción

La fabricación parte de una oblea de semiconductor sobre la que se forman muchos dados, o unidades de circuito. Las etapas de crecimiento o depósito crean capas; el dopaje define propiedades de regiones; el grabado retira material. La litografía delimita patrones para realizar esas operaciones en posiciones específicas. [12] [15]

El artículo de Dennard y sus colaboradores de 1974 describe, por ejemplo, dispositivos experimentales fabricados con varias máscaras, óxido de puerta, polisilicio e implantación iónica. Una máscara no representa el chip entero: interviene en la definición de una etapa. Los circuitos modernos requieren combinar numerosas operaciones y niveles de conexión. [12] [15]

Los transistores necesitan contactos y líneas conductoras para formar circuitos. Esas líneas añaden resistencia y capacitancia. Reducir su anchura puede aumentar la resistencia; acercarlas cambia el acoplamiento capacitivo. Una puerta más rápida puede encontrar su límite en las conexiones que debe manejar. [15]

El rendimiento de fabricación es la proporción de unidades que cumplen los requisitos. Defectos, variación del proceso y complejidad afectan al coste de cada dado funcional. La reducción de tamaño sólo resulta económicamente útil cuando se combina con fabricación suficientemente repetible y pruebas adecuadas. [11] [15]

La litografía ultravioleta extrema, o EUV, permite definir patrones pequeños con menos etapas que algunas estrategias de patronado múltiple. No sustituye el control de todos los demás procesos. La hoja de ruta IEEE de 2024 relaciona la litografía con las reglas de diseño, el coste y la complejidad de fabricación. [15]

Los nombres comerciales de nodo, como 7 nm o 2 nm, identifican generaciones tecnológicas. Ya no representan una única dimensión común de todos los transistores. La longitud de puerta, el paso entre puertas y el paso de las líneas metálicas son medidas diferentes. IEEE señala la falta de consenso entre fabricantes para nombrar nodos. [15]

La integración puede realizarse también mediante chiplets: dados separados que se conectan dentro de un conjunto. El apilamiento aproxima funciones en la dirección vertical. Estas técnicas permiten repartir memoria, lógica o entrada y salida entre estructuras distintas, pero añaden problemas de pruebas, conexiones, alimentación y evacuación del calor. [15]

## Ley de Moore, escalado y límites térmicos

### Dos ideas que conviene separar

Gordon Moore publicó en abril de 1965 una proyección sobre el número de componentes por circuito integrado que ofrecía el mínimo coste por componente. Observó una duplicación aproximadamente anual y proyectó unos 65 000 componentes para 1975. En ese último año revisó la tendencia hacia una duplicación cada dos años. [11]

La ley de Moore describe una trayectoria de complejidad y economía de integración. No establece que todos los programas dupliquen su velocidad con una periodicidad fija. Memorias y procesadores presentan densidades distintas; más transistores pueden destinarse a capacidad, funciones adicionales o paralelismo. [11] [15]

El escalado de campo constante aborda otra cuestión: qué cambios físicos permiten reducir un MOSFET conservando unas condiciones eléctricas semejantes. Dennard, Fritz Gaensslen, Hwa-Nien Yu, V. Leo Rideout, Ernest Bassous y André LeBlanc publicaron en 1974 un estudio de dispositivos pequeños y sus relaciones de escalado. [12]

En el modelo se reducen dimensiones y tensiones por un mismo factor, y se modifica el dopaje. La corriente y la potencia por dispositivo disminuyen; el menor tamaño permite aumentar la densidad. Pero el propio artículo identifica un límite: la conducción subumbral no escala de la misma forma a temperatura ambiente. Un modelo de escalado exige hipótesis físicas, mientras la ley de Moore describe una tendencia de la industria. [12]

### Por qué más frecuencia exige más energía

La potencia dinámica de un circuito CMOS puede aproximarse mediante `P ≈ α C V² f`. Aquí `C` es la capacitancia efectiva, `V` la tensión de alimentación y `f` la frecuencia. El factor `α` expresa la actividad de conmutación según la convención utilizada. La fórmula resume la energía necesaria para cargar y descargar nodos; no calcula toda la potencia del chip. [14]

Con la misma capacitancia, tensión y actividad, aumentar la frecuencia aumenta la potencia dinámica. Reducir la tensión tiene un efecto cuadrático en este modelo, pero también cambia la velocidad y los márgenes de funcionamiento. La potencia estática por fugas añade otro término incluso cuando una parte del circuito no conmuta. [14]

El calor debe atravesar el dispositivo, las interfaces y el sistema de refrigeración. La potencia por unidad de área dificulta esa evacuación. Los transistores más densos y las estructuras apiladas pueden concentrar generación de calor en regiones pequeñas; las interconexiones y la distribución de alimentación añaden restricciones. [15]

Las geometrías FinFET y de puerta envolvente, o GAA, mejoran el control del canal al rodearlo desde varias caras. Las nanosheets emplean láminas de canal en una estructura tridimensional. Estas soluciones ayudan a controlar los dispositivos pequeños, pero requieren nuevas decisiones sobre materiales, capacitancias, fabricación y disipación. [14] [15]

El diseñador puede reducir actividad innecesaria, detener el reloj de bloques inactivos o desconectar su alimentación cuando sea apropiado. También puede repartir trabajo entre unidades, con el coste de coordinación correspondiente. Más recursos físicos sólo ayudan si la tarea y la organización del circuito permiten utilizarlos dentro del presupuesto de potencia. [13] [14] [15]

### Un cierre documentado en 2025

TSMC informa que su tecnología N2 inició producción en volumen en el cuarto trimestre de 2025 y utiliza transistores nanosheet. Ese es el último acontecimiento de este recorrido. Se trata de un hecho de fabricación atribuido a la empresa, distinto de una demostración experimental o de la disponibilidad de todos los productos que utilizarán el proceso. [16]

El cierre conecta los extremos de la historia: controlar la superficie de un semiconductor permitió el transistor; controlar sus interfaces y conexiones hizo posible integrar circuitos; controlar geometría, organización y energía sigue condicionando la fabricación de procesadores. Las previsiones futuras de hojas de ruta no son acontecimientos ya realizados. [1] [5] [15]

## Cronología: de la amplificación a la fabricación tridimensional

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 16 y 23 de diciembre de 1947 | Bardeen y Brattain obtienen amplificación y después la demuestran internamente. | Primer funcionamiento y presentación a responsables son etapas distintas. [1] |
| 30 de junio de 1948 | Bell Labs anuncia públicamente el transistor. | Comunicación pública posterior al experimento. [1] |
| 1956 | Nobel de Física para Bardeen, Brattain y Shockley. | Reconocimiento a investigaciones sobre semiconductores y efecto transistor. [2] |
| Septiembre de 1958 | Kilby demuestra su oscilador semiconductor. | Las conexiones volantes aún limitan la fabricación práctica. [3] |
| Julio de 1959 | Noyce presenta su patente de estructura integrada. | Interconexión metálica sobre óxido y proceso planar de Hoerni. [4] |
| 1959–1960 | Atalla y Kahng logran y demuestran el MOSFET. | El control de la interfaz silicio-óxido permite la puerta aislada. [5] |
| Mayo de 1960 | Fairchild obtiene circuitos monolíticos funcionales. | Realización por un equipo de ingeniería de la propuesta de Noyce. [4] |
| 1963 | Se presentan SUHL TTL y la configuración CMOS. | Distintas soluciones a velocidad, compatibilidad y consumo. [7] [8] |
| 1965 | Moore publica su proyección de integración. | Relaciona complejidad y coste por componente. [11] |
| 1966–1970 | Dennard concibe DRAM; se concede la patente y aparece una DRAM comercial de Intel. | La celda propuesta y la celda del producto Intel son distintas. [10] |
| 1969–1970 | AL-1 y MP944 exploran otras integraciones de CPU. | Sección de CPU y conjunto de chips, respectivamente. [9] |
| 1971–1972 | Intel desarrolla el 4004 y anuncia el 8008. | CPU monolíticas de 4 y 8 bits con componentes externos de apoyo. [9] |
| 1974 | Llegan 8080 y 6800; se publica el estudio de escalado de Dennard y colaboradores. | Evolución de procesadores y formulación física del escalado. [9] [12] |
| 1975 | Moore revisa su proyección hacia duplicación bienal. | Cambio de ritmo previsto, no regla de velocidad del software. [11] |
| 2016 | Berkeley publica la versión 2.1 del manual RISC-V. | Ejemplo explícito de ISA que admite distintas microarquitecturas. [13] |
| 2024 | IEEE publica la hoja de ruta More Moore consultada. | Identifica restricciones de interconexión, coste, energía y calor. [15] |
| Cuarto trimestre de 2025 | TSMC sitúa el inicio de producción en volumen de N2. | Fabricación con nanosheets según la empresa. [16] |

## Glosario breve

- **Transistor:** dispositivo que controla corriente y puede utilizarse para amplificar o conmutar.
- **Dopaje:** introducción controlada de impurezas para modificar los portadores de un semiconductor.
- **MOSFET:** transistor de efecto de campo con puerta aislada que controla un canal conductor.
- **CMOS:** configuración que combina transistores MOS de canal p y n.
- **Circuito monolítico:** circuito cuyos dispositivos y conexiones se forman en una misma estructura de semiconductor.
- **ISA:** definición de las instrucciones y del estado de máquina visible para el software.
- **Microarquitectura:** organización interna que ejecuta una ISA.
- **DRAM:** memoria que conserva bits como carga y necesita refresco.
- **Latencia:** tiempo de respuesta de una operación o acceso.
- **Rendimiento de fabricación:** proporción de unidades producidas que cumplen los requisitos.
- **Nodo tecnológico:** denominación de una generación de proceso, no una dimensión física universal.

## Actividades con respuestas

### 1. Seguir una señal por un inversor

La entrada de un inversor CMOS pasa de baja a alta. Describe el estado final de los dos transistores y de la salida. ¿Por qué el cambio no ocurre instantáneamente?

**Respuesta:** el transistor de canal p deja de conducir y el de canal n conduce hacia tierra. La salida pasa a nivel bajo. La capacitancia de salida debe descargarse mediante una corriente finita, de modo que existe retardo. El modelo de interruptores permite conocer el estado lógico, pero no calcular por sí solo ese tiempo. [6] [14]

### 2. Clasificar cuatro hitos

Clasifica el oscilador de Kilby, la patente de Noyce, el AL-1 y el MP944. ¿Cuál de ellos prueba por sí solo que ya existía una CPU comercial completa en un único chip?

**Respuesta:** corresponden a una demostración de circuito semiconductor, una propuesta patentada de estructura monolítica, una sección de CPU y un conjunto de chips. Ninguno de esos hechos demuestra por sí solo una CPU comercial completa monolítica. Las categorías y las etapas de desarrollo deben compararse por separado. [3] [4] [9]

### 3. Separar ISA y microarquitectura

Dos procesadores ejecutan la misma ISA. Uno utiliza más etapas de segmentación y una caché mayor. ¿Han cambiado necesariamente sus instrucciones? ¿Tardarán lo mismo en ejecutar un programa?

**Respuesta:** esos cambios describen la microarquitectura y no obligan a cambiar la ISA. El tiempo puede variar por retardos, dependencias y accesos a memoria. Para comparar rendimiento hace falta un programa o prueba y condiciones definidas, además de la frecuencia. [6] [13]

### 4. Calcular un cambio de potencia

En un caso hipotético, la tensión disminuye al 80 % de la original y la frecuencia aumenta al 125 %. La capacitancia y la actividad permanecen constantes. ¿Qué ocurre con la potencia dinámica del modelo?

**Respuesta:** la relación es `0,8² × 1,25 = 0,80`. La potencia dinámica pasa al 80 % de la original, una reducción del 20 %. El ejercicio no incorpora fugas ni garantiza que el circuito funcione correctamente con la nueva tensión. [14]

### 5. Examinar una afirmación sobre fabricación

Un anuncio dice: «El nodo es más pequeño, así que cualquier programa correrá el doble de rápido». Identifica qué datos faltan para evaluar esa conclusión.

**Respuesta:** hacen falta dimensiones y propiedades comparables del proceso, microarquitectura, memoria, frecuencia, presupuesto de potencia y una prueba de software concreta. El nombre del nodo no determina por sí solo el rendimiento. La ley de Moore tampoco establece esa relación universal para programas. [11] [15]

## Referencias

[1]: https://www.computerhistory.org/siliconengine/invention-of-the-point-contact-transistor/ "Computer History Museum — 1947: Invention of the Point-Contact Transistor"
[2]: https://www.nobelprize.org/prizes/physics/1956/summary/ "Nobel Prize Outreach — The Nobel Prize in Physics 1956"
[3]: https://www.computerhistory.org/siliconengine/all-semiconductor-solid-circuit-is-demonstrated/ "Computer History Museum — 1958: All Semiconductor Solid Circuit is Demonstrated"
[4]: https://www.computerhistory.org/siliconengine/practical-monolithic-integrated-circuit-concept-patented/ "Computer History Museum — 1959: Practical Monolithic Integrated Circuit Concept Patented"
[5]: https://www.computerhistory.org/siliconengine/metal-oxide-semiconductor-mos-transistor-demonstrated/ "Computer History Museum — 1960: Metal Oxide Semiconductor MOS Transistor Demonstrated"
[6]: https://ocw.mit.edu/courses/6-004-computation-structures-spring-2009/8aab78cf087999514dd6e0b73c6ab43e_MIT6_004s09_study_digital_guide.pdf "MIT OpenCourseWare — Margaret Chong: A Student’s Guide to the Digital World"
[7]: https://www.computerhistory.org/siliconengine/standard-logic-ic-families-introduced/ "Computer History Museum — 1963: Standard Logic IC Families Introduced"
[8]: https://www.computerhistory.org/siliconengine/complementary-mos-circuit-configuration-is-invented/ "Computer History Museum — 1963: Complementary MOS Circuit Configuration is Invented"
[9]: https://www.computerhistory.org/siliconengine/microprocessor-integrates-cpu-function-onto-a-single-chip/ "Computer History Museum — 1971: Microprocessor Integrates CPU Function onto a Single Chip"
[10]: https://www.ibm.com/history/dram "IBM Heritage — Dynamic random-access memory DRAM"
[11]: https://www.computerhistory.org/siliconengine/moores-law-predicts-the-future-of-integrated-circuits/ "Computer History Museum — 1965: Moore’s Law Predicts the Future of Integrated Circuits"
[12]: https://web.stanford.edu/class/cs114/readings/dennard.pdf "IEEE Journal of Solid-State Circuits — Dennard y colaboradores: Design of Ion-Implanted MOSFETs with Very Small Physical Dimensions"
[13]: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2016/Archive/EECS-2016-118.pdf "University of California, Berkeley — The RISC-V Instruction Set Manual, Volume I: User-Level ISA, Version 2.1"
[14]: https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/ad62b47339d91756bd662c5b7540a1d0_9M0dd86FUoA.pdf "MIT OpenCourseWare — Computation Structures: 8.2.1 Power Dissipation"
[15]: https://irds.ieee.org/images/files/pdf/2024/2024IRDS_MM.pdf "IEEE IRDS — International Roadmap for Devices and Systems 2024: More Moore"
[16]: https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_2nm "TSMC — 2nm Technology"
