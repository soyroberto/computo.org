# Cómputo espacial: Apollo y Soyuz

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

Una computadora de vuelo tiene que entregar sus resultados cuando la nave los necesita. Calcular correctamente una orientación después de que haya pasado el momento de encender un motor puede ser tan peligroso como calcularla mal. En Apollo, el procesamiento digital quedó integrado con sensores, mandos y propulsión. La evolución Soyuz-T incorporó más cálculo a bordo y una arquitectura triplicada. Ambos casos permiten entender por qué la historia de estas máquinas se explica mejor mediante sus funciones y sus fallos previstos que mediante comparaciones con un teléfono. [2] [7] [9]

## De Sputnik al cálculo dentro de la nave

Sputnik 1 entró en órbita el 4 de octubre de 1957. Su radiobaliza convirtió el paso del primer satélite artificial terrestre en una señal detectable desde el suelo. El acontecimiento aceleró la competencia espacial entre la Unión Soviética y Estados Unidos. NASA comenzó a funcionar al año siguiente. El satélite abre este recorrido por la necesidad de seguimiento y coordinación que hizo visible; su transmisor no era una computadora de guiado comparable al AGC. [1]

En una misión espacial, los cálculos pueden repartirse entre tierra y vehículo. Las estaciones terrestres observan la trayectoria y envían información. A bordo, los sistemas deben responder al movimiento real, controlar la orientación y ejecutar maniobras. También intervienen dispositivos analógicos, secuenciadores y operadores humanos. La presencia de automatización no implica por sí sola una computadora digital general que concentre todas esas funciones. Las primeras Soyuz combinaron diversos sistemas de control antes de la introducción de Soyuz-T. [9]

El proyecto Apollo exigía viajar hasta la Luna, separar dos vehículos y volver a reunirlos. En 1961, el Instrumentation Laboratory del MIT recibió el contrato para desarrollar el sistema de guiado y navegación. El trabajo comprendía instrumentos, electrónica, programas y su integración con las naves. La computadora debía resolver ecuaciones, pero también recibir señales y generar órdenes durante el vuelo. [2] [4]

## El AGC Block II de Apollo 11

### Una arquitectura común para dos vehículos

El Apollo Guidance Computer, o AGC, era una computadora digital de control en tiempo real. Block II designa la revisión empleada en los vuelos tripulados operacionales de Apollo. Un vehículo Apollo con módulo lunar llevaba un AGC en el módulo de mando y otro en el módulo lunar. Compartían el diseño electrónico, aunque sus programas y conexiones con los equipos de cada vehículo eran diferentes. [2]

Esta distinción importa en Apollo 11. El programa del módulo lunar Eagle pertenecía a la familia Luminary. El archivo Virtual AGC identifica la versión que voló como Luminary 099/1, también registrada como LMY99, revisión 001. La versión 099/0 había sido preparada para fabricación, pero no fue la utilizada en ese vuelo. La etiqueta habitual Luminary 099 debe leerse dentro de esa historia de revisiones. [3]

El AGC era una máquina programable construida con circuitos integrados, no un microprocesador único como los que después concentraron una CPU en un chip. Su procesador, memoria y lógica de control formaban un conjunto de módulos. Los circuitos de entrada y salida eran parte esencial del diseño: conectaban el cálculo con radares, instrumentos inerciales, controles de cabina y otros subsistemas. [2]

El informe técnico R-700 indica un ciclo de memoria de aproximadamente 11,7 microsegundos para Block II. Una suma requería 23,4 microsegundos. Son medidas de operaciones específicas, no una cifra universal de instrucciones por segundo. Las instrucciones consumían tiempos distintos y las señales de los equipos también ocupaban recursos de procesamiento. [2]

### Bits, palabras y las cifras de memoria

Un **bit** representa uno de dos estados. Una **palabra** es una unidad que la arquitectura utiliza para almacenar y procesar información. Su longitud depende de la máquina. En el AGC, una palabra almacenada tenía 16 bits físicos: 15 para instrucciones o datos y uno de paridad. En un dato numérico de precisión sencilla, los 15 bits incluían el signo. [2]

La paridad servía para detectar determinados errores al leer una palabra. No aumentaba la precisión del número ni corregía por sí sola el dato. El AGC empleaba paridad impar: la comprobación esperaba una cantidad impar de unos en el conjunto correspondiente. Un patrón incorrecto podía activar los mecanismos de detección de fallos. [2]

Block II disponía de 36 864 palabras de memoria fija y 2 048 palabras de memoria borrable. En la documentación histórica se abreviaban como 36 K y 2 K palabras, con K igual a 1 024. Escribir esas cantidades como 36 KB y 2 KB cambia la unidad y reduce erróneamente la capacidad descrita. [2]

| Memoria del AGC Block II | Capacidad histórica | Función principal |
| --- | --- | --- |
| Fija, comparable a ROM | 36 864 palabras de 15 bits más paridad | Programas y constantes preparados antes del vuelo |
| Borrable, comparable a RAM | 2 048 palabras de 15 bits más paridad | Variables, resultados intermedios y estado de ejecución |

ROM significa memoria de sólo lectura; RAM, memoria de acceso aleatorio. En este caso, fija y borrable describen especialmente bien la diferencia práctica: qué información podía cambiar el programa durante la misión. La memoria borrable del AGC era magnética, no la RAM semiconductor de un ordenador actual. El nombre RAM no especifica por sí solo la tecnología física ni su comportamiento ante una pérdida de alimentación. [2]

Para traducir las capacidades a unidades modernas hay que declarar qué se cuenta. Un byte contiene ocho bits; un KiB contiene 1 024 bytes. Si se empaquetan sólo los 15 bits de instrucciones o datos, la memoria fija equivale a 67,5 KiB. Si se incluyen los bits de paridad, equivale a 72 KiB. En la memoria borrable, las equivalencias son 3,75 KiB y 4 KiB, respectivamente. Son conversiones de cantidad de bits, no una descripción de memoria organizada en bytes. [2]

La precisión tampoco se deduce únicamente de la longitud de una palabra. El software podía representar cantidades mediante varias palabras. Trabajaba con aritmética de punto fijo: las escalas daban significado físico a los valores almacenados. Una cantidad de velocidad y una de distancia necesitaban interpretaciones diferentes aunque ocuparan el mismo número de bits. [2]

### Programas fabricados en memoria rope

La memoria fija utilizaba *core rope*, una técnica que codificaba información mediante el recorrido de hilos respecto de pequeños núcleos magnéticos. El patrón de conexiones determinaba los bits leídos. Su elevada densidad era útil para un vehículo con restricciones de espacio y masa. Una vez fabricado el módulo, cambiar el programa exigía modificar o sustituir ese soporte físico. [2]

El procedimiento vinculaba programación y producción industrial. Primero se verificaba el programa y se ensamblaba su código en instrucciones de máquina. Después se fabricaban los módulos y se comprobaba que sus contenidos coincidieran con la versión aprobada. Raytheon produjo las memorias; muchas de las trabajadoras empleadas en su fabricación tenían experiencia en labores textiles. La fiabilidad dependía también de quienes convertían los listados en conexiones y verificaban el resultado. [2] [4]

La escasez de memoria obligaba a reutilizar almacenamiento para operaciones que ocurrían en momentos distintos. Esa economía requería demostrar que dos tareas no necesitarían simultáneamente una ubicación compartida. El código que cabía en memoria tenía que funcionar junto con las interrupciones, los instrumentos y los procedimientos de la tripulación. [2] [5]

## Navegar, guiar y controlar

Las tres funciones suelen aparecer juntas, pero responden a preguntas diferentes. **Navegar** consiste en estimar la posición, la velocidad y la orientación. **Guiar** consiste en determinar cómo alcanzar una trayectoria u objetivo. **Controlar** consiste en generar las acciones que hacen que el vehículo siga esas decisiones. El AGC participaba en las tres mediante cálculos y conexiones con el sistema de guiado, navegación y control. [2]

La unidad de medición inercial, o IMU, aportaba una referencia para el movimiento. El sistema necesitaba conocer su orientación y mantener su alineación. Las señales de los sensores no llegaban como una imagen terminada de la trayectoria: había que procesarlas y combinarlas con el estado de navegación y con los parámetros del programa. [2]

Otros instrumentos proporcionaban observaciones externas. En el módulo de mando, el equipo óptico permitía tomar referencias de navegación. En el módulo lunar intervenían el radar de aterrizaje y el radar de encuentro. Sus cometidos eran distintos: obtener información sobre la superficie durante el descenso y sobre el otro vehículo durante las operaciones de reunión. El tratamiento de esas interfaces ocupaba parte de los recursos del AGC. [2] [5]

Un sistema de control necesita cerrar un ciclo: recibir mediciones, calcular órdenes, actuar y medir de nuevo el movimiento producido. Por eso, un programa de descenso no equivale a una secuencia de cifras en una pantalla. Necesita sensores con unidades y temporización correctas, un estado inicial coherente y actuadores cuyo comportamiento corresponda a las órdenes. Los documentos de interfaz de Apollo definían las señales intercambiadas entre la computadora y los equipos de la nave. [2]

La participación de los astronautas formaba parte del diseño. Podían introducir información, seleccionar operaciones y ejercer control parcial durante fases del vuelo. El descenso final de Apollo 11 no fue la sustitución completa de una computadora averiada por pilotaje sin cómputo. La arquitectura mantenía al AGC dentro del control del vehículo mientras el astronauta intervenía. [4]

## El DSKY: hablar con el AGC

El DSKY, abreviatura de *Display and Keyboard*, era la unidad de pantalla y teclado. El módulo de mando tenía dos unidades y el lunar una. No eran computadoras independientes: constituían interfaces con el AGC del vehículo correspondiente. Sus indicadores numéricos empleaban segmentos electroluminiscentes y relés de selección. [2]

La interacción se organizaba mediante códigos de **verbo** y **nombre**, mostrados en los campos VERB y NOUN. El verbo indicaba una acción, como mostrar o cargar. El nombre identificaba los datos sobre los que se actuaba. PROG identificaba el programa en curso, mientras tres registros presentaban los valores numéricos. Luces adicionales señalaban actividad, solicitudes y condiciones de alarma. [2]

El operador introducía un verbo y un nombre y confirmaba con ENTR. La computadora también podía pedir información: hacía parpadear los campos correspondientes y esperaba una respuesta. Por ejemplo, una carga de tres ángulos podía convertirse en una secuencia de solicitudes de componentes, cada una confirmada por la tripulación. La comunicación funcionaba en ambos sentidos. [2]

Los números requerían contexto. Una pantalla podía presentar magnitudes interpretadas según un programa o información en octal, el sistema de numeración de base ocho. Cinco dígitos octales permiten representar los 15 bits de una palabra del AGC. Para operar el DSKY había que conocer los códigos, las escalas y el procedimiento; reconocer el aspecto del panel no bastaba. [2]

## Hamilton y los equipos que hicieron posible el software

Margaret Hamilton dirigió la Software Engineering Division del Instrumentation Laboratory. Su aportación debe situarse en el desarrollo y la disciplina de ingeniería del software de vuelo, junto al trabajo de los equipos responsables de distintas funciones. La conocida fotografía junto a los listados representa una producción colectiva, no un programa escrito íntegramente por una sola persona. [4]

Eldon Hall dirigió el trabajo de hardware del AGC. Hal Laning desarrolló el ejecutivo del sistema, que permitía organizar trabajos por prioridades. Don Eyles trabajó en el software de descenso lunar. Dana Densmore desempeñó responsabilidades de supervisión en el software de aterrizaje. Estas contribuciones conectaban electrónica, planificación de la ejecución, ecuaciones y verificación. [4]

El ejecutivo administraba una CPU que sólo podía realizar una operación de cómputo cada vez. La apariencia de simultaneidad surgía de alternar trabajos, atender interrupciones y conservar estados temporales. Las prioridades decidían qué trabajo debía obtener el procesador cuando coincidían varias solicitudes. Los programas de misión también debían indicar cómo recuperarse después de un reinicio. [4] [5]

La capacidad de recuperación exigía tanto código como pruebas. Reiniciar una actividad en un punto incorrecto podía repetir una acción o perder un resultado necesario. Las tablas de fase definían puntos desde los que reanudar operaciones. La preparación incluía imaginar sobrecargas, verificar estados y coordinar procedimientos de cabina con el comportamiento del sistema. [5]

## Las alarmas 1201 y 1202 durante el alunizaje

### La sobrecarga se originó en una interfaz

Durante el descenso de Apollo 11 del 20 de julio de 1969 se produjeron cinco alarmas de desbordamiento del ejecutivo: cuatro 1202 y una 1201. El informe de George W. Cherry, director del proyecto Luminary, describió la causa pocas semanas después del vuelo. Sus detalles permiten superar la explicación abreviada de que el radar simplemente enviaba demasiados datos. [5]

La interfaz del radar de encuentro incluía dispositivos que convertían posiciones angulares en incrementos de contadores. En determinados modos del radar, dos referencias eléctricas de 800 Hz podían tener una relación de fase inadecuada. Los convertidores generaban entonces solicitudes espurias de actualización. Cada incremento consumía un ciclo de memoria del procesador. [5]

Ese consumo sustrajo aproximadamente un 15 % del tiempo disponible del AGC. Los trabajos periódicos seguían siendo solicitados por el reloj, pero algunos no terminaban antes de que comenzara su siguiente repetición. Se acumulaban trabajos pendientes y, con ellos, las necesidades de almacenamiento temporal. La lista de comprobación de la tripulación especificaba la posición AUTO TRACK del radar antes del programa de descenso; el problema fue una interacción entre interfaz, software y procedimiento. [5]

### Qué significaban los códigos

La alarma **1202** indicaba que no quedaba disponible un conjunto básico de almacenamiento temporal para un nuevo trabajo, denominado *core set*. La alarma **1201** indicaba agotamiento de las áreas VAC que necesitaban ciertos cálculos vectoriales. Ambas señalaban límites del ejecutivo. No significaban que toda la memoria ROM se hubiera llenado durante el vuelo. [5]

La respuesta era una recuperación controlada por software. Se limpiaban las colas del ejecutivo y de tareas temporizadas. Después se consultaban las tablas de fase y se reanudaban los trabajos que los programas habían previsto conservar. Algunos monitores solicitados por la tripulación no se reiniciaban automáticamente. Así se liberaban recursos y se mantenían las operaciones necesarias. [5]

La computadora no elegía libremente qué misión quería realizar. Sus reglas de recuperación y sus puntos de reentrada habían sido diseñados antes del vuelo. Tampoco era un reinicio que borrase toda la situación de navegación y comenzara la misión desde cero. La utilidad del mecanismo dependía de haber conservado el estado adecuado. [5]

El alunizaje pudo continuar, pero la investigación posterior no convirtió esa recuperación en garantía para cualquier sobrecarga. Cherry identificó cambios de software para impedir las solicitudes improcedentes del radar. También propuso mejorar la fidelidad de los simuladores y la comunicación entre especialistas de hardware y software. El ensayo debía reproducir las interacciones capaces de consumir tiempo, no sólo los resultados ideales de los sensores. [5]

## Soyuz-T y Argon-16: la comparación en su fecha correcta

### De las primeras Soyuz a la misión T-2

El nombre Soyuz abarca varias generaciones. Las primeras misiones de 1967 pertenecen a una etapa anterior a Soyuz-T. Argon-16 fue desarrollado por el centro soviético NICEVT; su desarrollo terminó en 1973 y su producción comenzó en 1974. Por tanto, atribuir este equipo al primer Soyuz tripulado de 1967 desplaza la tecnología a una fecha incorrecta. [7] [9]

La introducción de Soyuz-T incluyó ensayos sin tripulación. Soyuz T-1 fue lanzada en diciembre de 1979 y se acopló a Salyut 6. La primera misión tripulada de esta generación fue Soyuz T-2, del 5 al 9 de junio de 1980. Viajaron Yuri Malyshev y Vladimir Aksyonov. Esta es la referencia temporal adecuada para comparar un vuelo tripulado con Argon y el AGC de Apollo 11 en 1969. [9]

El sistema de control Chayka de Soyuz-T incorporaba el complejo digital Argon. En condiciones nominales asumía cálculos que las Soyuz anteriores habían recibido de computadoras y estaciones de medición terrestres. También preparaba información para las pantallas de la nave y para el centro de control. La transformación afectaba al reparto del trabajo entre tripulación, tierra y vehículo. [9]

En T-2, los cosmonautas tomaron el control durante la aproximación final después de un error de guiado atribuido al sistema Argon en la historia de NASA. El episodio muestra la utilidad del respaldo humano. El informe no permite identificar ese error, por sí solo, como una avería física de un procesador. [9]

### Tres vías de cálculo y un panel diferente

Argon-16 utilizaba tres computadoras sincronizadas y mecanismos de selección por mayoría entre unidades. Su arquitectura buscaba mantener el funcionamiento ante discrepancias en una de las vías de cálculo. La ficha técnica identifica palabras de 16 bits y un repertorio especializado para tareas de control. Entre los responsables de diseño estuvieron N. N. Solovyov, A. T. Yeryomin y G. D. Monakhov, junto con el ingeniero F. S. Vlasov y el equipo de NICEVT. [7]

Un ejemplo didáctico permite entender la mayoría: si dos vías producen el mismo resultado y una difiere, el sistema puede conservar el resultado compartido. En la máquina real la selección se distribuía por unidades; no consistía únicamente en comparar tres números finales. La triplicación protege frente a determinadas discrepancias, mientras un error común de programa o una entrada equivocada compartida requiere otras defensas. [7]

Neptun era el sistema de visualización y mando de Soyuz-T y Soyuz-TM. El diseñador Yurii Tiapchenko explica que debía facilitar la interacción con el complejo de cómputo durante aproximación, acoplamiento y descenso. Su desarrollo respondió también a dificultades ergonómicas de los paneles anteriores. Neptun pertenece a la historia de la interfaz de cabina; Argon-16, a la del procesamiento y su redundancia. [8]

| Aspecto | AGC de Apollo 11, 1969 | Argon-16 en Soyuz-T/T-2, 1980 | Shuttle desde STS-1, 1981 |
| --- | --- | --- | --- |
| Organización | Un AGC por vehículo, con funciones y respaldo a nivel de sistema | Tres computadoras síncronas con mayoritación por unidades | Cuatro computadoras del conjunto principal y una de respaldo en fases críticas |
| Palabra | 15 bits de instrucciones o datos más paridad | 16 bits | Arquitectura AP-101 de 32 bits |
| Interfaz de la tripulación | DSKY | Sistema Neptun | Pantallas y mandos asociados al sistema de aviónica |
| Protección destacada | Detección, recuperación del software y respaldo independiente en el módulo lunar | Redundancia triplicada | Redundancia del conjunto y software de respaldo desarrollado separadamente |
| Fuentes | [2] [5] [6] | [7] [8] [9] | [10] [11] |

Comparar memoria exige conocer la revisión, la unidad y si una capacidad corresponde a una vía o al complejo completo. Aquí se conservan las cifras verificadas del AGC y se compara Argon-16 por función y arquitectura. La diferencia de once años entre los vuelos es parte de la explicación, no una competición contemporánea entre dos equipos equivalentes. [2] [7] [9]

## La redundancia cambia según el nivel del sistema

Apollo disponía de respaldo mediante sistemas con cometidos distintos. El módulo lunar llevaba el Abort Guidance System, o AGS, desarrollado por TRW. Tenía computadora, sensores y panel propios, y proporcionaba una fuente independiente de información de posición, velocidad, orientación y guiado para un posible aborto y encuentro. Su panel DEDA tampoco era otro DSKY conectado al AGC. [6]

Los AGC del módulo de mando y del lunar estaban en vehículos que podían separarse. No constituían un conjunto triplicado que votara las órdenes del descenso. El AGS agregaba independencia funcional, mientras la recuperación del ejecutivo atendía otros problemas, como las sobrecargas. Son defensas diferentes. [2] [5] [6]

El Shuttle, cuyo primer vuelo orbital STS-1 comenzó el 12 de abril de 1981, empleó computadoras IBM AP-101. Durante fases críticas, cuatro ejecutaban el mismo software principal de forma coordinada. Una quinta ofrecía funciones de respaldo de alcance más limitado. En órbita podían reorganizarse las tareas y las configuraciones; las cinco no eran votantes equivalentes durante toda la misión. [10] [11]

La sincronización permitía detectar computadoras que se retrasaban o discrepaban. Los sistemas comparaban estados y resultados, y la redundancia se extendía a los actuadores. Una unidad errónea podía quedar identificada para que la tripulación la aislara. Conservar varias máquinas exigía también buses, protocolos y procedimientos que mantuvieran coherente su operación. [11]

El software principal PASS fue desarrollado por IBM. El Backup Flight System, BFS, se encargó a Rockwell con requisitos propios y sin reutilizar el código principal. Ambos empleaban HAL/S, un lenguaje concebido para estas necesidades de cómputo. La diversidad de desarrollo intentaba ofrecer una salida ante un defecto común del software principal, un riesgo que copiarlo en varias computadoras no eliminaba. [10]

## Sondas, radiación y autonomía hasta 2025

### Planificar y diagnosticar lejos de tierra

Las sondas llevan la distribución del cómputo a otra situación: no tienen un piloto que pueda accionar un mando dentro del vehículo. La distancia introduce retrasos en las comunicaciones, y la intervención terrestre no siempre llega a tiempo. La autonomía puede consistir en ejecutar secuencias, estimar una posición, reorganizar un plan o reconocer un fallo. Esas capacidades deben describirse por separado. [12] [15]

En mayo de 1999, Deep Space 1 ensayó Remote Agent, desarrollado por equipos de NASA Ames y JPL. Recibía objetivos generales y generaba planes y comandos. La prueba incluyó fallos simulados de equipos y sensores para comprobar el diagnóstico y la recuperación. Por ejemplo, debía distinguir un sensor incorrecto de una avería en el dispositivo observado y reorganizar operaciones cuando un propulsor aparecía como no disponible. [12]

También apareció un problema real de temporización entre partes del programa. El experimento se interrumpió después de que el sistema encendiera el motor iónico y no consiguiera apagarlo como estaba previsto. El equipo terrestre utilizó la información del sistema para diagnosticar el problema y completar las pruebas. El resultado documentó capacidades de autonomía y una dificultad de integración que los ensayos previos no habían revelado. [12]

### Electrónica rad-hard y recuperación de errores

La radiación espacial puede alterar la electrónica. Una partícula energética puede cambiar uno o varios bits: es un efecto de evento único, como el *single-event upset* o SEU. Otros efectos pueden bloquear componentes o provocar un *latch-up*, una condición de corriente anómala potencialmente destructiva. La exposición acumulada también puede degradar materiales y características eléctricas. [13]

**Rad-hard**, abreviatura de *radiation-hardened*, describe componentes diseñados y calificados para resistir efectos de radiación. La protección de una nave combina componentes adecuados, blindaje, detección y corrección de errores y mecanismos de recuperación. Resistencia no significa ausencia de errores en cualquier entorno. El balance depende de la misión y de los efectos que debe soportar. [13]

ESA analizó diez años de datos de las computadoras de los tres satélites Swarm, lanzados en 2013. El estudio examinó errores de memoria y permitió contrastar modelos previos con la exposición real. Las tasas observadas quedaron por debajo de las previsiones conservadoras. Esta información sirve también para otras misiones que utilizan equipos relacionados, como Sentinel-6 y BepiColombo. [13]

Hay diseños que buscan tolerar y reparar fallos mediante arquitectura reconfigurable. En enero de 2025, NASA describió RadPC, de Montana State University, como un demostrador basado en procesadores redundantes implementados en FPGA. Una FPGA contiene lógica que puede configurarse; el diseño de RadPC prevé identificar regiones defectuosas y recuperar el funcionamiento. La publicación anunciaba el ensayo lunar: aquí se documenta su diseño, sin convertir el anuncio en un resultado de vuelo. [14]

### Hera: seguimiento visual probado en 2025

Durante su paso por Marte el 12 de marzo de 2025, Hera realizó una prueba de seguimiento autónomo de características superficiales. Identificó cráteres y otros rasgos y los siguió durante veinte minutos. El procesamiento se ejecutó en un núcleo separado de su computadora principal. La técnica fue desarrollada por equipos de GMV en España y Rumanía. [15]

Seguir rasgos en imágenes sucesivas permite extraer información para estimar movimiento y posición relativos. El ensayo trabajó con características que no estaban previamente cartografiadas para ese seguimiento, aunque la técnica utiliza información de referencia sobre el cuerpo observado. ESA distinguió este procesamiento de una unidad FPGA adicional cuyo software de operación aún estaba en preparación. [15]

El hito documentado es la prueba visual en Marte. Las operaciones futuras previstas junto a los asteroides no se presentan aquí como acontecimientos ya realizados. Con este ensayo de 2025 se cierra el recorrido: de ejecutar cálculos de guiado y atender al operador a extraer referencias de navegación mediante imágenes, siempre con límites y mecanismos de verificación definidos. [15]

## Practicar en el laboratorio de computo.org

El [laboratorio de computo.org](https://lab.computo.org/) permite explorar el DSKY y una interfaz educativa inspirada en Neptun. Distingue modos con alcances diferentes. Cuando confirma la carga histórica, utiliza Virtual AGC y una imagen Luminary 099 para emular la CPU y ejecutar el programa. No se trata de una computadora física de Apollo, sino de emulación de su arquitectura con software histórico. [16]

La práctica de teclado reproduce algunas operaciones para aprender la interfaz. El vuelo docente utiliza una dinámica simplificada propia y no está gobernado por Luminary. Ver cambiar una altitud junto al DSKY no demuestra que el AGC esté calculando ese descenso. Para esa integración harían falta señales de sensores, actuadores, estado inicial y temporización validados. [16]

El ejercicio Soyuz emplea un panel adaptado, una aproximación simplificada y fallos educativos. No ejecuta código original Argon-16 y no se presenta como réplica exacta de la cabina de T-2. Sirve para discutir mando, observación y redundancia. El valor de la práctica está en reconocer qué mecanismo se explora y cuál queda fuera del modelo. [16]

## Cronología del cómputo espacial

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 4 de octubre de 1957 | Sputnik 1 entra en órbita | La radiobaliza del primer satélite artificial terrestre hace visible el seguimiento espacial. [1] |
| 1961 | MIT recibe el contrato de guiado y navegación Apollo | El trabajo integra instrumentos, computadora y software. [4] |
| 1964 | Rediseño del sistema para Block II | Aumentan las funciones, la memoria y las necesidades de interfaz. [2] |
| 20 de julio de 1969 | Apollo 11 aluniza con Luminary 099/1 | Cinco alarmas del ejecutivo son atendidas mediante recuperación del software. [3] [5] |
| 1973–1974 | Termina el desarrollo de Argon-16 y comienza su producción | Fechas del equipo, diferentes de las misiones tripuladas posteriores. [7] |
| Diciembre de 1979 | Soyuz T-1 realiza una misión sin tripulación y se acopla a Salyut 6 | Parte de la introducción de la generación Soyuz-T. [9] |
| 5–9 de junio de 1980 | Soyuz T-2 realiza el primer vuelo tripulado de la generación | Argon participa en el control; la tripulación interviene durante la aproximación final. [9] |
| 12–14 de abril de 1981 | Vuelo orbital STS-1 del Shuttle | AP-101, conjunto principal redundante y software de respaldo. [10] [11] |
| Mayo de 1999 | Remote Agent se prueba en Deep Space 1 | Planificación, ejecución y diagnóstico autónomos, con intervención del equipo ante un problema real. [12] |
| 2013 / diciembre de 2024 | Lanzamiento de Swarm / publicación del balance de radiación | Datos de operación permiten evaluar la protección de las memorias durante diez años. [13] |
| 12 de marzo de 2025 | Hera prueba seguimiento visual autónomo en Marte | Ensayo realizado; las operaciones previstas junto a los asteroides pertenecen a etapas posteriores. [15] |

## Glosario

| Término | Significado en este capítulo |
| --- | --- |
| AGC | Apollo Guidance Computer: computadora de guiado, navegación y control de Apollo. |
| DSKY | Display and Keyboard: interfaz numérica y de teclado del AGC. |
| Palabra | Unidad de almacenamiento o procesamiento cuya longitud define una arquitectura. |
| Paridad | Bit de comprobación que permite detectar ciertos errores de una palabra. |
| ROM / RAM | Memoria de sólo lectura / memoria de acceso aleatorio; en el AGC, fija y borrable. |
| KiB | Kibibyte: 1 024 bytes, cada uno de ocho bits. |
| Ejecutivo | Software que organiza trabajos, prioridades y almacenamiento temporal. |
| Vector de estado | Información de posición y velocidad utilizada por la navegación. |
| Redundancia | Recursos adicionales para mantener funciones o detectar discrepancias ante determinados fallos. |
| Neptun | Sistema de visualización y mando de Soyuz-T y Soyuz-TM. |
| SEU | Alteración de uno o varios bits por un evento de radiación. |
| FPGA | Circuito cuya lógica puede configurarse para implementar funciones digitales. |

Las definiciones se apoyan en la documentación técnica y los casos descritos. [2] [5] [7] [8] [13] [14]

## Actividades con respuestas

### 1. Convertir palabras sin perder la unidad

**Actividad.** La memoria fija del AGC contiene 36 864 palabras. Calcula su equivalencia en bytes contando 16 bits por palabra. Repite contando sólo los 15 bits de instrucciones o datos. ¿Por qué ninguna respuesta es 36 KB? [2]

**Respuesta.** Con paridad: 36 864 × 16 ÷ 8 = 73 728 bytes, equivalentes a 72 KiB. Sin paridad: 36 864 × 15 ÷ 8 = 69 120 bytes, equivalentes a 67,5 KiB. El 36 histórico se refería a miles binarios de palabras, no de bytes.

### 2. Reconstruir una alarma

**Actividad.** Ordena esta cadena: agotamiento de áreas temporales; incremento espurio de contadores; recuperación por tablas de fase; acumulación de trabajos; pérdida de tiempo de procesamiento. Identifica qué recurso distingue 1201 de 1202. [5]

**Respuesta.** Incrementos espurios → pérdida de tiempo → acumulación de trabajos → agotamiento de áreas → recuperación. La alarma 1201 corresponde a áreas VAC; 1202, a conjuntos básicos de almacenamiento de trabajos. La causa inicial era una interacción eléctrica y temporal, no el crecimiento de la ROM.

### 3. Comparar dos defensas

**Actividad.** Imagina que tres vías de cálculo producen resultados 10, 10 y 14. Después imagina que las tres producen un mismo resultado incorrecto por un defecto compartido de programa. ¿Qué caso puede resolver una selección por mayoría? ¿Qué defensa del Shuttle atiende el segundo riesgo? [7] [10] [11]

**Respuesta.** La mayoría puede conservar 10 frente a una discrepancia individual, suponiendo que las dos vías coincidentes sean correctas. No distingue un resultado incorrecto compartido. El BFS del Shuttle fue desarrollado por separado para ofrecer respaldo frente a fallos comunes del software principal. Es un ejemplo conceptual, no una prueba de los circuitos de Argon.

### 4. Leer la fidelidad del laboratorio

**Actividad.** Entra en el laboratorio y distingue la confirmación de carga de CPU histórica, el modo de práctica y el vuelo docente. Explica qué evidencia necesitarías para afirmar que Luminary controla la trayectoria. [16]

**Respuesta.** La carga confirma ejecución emulada de software histórico. La práctica enseña ciertas órdenes y el vuelo tiene un modelo propio. Para afirmar control de trayectoria se necesitaría una integración validada de sensores, órdenes de actuadores y dinámica, con estado inicial y temporización coherentes. El panel por sí solo no aporta esa evidencia.

### 5. Detectar un anacronismo

**Actividad.** Corrige la frase: Soyuz de 1967 llevaba la computadora Neptun con Argon-16, directamente comparable con Apollo 11. [7] [8] [9]

**Respuesta.** Argon-16 se desarrolló después y se incorporó a la evolución Soyuz-T. Soyuz T-2 de junio de 1980 es la referencia tripulada de este capítulo. Neptun designa el sistema de visualización y mando. La comparación con Apollo 11 de 1969 debe conservar la diferencia de fechas y de arquitectura.

## Referencias

[1]: https://www.nasa.gov/history/sputnik/sputorig.html "NASA — Sputnik and the Origins of the Space Age"
[2]: https://www.ibiblio.org/apollo/Documents/R-700.pdf "MIT y Charles Stark Draper Laboratory — MIT's Role in Project Apollo, Volume III: Computer Subsystem"
[3]: https://www.ibiblio.org/apollo/Luminary.html "Virtual AGC — Luminary: versiones, procedencia y validación del software lunar"
[4]: https://news.mit.edu/2019/behind-scenes-apollo-mission-0718 "MIT News — Behind the scenes of the Apollo mission at MIT"
[5]: https://www.ibiblio.org/apollo/Documents/CherryApollo11Exegesis.pdf "MIT Instrumentation Laboratory — Exegesis of the 1201 and 1202 Alarms Which Occurred During the Mission G Lunar Landing"
[6]: https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-8.html "NASA — Computers in Spaceflight: el sistema de guiado de aborto de Apollo"
[7]: https://www.computer-museum.ru/english/argon16.htm "Russian Virtual Computer Museum — Argon-16 Computer"
[8]: https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm "Yurii Tiapchenko y archivo MIT — Information Display Systems for the MIR Space Station and the Soyuz Transport Ship"
[9]: https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part1.pdf "NASA — Mir Hardware Heritage, Part 1: Soyuz"
[10]: https://www.nasa.gov/history/sts1/pages/computer.html "NASA y Dennis Jenkins — Advanced Vehicle Automation and Computers Aboard the Shuttle"
[11]: https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch4-4.html "NASA — Computers in Spaceflight: Computer synchronization and redundancy management"
[12]: https://www.jpl.nasa.gov/news/remote-agent-experiment-meets-all-objectives/ "NASA JPL — Remote Agent Experiment Meets All Objectives"
[13]: https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Swarm_vs._space_radiation_the_first_10_years "ESA — Swarm vs. space radiation: the first 10 years"
[14]: https://www.nasa.gov/missions/artemis/clps/nasa-to-test-solution-for-radiation-tolerant-computing-in-space/ "NASA — NASA to Test Solution for Radiation-Tolerant Computing in Space"
[15]: https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-asteroid-mission-tested-self-driving-technique-at-mars "ESA — Hera asteroid mission tested self-driving technique at Mars"
[16]: https://lab.computo.org/ "computo.org — Laboratorio: simulador, funcionamiento, fuentes y fidelidad"
