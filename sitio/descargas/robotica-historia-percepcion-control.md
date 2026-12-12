# Robótica: historia, percepción, planificación y control

Un robot transforma cálculos en movimiento físico. Para llevar una caja de una mesa a otra necesita describir la tarea, observar el entorno, estimar dónde está y decidir cómo actuar. Sus motores deben ejecutar esa decisión dentro de límites de velocidad, fuerza y energía. El resultado depende de todo el recorrido, desde la medición hasta el contacto con el mundo. [4] [6]

La historia de la robótica conecta dos tradiciones. La automatización industrial buscó repetir operaciones de fabricación con una máquina programable. La investigación en inteligencia artificial estudió cómo percibir, representar situaciones y elegir acciones. Los robots actuales combinan ambas, en proporciones diferentes según su trabajo. Un brazo de soldadura y un vehículo que recorre un edificio comparten problemas de control, pero sus entornos y requisitos son distintos. [1] [2] [3]

Este capítulo sigue esa conexión sin reducirla a una lista de máquinas. Los ejemplos originales usan un vehículo de dos ruedas, un brazo de dos articulaciones y un modelo de control de posición. Son cálculos ideales para comprender mecanismos. Las actividades se realizan sobre papel o con una hoja de cálculo; no requieren conectar motores ni operar un robot real.

## 1. De Unimate a los brazos para ensamblaje

La cronología industrial de la International Federation of Robotics sitúa en 1959 el desarrollo de un robot de George Devol y Joseph Engelberger. Utilizaba actuadores hidráulicos y un programa almacenado en tambor magnético. Durante la enseñanza se registraban posiciones articulares que después se repetían. La organización de las instrucciones importaba tanto como la potencia del mecanismo: una misma máquina podía recibir otra secuencia sin reconstruirse para cada operación. [1]

En 1961, Unimation instaló Unimate en una planta de General Motors en Nueva Jersey. La máquina manipulaba y apilaba piezas calientes de fundición. El episodio reúne programación, movimiento y una tarea industrial concreta. La fecha corresponde a una instalación de producción, distinta del desarrollo anterior del equipo. [1]

Repetir posiciones funciona mejor cuando las piezas llegan donde se espera. Los útiles, guías y dispositivos de sujeción forman parte del sistema de fabricación. Si una pieza aparece desplazada, la secuencia puede fallar aunque el brazo repita perfectamente sus movimientos. Por eso la precisión del proceso depende también de la alimentación de piezas, la calibración y la herramienta. [4] [10]

Durante la década de 1970 creció la relación entre brazos articulados, sensores y computadoras. La cronología de IFR registra la producción del brazo Vicarm en 1973. Lo vincula con el trabajo de Scheinman y el Stanford Arm, con realimentación de tacto y presión para el ensamblaje de piezas pequeñas. En 1978 sitúa el desarrollo de PUMA por Unimation/Vicarm, con apoyo de General Motors. Estos casos acercaron la programación de movimientos a tareas de manipulación más variadas. [1]

El IRB 6 de ASEA ilustra otra transición: accionamiento eléctrico y control mediante microprocesador. La fuente distingue su presentación en agosto de 1973 de la entrada histórica de 1974. Esa separación evita confundir una demostración con la incorporación industrial del equipo. Los cambios de accionamiento y electrónica facilitaron nuevas formas de controlar e integrar los ejes, sin eliminar la necesidad de preparar el proceso. [1]

Hiroshi Makino desarrolló el concepto SCARA en 1978. Su disposición de articulaciones favorece ciertos movimientos de ensamblaje, con comportamiento mecánico diferente en el plano horizontal y en la dirección vertical. IFR fecha lanzamientos industriales en 1981. La forma del robot se eligió para una clase de trabajo: insertar, trasladar o montar piezas, no para imitar de manera general el cuerpo humano. [1]

## 2. Shakey: percibir y elegir acciones

SRI desarrolló Shakey entre 1966 y 1972. Era una plataforma móvil que combinaba percepción, planificación y ejecución en un entorno preparado. Una cámara de televisión, un medidor de distancia y sensores de contacto proporcionaban observaciones. Las habitaciones y los objetos geométricos facilitaban interpretar escenas y comprobar planes. Shakey no tenía un brazo manipulador; podía empujar objetos con su cuerpo. [2] [3]

La retrospectiva de Benjamin Kuipers, Edward Feigenbaum, Peter Hart y Nils Nilsson describe el trabajo como un proyecto colectivo. Charles Rosen impulsó la propuesta inicial. El cómputo se realizaba en equipos externos, con un SDS 940 y después un PDP-10. El robot físico era sólo una parte de un sistema que incluía comunicaciones, software y un espacio experimental. [3]

Una orden como «llevar el bloque a otra habitación» necesita convertirse en acciones realizables. Primero hay que reconocer el bloque y las puertas. Después se debe encontrar una secuencia compatible con el estado del entorno. Finalmente, el movimiento debe comprobarse con nuevas observaciones. Una puerta cerrada o un empuje que no logra su efecto cambia la situación y puede exigir otro plan. [3]

A* surgió en 1968 del trabajo de Hart, Nilsson y Bertram Raphael. Busca en un grafo usando el coste acumulado y una estimación del coste restante. Su interés para la robótica está en orientar la exploración hacia soluciones prometedoras. La garantía de encontrar un camino de coste mínimo depende de las condiciones del problema, de la heurística y de cómo se gestione la búsqueda. [3]

STRIPS, de Richard Fikes y Nilsson, apareció en 1971. Representaba acciones mediante condiciones necesarias y cambios en el estado. PLANEX, desarrollado por Fikes, Hart y Nilsson en 1972, conectó planes con ejecución, detección de fallos y replanificación. El interés histórico de Shakey reside en integrar esas piezas y comprobar cómo se afectaban entre sí. [3]

Para entender una representación de acciones, imaginemos un carro educativo que transporta una caja ya colocada en su bandeja. La acción «cruzar la puerta» exige que la puerta esté abierta y que el paso sea suficiente. Su efecto previsto cambia la habitación del carro. Si la observación indica que el carro sigue delante de la puerta, el programa debe revisar la ejecución. Este ejemplo es propio; no reproduce una tarea del sistema Shakey.

## 3. Comportamientos y arquitecturas por capas

El enfoque de planificar con una descripción amplia del mundo no es la única forma de organizar un robot. En el memorando del MIT de septiembre de 1985, Rodney Brooks propuso una arquitectura con niveles de comportamiento y módulos asíncronos. Las capas superiores podían intervenir sobre señales de capas inferiores, mientras estas seguían activas. El diseño buscaba producir conducta mediante la interacción de módulos con el entorno. [5]

Una capa puede reaccionar ante obstáculos. Otra puede favorecer el movimiento hacia zonas libres. Una tercera puede orientar la exploración. Cuando cambian las observaciones, los módulos ajustan sus salidas sin esperar a reconstruir una descripción completa de toda la escena. El memorando presenta resultados en una simulación detallada; ese alcance es parte del episodio histórico. [5]

El reparto tiene ventajas y conflictos. Una reacción local puede responder con rapidez, pero quedarse atrapada en un rincón. Un plan global puede elegir una ruta alrededor del rincón, pero necesita una representación útil y tiempo de cálculo. Las arquitecturas de navegación combinan funciones de planificación con control y comportamientos de recuperación. Nav2 muestra una organización modular de ese tipo. [6]

La elección depende del problema. Un vehículo debe mantener un comportamiento definido mientras calcula una ruta nueva. Un brazo que inserta una pieza necesita gestionar contacto y tolerancias. El sistema debe precisar qué módulo tiene autoridad sobre cada orden, qué ocurre cuando dos objetivos compiten y cómo se detecta que una acción ha dejado de avanzar. [4] [6]

## 4. El cuerpo: articulaciones, actuadores y contacto

Una articulación introduce movimiento relativo entre partes. Puede ser de giro o de traslación. En un brazo rígido, las variables de sus articulaciones describen la configuración. Los grados de libertad cuentan movimientos independientes; las restricciones mecánicas reducen las configuraciones posibles. Las dimensiones, los topes y las transmisiones determinan qué posiciones y velocidades son realizables. [4]

Los actuadores convierten energía en esfuerzo mecánico. Un motor eléctrico puede aplicar par a través de engranajes, correas o tornillos. Un sistema hidráulico utiliza presión de fluido. La transmisión puede aumentar el par disponible a cambio de velocidad y añadir fricción, elasticidad o juego. El programa necesita un modelo compatible con el conjunto, no sólo con el motor aislado. [4]

La cinemática describe la relación entre movimientos sin calcular las fuerzas que los producen. La dinámica incorpora masa, inercia, gravedad y esfuerzos. Una trayectoria geométricamente posible puede exigir aceleraciones que el actuador no alcanza. Una carga modifica la dinámica y puede alterar también la flexión de la estructura. [4]

El extremo de un brazo puede llevar una pinza, una herramienta o un sensor. La tarea incluye esa herramienta y la pieza transportada. Un movimiento permitido para el brazo vacío puede causar una colisión cuando lleva una caja. La geometría de todo el conjunto debe entrar en la planificación y en la evaluación de riesgos. [4] [10]

La robótica blanda amplía el estudio hacia cuerpos deformables. La revisión de Daniela Rus y Michael Tolley de 2015 presenta materiales flexibles y diseños inspirados en sistemas biológicos. Frente a eslabones rígidos unidos por articulaciones discretas, la deformación del cuerpo también participa en el movimiento. Este caso muestra por qué la robótica integra materiales, fabricación y control, además de software. [14]

## 5. Sensores: qué se mide y qué queda oculto

Los sensores proporcionan mediciones, no una descripción completa de la realidad. Un encoder mide el movimiento de un eje según su montaje y resolución. Una unidad inercial observa aceleraciones y velocidades angulares. Una cámara registra luz proyectada sobre una imagen. Un sensor de distancia estima separación mediante un principio físico concreto. Cada dato exige interpretar unidades, orientación y momento de adquisición. [4] [6]

| Sensor o medición | Información que aporta | Problema que debe tratar el sistema |
|---|---|---|
| Encoder de rueda o articulación | Giro o desplazamiento del mecanismo | Deslizamiento, juego o diferencia entre eje y movimiento del cuerpo |
| Unidad inercial | Aceleración y velocidad angular | Sesgo y deriva al integrar señales |
| Cámara | Apariencia y posición de rasgos en la imagen | Iluminación, oclusión y ambigüedad de profundidad |
| Medidor de distancia | Distancia en una dirección o conjunto de direcciones | Superficies problemáticas y campo de visión limitado |
| Sensor de fuerza o par | Esfuerzo en su lugar de instalación | Calibración y relación con el contacto que interesa |

La tabla resume funciones de medición, no especificaciones de un fabricante. La elección depende de la tarea, del entorno y del montaje. Un robot de navegación puede funcionar con diferentes combinaciones de sensores; Nav2 no exige una tecnología única de lidar. [4] [6]

La calibración relaciona la salida del sensor con una magnitud física. También hace falta determinar dónde está instalado respecto del robot. Si una cámara está desplazada hacia delante, sus mediciones no se originan en el centro del vehículo. Ignorar esa separación puede generar un mapa deformado o una distancia de frenado interpretada desde el punto equivocado. [4] [6]

La frecuencia de medición y la latencia son variables diferentes. Un sensor puede producir muchos datos por segundo y entregarlos tarde. Para combinar una imagen con la posición de una rueda se necesita saber cuándo se adquirió cada una. Las marcas de tiempo y las transformaciones entre marcos permiten relacionar observaciones con el movimiento del robot. [6]

Un ejemplo sencillo es una rueda que gira sobre una superficie resbaladiza. El encoder registra giro, pero el vehículo avanza menos de lo previsto. Una observación externa puede revelar la diferencia. Combinar sensores requiere modelos de error: acumular más números sin interpretar su origen puede aumentar la confianza en una estimación equivocada. [4] [9]

## 6. Pose, configuración y marcos de referencia

La pose describe posición y orientación. Para un vehículo sobre un plano puede escribirse como `(x, y, θ)`, con distancias en metros y orientación en radianes. La configuración de un brazo puede ser un conjunto de ángulos articulares. El espacio de tareas describe lo que interesa controlar, como la pose de la herramienta. No siempre hay una correspondencia única entre ambas descripciones. [4]

Un punto necesita un marco de referencia. «Un metro delante» puede significar delante del robot o a lo largo de un eje fijo del edificio. Si el robot gira, esas direcciones dejan de coincidir. Para un desplazamiento local `(a, b)` respecto de una base situada en `(x, y, θ)`, la transformación plana es:

```text
X = x + a cos θ − b sin θ
Y = y + a sin θ + b cos θ
```

Las fórmulas expresan una rotación seguida de una traslación. En un ejemplo original, un punto está a un metro delante de una base situada en `(2 m, 1 m)` y orientada 90 grados. El punto global queda en `(2 m, 2 m)`. Si se sumara el metro al eje global X sin aplicar la rotación, se obtendría otra ubicación. [4]

Nav2 explica una cadena de marcos que conecta `map`, `odom`, `base_link` y los sensores. `odom` permite describir movimiento local continuo, aunque acumule deriva. El marco `map` admite correcciones de localización global. `base_link` acompaña al cuerpo del robot. Las transformaciones sitúan cada sensor dentro de ese conjunto. [6]

Esta separación resuelve una tensión práctica. El controlador necesita movimientos suaves para seguir una referencia. La localización global puede corregir una estimación después de reconocer una zona. Mezclar ambos cambios sin distinguir sus marcos puede introducir saltos aparentes en señales que deberían describir movimiento continuo. [6]

## 7. Estimar el estado con incertidumbre

El estado reúne variables necesarias para predecir el comportamiento. Puede incluir pose, velocidad y parámetros que cambian con el tiempo. La estimación combina un modelo de movimiento con observaciones. El modelo predice dónde debería estar el robot; las mediciones corrigen esa predicción según su incertidumbre. [9]

La incertidumbre importa porque ninguna fuente es perfecta. Un modelo basado en ruedas acumula errores de deslizamiento. Una observación visual puede ser imprecisa o asociarse con el objeto equivocado. El estimador necesita representar cuánto confía en cada parte y cómo se relacionan sus errores. [9]

Consideremos un ejemplo escalar propio, con errores gaussianos independientes y sin sesgos. La predicción de posición es `1,00 m`, con varianza `0,04 m²`. Una medición directa indica `1,10 m`, con varianza `0,01 m²`. La ganancia de corrección es la varianza de predicción dividida por la suma de ambas varianzas:

```text
K = 0,04 / (0,04 + 0,01) = 0,8
posición corregida = 1,00 + 0,8 × (1,10 − 1,00) = 1,08 m
varianza corregida = (1 − 0,8) × 0,04 = 0,008 m²
```

La medición pesa más porque su varianza es menor. El ejemplo ilustra una actualización lineal de estimación, no la localización completa de un robot. Si ambos valores compartieran el mismo error de origen, la independencia supuesta dejaría de ser válida. El tratamiento de correlaciones es central en los algoritmos de mapas y localización. [9]

Una covarianza describe también relaciones entre variables. Un error de orientación puede desplazar varios puntos del mapa en direcciones relacionadas. Mantener sólo una «precisión media» pierde esa estructura. El filtro extendido de Kalman aproxima modelos no lineales mediante linealización; los métodos con partículas representan alternativas mediante muestras. Cada elección tiene costes y condiciones de funcionamiento. [9]

La estimación debe detectar observaciones incompatibles, no absorberlas siempre. Una puerta reconocida como otra puede producir una corrección grande y falsa. El sistema necesita gestionar esa asociación, la incertidumbre y el comportamiento posterior. Una confianza numérica alta sólo resulta útil cuando los modelos y los datos que la originan son adecuados. [9]

## 8. SLAM: construir el mapa mientras se localiza

SLAM significa localización y construcción de mapas simultáneas. El robot estima su posición mientras estima características de un entorno inicialmente desconocido. Una observación depende de dónde está el robot y de dónde está aquello que observa. Resolver ambos problemas conjuntamente permite conservar las relaciones entre sus errores. [9]

El tutorial de Hugh Durrant-Whyte y Tim Bailey describe el crecimiento de la formulación probabilística desde las discusiones de 1986. Presenta el papel de mapas de referencias, distribuciones conjuntas y algoritmos como EKF-SLAM y FastSLAM. También explica problemas de cálculo, asociación de datos y no linealidad. [9]

Imaginemos que un vehículo mide dos esquinas desde una posición incierta. Las ubicaciones de ambas esquinas heredan parte del mismo error de pose. Si después observa otra vez una esquina desde una ubicación diferente, la nueva información puede corregir relaciones previas. Tratar cada esquina como completamente independiente del vehículo pierde una parte importante del problema. [9]

El cierre de bucle ocurre cuando el robot reconoce una zona ya recorrida. Esa relación puede corregir una trayectoria y un mapa que habían acumulado deriva. También introduce riesgo de asociación falsa: dos pasillos parecidos pueden confundirse. Un algoritmo debe comprobar la coherencia de la correspondencia, no sólo la semejanza visual de una imagen. [9]

El mapa puede representar puntos de referencia, líneas, ocupación de celdas o relaciones entre lugares. La representación apropiada depende de los sensores y de lo que necesita el resto del sistema. Un mapa útil para navegar alrededor de paredes puede contener poca información sobre qué objetos son frágiles o quién tiene permiso para entrar en una sala. [6] [9]

Localizarse en un mapa conocido es un problema diferente de construirlo. Nav2 describe AMCL para localizar el robot en un mapa fijo y distingue esa función de SLAM. El funcionamiento requiere que las observaciones y los marcos se conecten de manera coherente con la navegación. [6]

## 9. Planificar tareas, caminos y trayectorias

La planificación de tareas decide qué acciones realizar y en qué orden. La planificación de movimiento busca cómo desplazarse entre estados respetando restricciones. Un camino geométrico describe una sucesión de configuraciones; una trayectoria añade su evolución temporal. La distinción permite separar «por dónde pasar» de «a qué velocidad y con qué aceleración». [3] [4]

En un brazo, el espacio de configuraciones puede tener una dimensión por articulación independiente. Una colisión ocupa regiones de ese espacio, aunque sea difícil dibujarlas. En un vehículo, el cuerpo tiene una huella que debe caber en el paso. Representar al robot como un punto sin ampliar los obstáculos puede producir un camino que atraviesa una puerta demasiado estrecha. [4] [6]

Una cuadrícula de ocupación divide el entorno en celdas. Un mapa de costes añade valores para orientar la elección de rutas, por ejemplo separándose de obstáculos. La resolución cambia el detalle y el coste de cálculo. El espacio desconocido necesita una política explícita: permitir atravesarlo o tratarlo como no disponible cambia la conducta. [6]

A* puede buscar un camino en un grafo de celdas o estados. En una cuadrícula didáctica con movimientos ortogonales de coste unitario, la distancia Manhattan estima el número de pasos restantes sin obstáculos. Si cambian los movimientos permitidos o sus costes, también deben cambiar las condiciones de la heurística. Una garantía válida para ese grafo no demuestra que un vehículo real pueda ejecutar cada paso. [3] [4]

El vehículo diferencial no puede desplazarse lateralmente de forma instantánea como un punto libre en el plano. Necesita orientar y mover sus ruedas. Esa restricción no holonómica afecta los caminos realizables. La planificación debe considerar el tipo de base y sus límites, además de evitar obstáculos. [4]

Nav2 separa servidores de planificación, control, suavizado y comportamientos. El planificador calcula un camino; el controlador produce órdenes para seguirlo. Un árbol de comportamiento coordina acciones y recuperaciones según sus resultados. Este reparto facilita cambiar un componente sin reescribir todo el sistema, siempre que se respeten sus interfaces. [6]

![Diagrama del ciclo robótico: la tarea y el mapa alimentan la planificación; la referencia deseada llega al controlador; sus órdenes pasan a los actuadores y al robot en el entorno. Los sensores producen mediciones para la estimación, que devuelve estado e incertidumbre a planificación y control. Una supervisión didáctica introduce límites, sin representar un circuito de seguridad certificado.](../assets/img/ciclo-robotico-percepcion-control.webp)

*Figura original y determinista del ciclo percepción–estimación–planificación–control. Las flechas distinguen mediciones, estimaciones, referencias y órdenes. La supervisión dibujada es didáctica, no un circuito de seguridad certificado. El reparto se apoya en los conceptos de Modern Robotics y Nav2. [4] [6]*

El ciclo vuelve a observar después de actuar. Una referencia calculada hace unos segundos puede dejar de ser adecuada si aparece un obstáculo. La estimación alimenta tanto la selección del camino como su seguimiento. El sistema necesita definir qué condiciones detienen una acción, cuáles permiten replanificar y cuáles requieren intervención humana. [6] [10]

## 10. Ejemplo: un vehículo de dos ruedas

Construyamos un modelo original de una base diferencial. Tiene dos ruedas motrices de radio `r = 0,05 m`, separadas por `b = 0,30 m`. Las velocidades angulares de las ruedas derecha e izquierda son `ωR` y `ωL`. Suponemos suelo plano, ruedas sin deslizamiento y cumplimiento exacto de las velocidades ordenadas. [4]

La velocidad de avance del centro y su velocidad angular son:

```text
v = r × (ωR + ωL) / 2
ω = r × (ωR − ωL) / b
```

Aquí `v` se mide en metros por segundo, y `ω` en radianes por segundo. Definimos giro positivo cuando la rueda derecha avanza más que la izquierda. Con orientación `θ`, el modelo de movimiento es:

```text
dx/dt = v cos θ
dy/dt = v sin θ
dθ/dt = ω
```

Las ecuaciones conectan el movimiento de las ruedas con la pose plana. El vehículo puede ocupar diferentes posiciones y orientaciones, pero su velocidad instantánea tiene restricciones. Una orden de desplazamiento lateral puro no cabe en este modelo. [4]

| ωR en rad/s | ωL en rad/s | v en m/s | ω en rad/s | Movimiento ideal |
|---|---|---|---|---|
| 4 | 4 | 0,20 | 0 | Avanza recto |
| 6 | 2 | 0,20 | 0,6667 | Avanza y gira |
| 4 | −4 | 0 | 1,3333 | Gira alrededor del centro |

Los valores están calculados para estas dimensiones, no medidos en un vehículo. Si las dos ruedas giran a `4 rad/s` durante un segundo, desde pose `(0, 0, 0)`, el centro llega a `(0,20 m, 0 m, 0 rad)`. Cambiar el radio real modifica la distancia recorrida aunque el encoder registre la misma rotación.

Para el segundo caso, las velocidades son constantes. El centro sigue un arco de radio `R = v/ω = 0,30 m`. Desde la misma pose inicial, después de un segundo:

```text
θ = ωt = 0,6667 rad
x = R sin θ ≈ 0,18551 m
y = R × (1 − cos θ) ≈ 0,06423 m
```

Multiplicar la velocidad de avance por el tiempo y asignar todo al eje X daría `0,20 m`. Ese cálculo ignora que la dirección cambia durante el intervalo. Para pasos cortos puede usarse una integración aproximada, pero debe conocerse su error y actualizar la orientación.

La inversión también es útil. Para solicitar una velocidad de avance y de giro, las velocidades ideales de rueda son:

```text
ωR = (v + bω/2) / r
ωL = (v − bω/2) / r
```

Los motores tienen límites. Si una rueda recibe una orden fuera de rango, limitarla por separado puede alterar la curvatura. El sistema debe decidir cómo reducir la orden conservando el comportamiento previsto y verificar después el movimiento real. La cinemática aporta relaciones; el control y la planificación gestionan su ejecución. [4]

## 11. Ejemplo: un brazo plano de dos articulaciones

Un segundo modelo original tiene dos eslabones rígidos de longitudes `L1 = 0,40 m` y `L2 = 0,30 m`. Los ángulos `q1` y `q2` describen el giro de la primera articulación y el giro relativo de la segunda. La base está en el origen del plano. La cinemática directa sitúa el extremo:

```text
x = L1 cos q1 + L2 cos(q1 + q2)
y = L1 sin q1 + L2 sin(q1 + q2)
```

La suma `q1 + q2` aparece porque la orientación del segundo eslabón depende de ambos giros. Con `q1 = 30°` y `q2 = 60°`, el segundo eslabón queda vertical. El extremo está aproximadamente en `(0,34641 m, 0,50000 m)`. Los grados facilitan la lectura; las funciones de un programa suelen requerir radianes. [4]

La cinemática inversa busca ángulos para un punto deseado. Para este brazo:

```text
cos q2 = (x² + y² − L1² − L2²) / (2 L1 L2)
q1 = atan2(y, x) − atan2(L2 sin q2, L1 + L2 cos q2)
```

El primer resultado debe estar entre `−1` y `1`. Fuera de ese intervalo, el punto no es alcanzable en el modelo. El punto `(0,80 m, 0)` está más lejos que la extensión máxima de `0,70 m`. La imposibilidad geométrica aparece antes de calcular una trayectoria. [4]

Para el objetivo `(0,40 m, 0,30 m)`, se obtiene `cos q2 = 0`. Hay dos soluciones: una usa `q1 = 0°` y `q2 = 90°`; la otra usa aproximadamente `q1 = 73,7398°` y `q2 = −90°`. Ambas colocan el extremo en el mismo punto, con el codo en posiciones distintas.

Elegir una solución exige considerar topes, obstáculos y la configuración inicial. El camino del extremo puede parecer libre mientras el codo golpea un objeto. La comprobación de colisiones debe abarcar el brazo completo y su herramienta. Una solución de cinemática inversa es una configuración candidata, no una secuencia de movimiento ya validada. [4]

El jacobiano relaciona velocidades articulares con la velocidad del extremo. En este modelo plano su determinante es `L1 L2 sin q2`. Para la configuración de 60 grados vale aproximadamente `0,103923 m²`. Cuando el brazo queda alineado, ese determinante se anula y aparece una singularidad: ciertas velocidades del extremo no pueden producirse mediante pequeñas velocidades articulares independientes. [4]

Cerca de una singularidad, una orden moderada en el espacio de tareas puede requerir velocidades articulares grandes. La planificación puede evitar la región o ajustar la tarea. El controlador necesita límites y métodos numéricos adecuados. La mecánica condiciona la computación incluso cuando las ecuaciones están escritas correctamente. [4]

## 12. Control de posición: corregir el error

El controlador compara una referencia con una estimación y calcula una entrada. La referencia puede ser posición, velocidad o fuerza. En el suplemento de Modern Robotics dedicado a entradas de velocidad, se supone que un control inferior consigue las velocidades solicitadas. Esa simplificación permite estudiar la realimentación antes de incorporar la dinámica completa del actuador. [12]

En un modelo original de una dimensión, `x` es posición y `u` es velocidad. Suponemos `dx/dt = u`. La meta fija es `x* = 1 m`. El control proporcional ordena:

```text
e = x* − x
u = Kp e
```

Si `Kp` es positivo, un error positivo genera movimiento hacia la meta. La ganancia se expresa en `s⁻¹`: al multiplicarla por un error en metros produce velocidad en metros por segundo. Para una meta fija y el modelo ideal, `de/dt = −Kp e`, de modo que el error decae exponencialmente. [12]

Una implementación muestreada necesita elegir un intervalo. Tomemos `Kp = 1 s⁻¹` y `T = 0,20 s`. Suponemos una orden constante en cada intervalo y medición exacta al comienzo. El modelo discreto queda:

```text
x siguiente = x actual + T Kp × (1 − x actual)
e siguiente = (1 − T Kp) × e actual
```

Desde `x = 0`, el error se multiplica por `0,8` en cada paso. La tabla omite algunos pasos intermedios, pero conserva su acumulación:

| Paso | Tiempo en s | Posición en m | Orden de velocidad al inicio del paso en m/s |
|---|---|---|---|
| 0 | 0,0 | 0,000000 | 1,000000 |
| 1 | 0,2 | 0,200000 | 0,800000 |
| 2 | 0,4 | 0,360000 | 0,640000 |
| 4 | 0,8 | 0,590400 | 0,409600 |
| 8 | 1,6 | 0,832228 | 0,167772 |
| 12 | 2,4 | 0,931281 | 0,068719 |

Esta es la solución de la recurrencia indicada, no una medición ni una aproximación continua sin muestreo. El modelo discreto ideal converge cuando `0 < T Kp < 2`. Si el producto está entre cero y uno, el error disminuye sin cambiar de signo. Entre uno y dos, alterna de signo mientras su magnitud disminuye. Esas condiciones proceden de exigir que el valor absoluto del multiplicador sea menor que uno.

Un límite de velocidad cambia la respuesta. Si el máximo permitido en este ejemplo fuera `0,40 m/s`, la primera orden quedaría limitada y el primer desplazamiento sería `0,08 m`. Ya no correspondería usar la tabla anterior para describir ese recorrido. La saturación debe incorporarse al modelo y al diseño. [12]

Para una referencia que avanza a velocidad constante, el control P necesita error para producir una velocidad distinta de cero. El suplemento muestra el error estacionario asociado. Añadir la velocidad prevista de la referencia como término anticipado o emplear un componente integral cambia el problema de seguimiento. El integral acumula error; su uso exige gestionar límites y acumulación durante saturación. [4] [12]

El control proporcional de este ejemplo no calcula pares, fricción ni inercia. Un brazo real necesita considerar esas variables y las propiedades del control inferior. Tampoco basta aumentar la ganancia para mejorar siempre la respuesta: ruido, retrasos, vibraciones y límites de actuadores condicionan el comportamiento. [4] [12]

## 13. Tiempo de cálculo, latencia y energía

Un robot actúa mientras el mundo cambia. La planificación de una tarea puede actualizarse con menos frecuencia que el seguimiento de un movimiento. El control de un motor puede necesitar otro ritmo. Las interfaces deben especificar qué variable recibe cada nivel, cómo se actualiza y qué ocurre si deja de llegar. [4] [6]

Frecuencia, latencia y variación temporal responden a preguntas diferentes. La frecuencia indica cuántas actualizaciones ocurren por unidad de tiempo. La latencia mide el retraso entre un evento y su efecto. La variación de ese retraso modifica la regularidad del ciclo. Un cálculo rápido en promedio puede incumplir un plazo importante en ciertos casos.

En un ejemplo ideal, un carro avanza a `0,20 m/s`. Si una observación y su procesamiento retrasan `0,25 s` la reacción, recorre `0,05 m` durante ese intervalo. Si después frena con desaceleración constante de `0,40 m/s²`, la distancia adicional ideal es `v²/(2a) = 0,05 m`. La suma del modelo es `0,10 m`.

Ese resultado sirve para separar recorrido durante el retraso y recorrido durante el frenado. Una distancia de protección real necesita evaluar el sistema completo, sus incertidumbres, su capacidad de parada y la aplicación. El cálculo didáctico no fija una distancia de seguridad ni sustituye la validación de medidas protectoras. [10]

La energía también limita las tareas. Una planificación puede encontrar una ruta geométrica y aun así ignorar que la carga o la batería impiden completarla. En robots de servicio, programar tareas incluye restricciones y recursos compartidos. El trabajo de CoBots estudia asignaciones y transferencias entre robots, además de navegación individual. [13]

Distribuir cómputo fuera del robot introduce comunicaciones en el recorrido. El caso histórico de Shakey utilizó computadoras externas. RT-2 también describe una infraestructura de inferencia remota para modelos grandes. Son decisiones de sistemas distintas, con demandas y tecnologías diferentes; ambas obligan a relacionar cálculo con ejecución física. [3] [7]

## 14. Software modular: ROS 2 y Nav2

ROS ofrece herramientas y convenciones para organizar software robótico. La documentación de ROS 2 Jazzy describe un nodo como una unidad lógica de funcionalidad. Varios nodos pueden compartir proceso o ejecutarse en procesos y máquinas diferentes. Esa organización no obliga a que cada función corresponda a una computadora física. [8]

Un nodo puede procesar imágenes, otro estimar posición y otro controlar una articulación. Los temas permiten intercambiar flujos de mensajes. Los servicios corresponden a solicitudes con respuesta. Las acciones proporcionan una interacción para tareas prolongadas, con realimentación y posibilidad de cancelación. Los parámetros configuran comportamientos. [8]

La interfaz debe conservar significado. Un mensaje de pose necesita un marco y un momento. Una orden de velocidad necesita indicar qué cuerpo describe y cuánto tiempo sigue vigente. Si el estimador cambia de marco sin avisar, los módulos pueden intercambiar mensajes válidos en formato pero incompatibles en interpretación. [6] [8]

Nav2 aplica modularidad a navegación. Sus conceptos incluyen mapas de costes globales y locales, huella del robot, planificación, seguimiento y comportamientos de recuperación. También explica estados de ciclo de vida de nodos, útiles para coordinar configuración y actividad. El funcionamiento depende de que sensores, transformaciones y control del vehículo estén integrados. [6]

Un árbol de comportamiento puede organizar «calcular camino», «seguir camino» y «recuperarse» según los resultados. No es el modelo físico del robot. Una recuperación como girar o retroceder también necesita espacio y condiciones adecuadas. La arquitectura debe definir cuándo esa conducta está permitida. [6] [10]

La referencia de nodos corresponde a Jazzy, una distribución soportada, no a una afirmación sobre la versión más reciente. Este portal explica conceptos y mantiene sus páginas estáticas: no instala ROS ni conecta robots. Usar ese ecosistema tampoco establece por sí solo plazos de tiempo real o seguridad funcional certificada. [8] [10]

## 15. Aprendizaje y modelos de visión, lenguaje y acción

El aprendizaje puede intervenir en diferentes lugares del ciclo. Un modelo puede reconocer objetos, estimar una propiedad visual o proponer acciones. Su salida debe relacionarse con la representación del robot y con lo que sus actuadores pueden realizar. Reconocer una taza no determina automáticamente cómo sujetarla sin volcar su contenido. [4] [7]

El aprendizaje por demostraciones utiliza ejemplos de conducta. Es importante conocer cómo se registraron las observaciones y acciones, qué herramientas se usaron y en qué situaciones. Una política puede funcionar en las escenas del conjunto de entrenamiento y fallar cuando cambian la iluminación, la geometría, la carga o el contacto. La evaluación necesita separar esas variaciones. [7]

RT-2, presentado en 2023, estudia modelos de visión, lenguaje y acción. El equipo ajustó modelos de visión y lenguaje con datos de robot, junto con tareas de visión y lenguaje. Las acciones se representaban mediante tokens, con componentes discretizados. La entrada combinaba observaciones visuales e instrucciones; la salida representaba acciones para el robot. [7]

El trabajo examinó transferencia de conocimiento visual y semántico hacia el uso de habilidades robóticas aprendidas. Una instrucción podía aprovechar relaciones entre objetos o indicaciones semánticas para seleccionar una acción. La publicación diferencia esa capacidad de adquirir movimientos nuevos: las destrezas físicas seguían limitadas por los datos robóticos. [7]

Esa distinción ayuda a interpretar una demostración. Un modelo puede colocar un objeto en un lugar indicado con palabras nuevas y seguir usando un movimiento de recoger y colocar que ya aprendió. La novedad de la instrucción no mide por sí sola la capacidad de ejecutar contactos o maniobras fuera de la experiencia del robot. [7]

El coste de inferencia aparece entre las limitaciones de RT-2. Sus autores señalan que puede convertirse en un problema para control de alta frecuencia. La tasa de decisiones de un modelo grande y la frecuencia de un lazo de motor son magnitudes diferentes. Integrarlas requiere especificar qué mantiene el control inferior mientras llega una decisión nueva. [7]

Un modelo aprendido necesita pruebas sobre órdenes inválidas, escenas ambiguas y recuperación de fallos. La evaluación de la tarea debe registrar también contactos, intervenciones y tiempo, no sólo la interpretación de una frase. RT-2 es un caso publicado de 2023; el capítulo lo utiliza para explicar un mecanismo, sin presentarlo como catálogo de los sistemas más recientes. [7] [10]

## 16. Personas, equipos y colaboración humana

El trabajo robótico combina mecánica, electrónica, percepción, control y operación. Atribuirlo a una sola persona suele ocultar esa división. Shakey ofrece un ejemplo documentado: Rosen impulsó el proyecto, Hart y sus colaboradores desarrollaron búsqueda, y Fikes y Nilsson trabajaron en planificación. La retrospectiva describe también integración, pruebas y ejecución. [3]

La robótica de servicio muestra otra relación con las personas. En la publicación de 2015, Manuela Veloso, Joydeep Biswas, Brian Coltin y Stephanie Rosenthal presentan CoBots, robots móviles capaces de realizar tareas en edificios de oficinas. El trabajo integra localización, asignación de tareas y autonomía simbiótica. [13]

Los CoBots descritos tenían bandejas, pero carecían de manos para manipular objetos. Podían transportar una carga y pedir a una persona que la colocara o que accionara un ascensor. La petición de ayuda formaba parte del plan. También se trataban situaciones en que nadie ayudaba o la ayuda producía información equivocada. [13]

El artículo relaciona la localización de larga duración con el trabajo de Biswas y la programación de tareas y transferencias con el de Coltin. La planificación centrada en las personas incorpora trabajos de Rosenthal y Veloso sobre pedir ayuda y modelar disponibilidad. Es una contribución técnica: seleccionar cuándo, dónde y a quién preguntar modifica el coste y la viabilidad de una tarea. [13]

La autonomía simbiótica permite diseñar alrededor de capacidades reales. Un robot puede realizar ciertos tramos y necesitar ayuda en otros. La evaluación debe registrar esas intervenciones para que el visitante o usuario entienda el servicio que recibirá. La autonomía se describe mediante tareas y condiciones concretas, no mediante una etiqueta única. [13]

Daniela Rus aporta otra línea: la conexión entre cuerpo, materiales y control. Su perfil institucional reúne investigación en robótica y proyectos de interacción, demostraciones y sistemas distribuidos. La revisión que escribió con Tolley en 2015 sitúa la robótica blanda como un campo de diseño y control de cuerpos deformables. Estos trabajos amplían la historia más allá del brazo rígido industrial. [11] [14]

## 17. Seguridad de una aplicación robótica

Un sistema robótico puede golpear, atrapar, cortar o liberar una carga. El peligro depende del robot, la herramienta, la pieza, el espacio y la tarea. Una pinza pequeña con una pieza afilada plantea riesgos distintos de un brazo vacío. La guía técnica de OSHA organiza la evaluación de riesgos alrededor de aplicaciones y actividades. [10]

La integración debe considerar operación normal, programación, instalación y mantenimiento. Durante una intervención pueden cambiar las posiciones de las personas y el modo del equipo. La pérdida de energía no elimina necesariamente una carga suspendida o la energía acumulada en otros elementos. Las medidas protectoras necesitan abarcar esas situaciones. [10]

Una aplicación colaborativa requiere funciones y medidas adecuadas para su caso. La guía distingue contactos transitorios de situaciones de atrapamiento. También incluye herramientas, cargas, geometría y validación. La palabra «cobot» no sustituye esa evaluación ni garantiza que toda tarea pueda realizarse junto a personas sin protección adicional. [10]

Evitar obstáculos en un mapa de navegación y proteger a personas son problemas relacionados, pero con requisitos diferentes. Un monitor de software puede mejorar la conducta y seguir sin constituir una función de seguridad certificada. La supervisión del diagrama del capítulo sirve para comprender el reparto de decisiones; no especifica un circuito protector. [6] [10]

OSHA es una fuente estadounidense y la página consultada cita estándares de distintas fechas. Aquí se utilizan sus principios de evaluación por tarea, validación y formación. Una instalación real requiere determinar los requisitos aplicables a su lugar, equipo y uso. Las actividades del capítulo permanecen en modelos de papel para no trasladar ejercicios idealizados a máquinas en movimiento. [10]

## 18. Evaluar un robot como sistema

Una prueba debe comenzar con una tarea y condiciones definidas. «Llegar a la sala» necesita precisar la sala, la tolerancia de llegada, las zonas permitidas y qué cambios se esperan en el entorno. «Transportar la caja» incluye conservar la carga y entregarla en el lugar adecuado. La evaluación observa el proceso completo, no sólo un módulo aislado. [4] [13]

| Dimensión de evaluación | Qué registrar | Por qué cambia la interpretación |
|---|---|---|
| Éxito de tarea | Resultado y criterios usados | Una llegada próxima puede ser insuficiente para entregar una pieza |
| Intervención humana | Cantidad, motivo y duración | Revela qué parte de la tarea necesitó ayuda |
| Movimiento | Error de seguimiento y condiciones de carga | Conecta el plan con la ejecución física |
| Percepción y localización | Errores, pérdida de seguimiento y recuperación | Explica fallos que una imagen final no muestra |
| Tiempo | Duración, retrasos y esperas | Separa cálculo, desplazamiento y cooperación |
| Incidentes | Contactos no previstos y acciones protectoras | Permite estudiar riesgos y corregir el sistema |

La tabla es una propuesta editorial para organizar observaciones. Los métodos concretos deben adaptarse al robot y a la aplicación. El artículo de CoBots, por ejemplo, registra desplazamiento entre intervenciones y descompone tiempos de tareas; RT-2 evalúa habilidades e interpretación en condiciones experimentales definidas. Son preguntas de evaluación diferentes. [7] [13]

La repetición ayuda a distinguir una demostración de un comportamiento consistente. Deben registrarse también fallos y cambios de condiciones. Una comparación pierde significado si un sistema recibe objetos más fáciles, otra iluminación o ayuda humana no contabilizada. El protocolo debe indicar esas diferencias antes de interpretar porcentajes. [7] [13]

Probar componentes sigue siendo necesario. Puede verificarse una transformación de coordenadas, una solución de cinemática o una transición de software. Después hay que comprobar su integración: que el controlador recibe el marco correcto, que un objetivo cancelado deja de producir órdenes y que las observaciones antiguas se gestionan como tales. [6] [8]

La simulación permite experimentar con modelos y casos difíciles sin exponer personas a una máquina. Su utilidad depende de las propiedades representadas. El modelo de ruedas de este capítulo ignora deslizamiento; el del brazo ignora elasticidad y dinámica. Una prueba virtual debe declarar esos supuestos cuando se use para explicar o predecir conducta física. [4] [5]

## 19. Cronología documentada

Las fechas distinguen desarrollo, instalación, publicación y lanzamiento. Los hitos enlazan desde la cronología general del portal al contexto del capítulo. Las filas técnicas recientes describen publicaciones concretas, no el estado universal de la robótica.

| Fecha | Acontecimiento | Contexto |
|---|---|---|
| 1959 | Desarrollo del robot de Devol y Engelberger | IFR describe accionamiento hidráulico y programa en tambor magnético. [1] |
| 1961 | Unimate entra en una planta de General Motors | Instalación para manipular piezas calientes de fundición en Nueva Jersey. [1] |
| 1966–1972 | Proyecto Shakey en SRI | Integra percepción, planificación y acción en un entorno preparado. [2] [3] |
| 1968 | Publicación del trabajo de A* | Hart, Nilsson y Raphael conectan costes y heurísticas para búsqueda. [3] |
| 1971 | STRIPS | Fikes y Nilsson formalizan acciones mediante condiciones y cambios de estado. [3] |
| 1972 | PLANEX | Fikes, Hart y Nilsson relacionan ejecución, fallos y replanificación. [3] |
| 1973 | Producción de Vicarm | La cronología industrial vincula el brazo con Scheinman y el Stanford Arm. [1] |
| 1974 | IRB 6 de ASEA en la cronología industrial | Control por microprocesador y accionamiento eléctrico; la presentación previa fue en 1973. [1] |
| 1978 | Desarrollo de PUMA | Unimation/Vicarm, con apoyo de General Motors, trabaja en manipulación para ensamblaje. [1] |
| 1978 | Concepto SCARA de Hiroshi Makino | Disposición de articulaciones orientada a tareas de ensamblaje. [1] |
| 1981 | Lanzamientos industriales de SCARA | IFR registra equipos de Sankyo Seiki y Hirata. [1] |
| 1985 | Memorando de Brooks sobre control por capas | Módulos asíncronos y comportamientos; resultados del memo en simulación detallada. [5] |
| 1986 | Discusiones sobre mapas probabilísticos conjuntos | El tutorial de SLAM describe el encuentro de investigadores y el problema de correlaciones. [9] |
| 1995 | Formulación y nombre SLAM en una revisión | El tutorial sitúa ese episodio en el International Symposium on Robotics Research. [9] |
| 2002 | Taller y escuela de SLAM | Crece la comunidad que estudia cálculo, asociación y aplicaciones. [9] |
| 2006 | Tutorial de Durrant-Whyte y Bailey | Expone formulación probabilística, EKF-SLAM, FastSLAM y límites prácticos. [9] |
| 2015 | Publicación de CoBots | Veloso, Biswas, Coltin y Rosenthal integran navegación, tareas y petición de ayuda. [13] |
| 2015 | Revisión de robótica blanda de Rus y Tolley | Relaciona diseño, fabricación y control de cuerpos deformables. [14] |
| 2017 | Modern Robotics de Lynch y Park | El texto reúne mecánica, planificación y control en una exposición técnica. [4] |
| 2023 | RT-2 en CoRL | Estudia transferencia de visión y lenguaje hacia acciones aprendidas de un robot. [7] |

## 20. Glosario de mecanismos y representaciones

**Actuador.** Elemento que convierte energía en esfuerzo mecánico. Su capacidad de par, fuerza y velocidad condiciona el movimiento. [4]

**Configuración.** Conjunto de variables que describe una disposición del sistema, como los ángulos de un brazo. El espacio de configuraciones reúne las disposiciones posibles. [4]

**Pose.** Posición y orientación respecto de un marco. En un modelo plano puede expresarse como `(x, y, θ)`. [4]

**Cinemática directa e inversa.** La directa obtiene la pose a partir de una configuración. La inversa busca configuraciones para una pose o posición deseada. Puede tener varias soluciones o ninguna. [4]

**Jacobiano.** Relación local entre velocidades de configuración y de tarea. Permite identificar pérdidas de capacidad de movimiento en singularidades. [4]

**Odometría.** Estimación de movimiento incremental. Puede ofrecer continuidad local y acumular deriva respecto del entorno. [6]

**SLAM.** Estimación conjunta de localización y mapa a partir de movimiento y observaciones. Sus errores están relacionados. [9]

**Camino y trayectoria.** El camino describe una sucesión geométrica. La trayectoria especifica también su evolución temporal. [4]

**Realimentación.** Uso de información sobre el estado para corregir una orden. El control proporcional del ejemplo usa el error de posición. [12]

**Saturación.** Límite de la entrada o salida que impide ejecutar la orden calculada. Cambia la respuesta del modelo de control. [12]

**Autonomía simbiótica.** En CoBots, organización de tareas que incluye pedir ayuda para superar limitaciones del robot. [13]

**Modelo de visión, lenguaje y acción.** Modelo que relaciona observaciones e instrucciones con acciones representadas para un robot; RT-2 es un caso publicado. [7]

## 21. Actividades seguras sobre papel

### Reconstruir un arco de movimiento

Usa las dimensiones de la base diferencial. Calcula las velocidades para ruedas a `6 rad/s` y `2 rad/s`. Dibuja el círculo ideal de radio `0,30 m` y marca la pose después de un segundo. Compara el desplazamiento del centro con la distancia recorrida sobre el arco. Explica por qué son magnitudes diferentes.

Después cambia ambas velocidades a `4 rad/s`. La velocidad de avance se conserva, pero desaparece el giro. El ejercicio muestra que una misma rapidez puede corresponder a recorridos distintos. No hace falta construir ni conducir un vehículo.

### Encontrar dos posiciones del codo

Dibuja los dos eslabones a escala y el objetivo `(0,40 m, 0,30 m)`. Construye las dos soluciones indicadas. Añade un obstáculo de papel y comprueba si afecta a una solución, a las dos o al recorrido entre ellas. Considera el grosor del brazo, no sólo el punto del extremo.

Prueba después el objetivo `(0,80 m, 0)`. Decide su alcanzabilidad usando las longitudes antes de introducir ángulos. Así separas una imposibilidad geométrica de un fallo numérico del algoritmo.

### Cambiar la ganancia y el muestreo

Escribe la recurrencia del control proporcional en una hoja de cálculo, sin macros ni conexiones a equipos. Mantén `T = 0,20 s` y prueba ganancias de `1`, `6` y `11 s⁻¹`. Observa el multiplicador del error y clasifica convergencia sin cambio de signo, convergencia alternante o crecimiento.

Añade un límite de velocidad de `0,40 m/s` y vuelve a calcular desde cero. Compara la primera posición con la tabla sin saturación. Identifica qué supuesto cambió; no atribuyas la diferencia a una medición real.

### Describir una petición de ayuda

Diseña una tarea ficticia para un carro con bandeja y sin manos. Indica qué parte puede realizar, qué ayuda necesita y qué hará si nadie responde. Registra la espera como parte del tiempo de tarea. El propósito es describir autonomía por capacidades, siguiendo el problema estudiado por CoBots, no presentar una conducta humana como un recurso ilimitado. [13]

### Identificar un dato fuera de contexto

Escribe una medición como «objeto a un metro delante». Añade marco, momento y sensor. Gira en el dibujo la base 90 grados y transforma la posición al marco global. Comprueba cómo cambia la interpretación si el dato pertenece al instante anterior al giro. Esta actividad conecta geometría y tiempo sin usar sensores reales. [4] [6]

## 22. Conexiones con otras lecturas

La [historia de la inteligencia artificial](../historia/articulos/historia-inteligencia-artificial.html) desarrolla búsqueda, representación y aprendizaje. La robótica añade un cuerpo, sensores, energía y contacto a esas preguntas. El capítulo de [computación analógica](../historia/articulos/computacion-analogica-modelos-continuos.html) explica integradores y realimentación en modelos continuos, conceptos relacionados con las ecuaciones de movimiento y control.

La lectura de [lenguajes, sistemas operativos, Unix y Linux](../historia/articulos/lenguajes-sistemas-operativos-unix-linux.html) sitúa las herramientas de software. El capítulo de [supercomputación](../historia/articulos/supercomputacion-datos-arquitecturas.html) ayuda a comprender costes de cálculo y arquitecturas paralelas. La [computación en la nube](../historia/articulos/computacion-nube-historia-arquitectura.html) permite estudiar decisiones sobre servicios remotos sin confundirlos con los lazos físicos del robot.

El [cómputo espacial](../historia/articulos/computacion-espacial-apollo-soyuz.html) trata navegación, software de vuelo y operación humana en su contexto histórico. Los laboratorios en https://lab.computo.org/ y https://lab.computo.org/linux/ mantienen sus tutoriales y motores. La nueva lectura amplía el portal; no modifica esos sistemas ni añade un simulador robótico.

## Referencias

Las fuentes respaldan los episodios y mecanismos indicados junto a cada cita. Las fórmulas trabajadas, tablas numéricas, figura y actividades son desarrollos originales. El caso de robótica blanda utiliza el resumen público y los metadatos de la revisión de Rus y Tolley. La bibliografía descargable conserva institución, idioma, fechas disponibles y alcance de cada fuente.

[1]: https://ifr.org/robot-history "International Federation of Robotics — Robot History"
[2]: https://www.sri.com/hoi/shakey-the-robot/ "SRI International — Shakey the Robot"
[3]: https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/General%20Essays/Shakey-aimag-17.pdf "Benjamin Kuipers, Edward Feigenbaum, Peter Hart y Nils Nilsson — Shakey: From Conception to History"
[4]: https://hades.mech.northwestern.edu/images/7/7f/MR.pdf "Kevin M. Lynch y Frank C. Park — Modern Robotics: Mechanics, Planning, and Control"
[5]: https://people.csail.mit.edu/brooks/papers/AIM-864.pdf "Rodney A. Brooks — A Robust Layered Control System for a Mobile Robot"
[6]: https://docs.nav2.org/concepts/index.html "Nav2 — Navigation Concepts"
[7]: https://proceedings.mlr.press/v229/zitkovich23a/zitkovich23a.pdf "Equipo RT-2 — Vision-Language-Action Models Transfer Web Knowledge to Robotic Control"
[8]: https://docs.ros.org/en/jazzy/Concepts/Basic/About-Nodes.html "ROS 2 Jazzy — Understanding nodes"
[9]: https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf "Hugh Durrant-Whyte y Tim Bailey — Simultaneous Localisation and Mapping: Part I The Essential Algorithms"
[10]: https://www.osha.gov/otm/section-4-safety-hazards/chapter-4 "OSHA Technical Manual — Industrial Robot Systems and Industrial Robot System Safety"
[11]: https://www.csail.mit.edu/person/daniela-rus "MIT CSAIL — Daniela Rus"
[12]: https://modernrobotics.northwestern.edu/nu-gm-book-resource/11-3-motion-control-with-velocity-inputs-part-1-of-3/ "Modern Robotics — 11.3. Motion Control with Velocity Inputs, Part 1 of 3"
[13]: https://ijcai.org/proceedings/2015/0656.pdf "Manuela Veloso, Joydeep Biswas, Brian Coltin y Stephanie Rosenthal — CoBots: Robust Symbiotic Autonomous Mobile Service Robots"
[14]: https://www.nature.com/articles/nature14543 "Daniela Rus y Michael T. Tolley — Design, fabrication and control of soft robots"
