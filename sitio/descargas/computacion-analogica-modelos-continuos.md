# Computación analógica: máquinas que calculan con magnitudes continuas

**Edición:** computo.org · 12 de diciembre de 2026. Texto original en español. Los modelos, valores de ejemplo y el diagrama de realimentación son didácticos; no describen un equipo construido ni resultados experimentales.

Una computadora analógica representa cantidades mediante magnitudes físicas que pueden variar de manera continua. Un giro puede representar una distancia; una tensión eléctrica, una velocidad; el nivel de un depósito, una cantidad acumulada. Sus conexiones hacen que esas magnitudes se relacionen de acuerdo con las ecuaciones del problema. Así puede obtener una curva de evolución sin convertir cada estado intermedio en una cadena de cifras. [6] [7]

Esta forma de calcular tuvo aplicaciones prácticas en navegación, redes eléctricas, economía y simulación de vuelo. Coexistió con las máquinas digitales y se combinó con ellas. La investigación sobre cálculo en memoria muestra otra organización: ciertas operaciones se realizan mediante conductancias y corrientes, mientras circuitos digitales coordinan el trabajo. La historia analógica permite entender esas decisiones y sus límites físicos. [1] [2] [5] [8] [12]

## 1. Qué hace que un cálculo sea analógico

La palabra «analógico» se refiere a una correspondencia entre representaciones. Si una tensión representa una altura, duplicar esa tensión representa duplicar la altura dentro de la escala elegida. La máquina debe preservar las relaciones matemáticas relevantes. No necesita parecerse físicamente al objeto estudiado: un circuito eléctrico puede representar un sistema mecánico porque ambos obedecen ecuaciones de la misma forma. [6] [7]

Un ejemplo sencillo es la acumulación. La cantidad de agua de un depósito aumenta con el caudal de entrada y disminuye con el de salida. La carga de un capacitor cambia con la corriente que recibe. Con las escalas apropiadas, ambos sistemas pueden representar una integral. El resultado depende de cuánto había al comienzo y de todo lo que entró o salió después. [5] [6]

Una computadora digital representa valores mediante símbolos de un conjunto discreto y aplica reglas a esas representaciones. Puede calcular aproximaciones excelentes de una evolución continua, pero sus estados numéricos tienen una codificación finita. En una máquina analógica, el valor representado depende directamente de una magnitud física. La resolución útil queda limitada por el dispositivo y su medición. [7]

Conviene separar dos preguntas: cómo se representa un valor y cuándo se actualiza. Una señal puede conservar una amplitud continua y observarse en instantes separados. También puede digitalizarse una medición de un proceso continuo. Por eso «analógico» y «tiempo continuo» no son expresiones intercambiables en todos los sistemas. Las arquitecturas híbridas combinan deliberadamente estas posibilidades. [7]

Tampoco toda computadora mecánica es analógica. Una rueda que codifica diez posiciones numeradas puede participar en aritmética digital decimal. Un eje cuyo ángulo representa una variable continua cumple otra función. La presencia de engranajes, cables o válvulas no basta para clasificar una máquina: hay que examinar qué representan y cómo operan. [2] [7]

## 2. Mareas: sumar oscilaciones antes de los programas digitales

Una predicción de mareas puede organizarse como suma de componentes periódicas. Cada componente tiene una amplitud, una velocidad angular y una fase. Los parámetros se obtienen del análisis de observaciones de un lugar. La máquina predictora combina esos movimientos para calcular la altura correspondiente a otros instantes. [1]

En una formulación didáctica reducida, la altura puede escribirse así:

```text
h(t) = h₀ + A₁ cos(ω₁t + φ₁) + A₂ cos(ω₂t + φ₂) + …
```

Cada término aporta una oscilación. Un mecanismo ajusta la amplitud; otro establece la relación de velocidades. El sistema de suma reúne sus desplazamientos y mueve un indicador o una pluma. La predicción resulta de esa composición física, no de leer una secuencia de instrucciones aritméticas almacenadas. [1]

NOAA fecha en 1873 la construcción de la máquina diseñada por William Thomson, después lord Kelvin. Sumaba diez componentes principales y trazaba una curva. La máquina estadounidense de William Ferrel quedó terminada en 1882. Indicaba tiempos y alturas de pleamares y bajamares mediante escalas, con una organización distinta de la registradora de curvas. [1]

La Tide-Predicting Machine No. 2 del Coast and Geodetic Survey se completó en 1910. Consideraba treinta y siete componentes. Sumaba tanto la expresión de la altura como la de su derivada para localizar los extremos. Así podía asociar las alturas con las horas de pleamar y bajamar. [1]

Aquí hay una distinción técnica útil. Sumar armónicos ya conocidos es una forma de cálculo analógico. Integrar una ecuación diferencial es otra. Ambas pueden usar mecanismos continuos, pero no realizan necesariamente la misma operación. Una máquina de mareas tampoco incorpora por sí sola todas las causas de una inundación costera. Su cálculo depende de las variables y los términos incluidos en el modelo. [1] [7]

El cambio de tecnología no eliminó la representación matemática del fenómeno. NOAA sitúa en 1966 el comienzo de sus predicciones mediante computadoras electrónicas. Las constantes y las expresiones armónicas podían trasladarse a software. Cambió la manera de ejecutar el cálculo, no la necesidad de observaciones y de un modelo adecuado para cada lugar. [1]

## 3. Cómo un disco y una rueda pueden integrar

Integrar significa acumular una cantidad variable respecto a otra. Si se conoce la velocidad de un vehículo durante un intervalo, su integral proporciona el desplazamiento correspondiente. Para obtener la posición hace falta añadir la posición inicial. En una representación gráfica, una integral también puede interpretarse como un área con signo. [2] [6]

Un integrador mecánico de disco y rueda aprovecha la velocidad de la superficie de un disco giratorio. Cerca del centro, esa superficie recorre poca distancia por vuelta. Cerca del borde, recorre más. Una rueda apoyada en el disco gira según el radio de contacto, siempre que el contacto transmita el movimiento sin deslizar. [2] [3]

Si el giro del disco representa el avance de la variable independiente y el radio representa el valor de una función, el giro acumulado de la rueda representa su integral, con un factor de escala. Desplazar el punto de contacto al otro lado del centro permite cambiar el signo del movimiento. El principio relaciona una geometría ajustable con una acumulación mecánica. [2]

El problema aparece al conectar esa salida con otra máquina. Una rueda delicada puede registrar un movimiento con precisión, pero no entregar suficiente par para mover muchos ejes. Si la carga la hace deslizar, la representación pierde su relación matemática. Encadenar integradores exigía separar la señal que determina el movimiento de la energía necesaria para transmitirlo. [2] [3]

Un amplificador de par resuelve esa separación mediante una fuente externa de energía. Un pequeño movimiento de entrada gobierna una salida capaz de mover una carga mayor. No crea energía ni aumenta la exactitud automáticamente. Permite que una señal mecánica controle otro mecanismo sin pedir al contacto de integración todo el esfuerzo de arrastre. [2]

## 4. El analizador diferencial de Bush fue un trabajo de equipo

En octubre de 1931, Vannevar Bush publicó la descripción de un analizador diferencial puesto en servicio en el MIT. Su artículo explica unidades integradoras, conexiones, escalas y procedimientos para resolver problemas. También trata el deslizamiento y la holgura mecánica, que podían introducir errores al transmitir movimientos. [2]

El equipo configuraba relaciones entre ejes para representar una ecuación. Una salida podía volver a otra unidad como entrada. Esa realimentación permitía que la máquina generara una solución completa a partir de sus condiciones iniciales. Las mesas de entrada incorporaban funciones dibujadas; las de salida registraban las curvas resultantes. [2] [3]

Bush reconoció la ayuda de Nieman y el amplificador de par desarrollado por Bethlehem Steel. Agradeció también el trabajo de Harold Hazen durante el desarrollo, la dirección de laboratorio de M. F. Gardner y S. H. Caldwell, y la labor de L. E. Frost y Maurice Forbes. El artículo deja ver una combinación de formulación matemática, diseño, dibujo y fabricación de precisión. [2]

Esta organización importa tanto como la máquina final. Un modelo podía estar bien planteado y fallar por una conexión equivocada. Un mecanismo bien construido podía responder a una ecuación mal escalada. Preparar el problema, ajustar la máquina, seguir las entradas y analizar la curva eran partes del cálculo. El operador no desaparecía al comenzar el movimiento. [2]

Los analizadores diferenciales se extendieron a centros de investigación de distintos países durante las décadas siguientes. Se utilizaron en balística, redes eléctricas y otros problemas científicos. La historia documentada por IEEE también muestra máquinas con diferentes cantidades de integradores y formas de interconexión. «Analizador diferencial» designa una familia, no un único modelo con prestaciones universales. [3]

Claude Shannon publicó en 1941 un tratamiento teórico de la computación analógica, señalado en la retrospectiva de Yannis Tsividis. Esa historia conecta el análisis de máquinas continuas con una figura asociada habitualmente a circuitos digitales e información. Un modelo matemático ideal, sin embargo, debe distinguirse de un aparato físico de precisión limitada. [7] [9]

## 5. Del eje mecánico a la tensión eléctrica

La computación analógica electrónica representa variables mediante tensiones o corrientes y organiza operaciones con circuitos. Resistencias, capacitores y amplificadores pueden producir relaciones equivalentes a las de un modelo dinámico. Durante la década de 1940 se expandió esta vía, que después tuvo fabricantes y usuarios en varios países. [6] [9]

El amplificador operacional resulta útil porque la realimentación externa permite definir una operación. Con ciertas resistencias actúa como sumador ponderado. Al introducir un capacitor en la realimentación puede actuar como integrador. Los coeficientes dependen de los componentes y de su configuración, dentro del intervalo de funcionamiento del circuito. [6]

Las máquinas electrónicas evitaron problemas propios del contacto entre ruedas y discos, pero introdujeron otros. El desequilibrio del amplificador, la fuga de un capacitor y la temperatura podían alterar el resultado. La energía y el tiempo seguían teniendo una presencia física que la programación debía considerar. [6] [7]

El manual del Heathkit EC-1 permite observar cómo se enseñaba este trabajo. Describe nueve amplificadores, ajustes de balance, potenciómetros de coeficientes y controles de reinicio y repetición. Las instrucciones vinculan el funcionamiento del equipo con las ecuaciones que debía resolver. Es evidencia de una cultura de cálculo basada en preparar y medir circuitos. [11]

Ese manual también documenta altas tensiones de alimentación. Su valor aquí es histórico y técnico; las actividades del capítulo se realizan con papel y cálculos numéricos. Operar o restaurar un aparato de válvulas requiere conocimientos y procedimientos de seguridad distintos de leer su esquema. [11]

## 6. Programar mediante conexiones

Un panel de conexiones expresa qué señal recibe cada operación. Para representar una suma, se conectan las variables a las entradas correspondientes. Para representar una ecuación dinámica, se enlazan integradores y se devuelve una combinación de sus salidas a las entradas. Los ajustes de coeficientes completan ese programa físico. [6] [10]

Una diferencia respecto a un programa almacenado es dónde reside la relación entre operaciones. En un panel manual reside en los cables, las posiciones de los controles y los modos del equipo. No basta con conservar una lista de resultados. Para reproducir el experimento hacen falta el diagrama, las escalas, los coeficientes y las condiciones iniciales. [6] [7]

El procedimiento comienza con el problema. Primero se identifican las variables y sus unidades. Después se escribe la relación que describe sus cambios. Se despeja la derivada de mayor orden y se expresa el resto mediante variables disponibles. Cada integración produce un estado que puede utilizarse de nuevo en esa relación. [6]

Una ecuación de segundo orden suele convertirse en dos ecuaciones de primer orden. Así se preparan dos integradores y se evitan, cuando es posible, diferenciadores directos. La diferenciación amplifica componentes rápidas de una señal, incluido ruido de alta frecuencia. Integrar y realimentar suele ofrecer una implementación más conveniente. [6] [7]

El panel tampoco obliga a que todo sea lineal. Multiplicadores y generadores de funciones permiten introducir ciertas relaciones no lineales. Comparadores pueden seleccionar ramas o detener una operación cuando se alcanza un umbral. La variedad de problemas depende de los elementos disponibles y de sus límites, no sólo de la cantidad de cables. [7] [10]

## 7. Las operaciones básicas y sus signos

El bloque más sencillo multiplica una señal por una constante. Un potenciómetro usado como divisor proporciona una fracción ajustable de una tensión. Para conseguir otros factores se combinan las escalas de las variables y las ganancias de los amplificadores. Confundir el coeficiente del modelo con la posición de un mando puede producir una simulación incorrecta. [6]

Un sumador ponderado reúne varias entradas. En una configuración inversora ideal, su relación puede expresarse así:

```text
Vsalida = −(a·V₁ + b·V₂ + c·V₃)
```

Los coeficientes positivos corresponden a relaciones entre resistencias en esa configuración. El signo menos forma parte de la operación del circuito. Si el modelo necesita una suma positiva, hay que compensar esa inversión o elegir otras representaciones de las variables. [6]

El integrador operacional inversor tiene esta forma ideal:

```text
Vsalida(t) = Vsalida(0) − (1/RC)·∫ Ventrada(s) ds
```

La integral se toma desde el comienzo de la operación hasta el instante observado. `R` es la resistencia de entrada y `C` la capacidad de realimentación. La condición inicial establece el valor desde el que parte la salida. El factor `1/RC` fija una escala temporal, además de la inversión de signo. [6] [11]

Un integrador matemático dibujado sin inversión y un integrador operacional inversor no se pueden intercambiar sin revisar signos. Una realimentación que debería reducir una desviación puede reforzarla si se conecta con el signo equivocado. En un caso aparecerá aproximación al equilibrio; en el otro puede crecer la señal hasta saturar la salida. [6]

Un multiplicador de dos variables cumple otra función: hace que el resultado dependa del producto de dos señales cambiantes. Eso permite expresar interacciones que un coeficiente constante no representa. Su rango y su precisión también cuentan al decidir cómo escalar la ecuación. [6] [7]

## 8. Condiciones iniciales, operar, retener y repetir

Una ecuación diferencial describe una familia de evoluciones. Las condiciones iniciales seleccionan una de ellas. En un modelo de movimiento, la posición inicial y la velocidad inicial pueden ser independientes. En un modelo de depósito, hace falta establecer la cantidad de líquido presente antes de abrir la entrada. [6]

Las computadoras analógicas electrónicas preparan los integradores antes de resolver. El modo de condición inicial fija sus salidas a los valores requeridos. Al pasar a operación, los estados comienzan a cambiar según las entradas. Ciertos equipos ofrecen retención para suspender temporalmente esa evolución y observar los valores. [6] [10]

La retención real no convierte un capacitor en una memoria perfecta. La fuga, la deriva y otras imperfecciones pueden cambiar la señal durante la pausa. También hay que distinguir el valor que necesita la salida de la polaridad exigida por un terminal de condición inicial. El manual del equipo determina esa convención. [6] [7]

El modo repetitivo alterna preparación y operación. Permite observar una curva recurrente en un osciloscopio mientras se modifica un parámetro. La máquina vuelve a resolver el problema desde su inicio, en lugar de continuar indefinidamente el estado de la ejecución anterior. [8] [10]

Ese método favorece preguntas experimentales: ¿cómo cambia una oscilación al aumentar el amortiguamiento?, ¿qué condición inicial produce una trayectoria diferente?, ¿cuándo se sale una variable del rango? La observación rápida facilita explorar, pero las comparaciones cuantitativas todavía requieren calibración y registro de los ajustes. [6] [8]

## 9. Un depósito como modelo trabajado

Supongamos un depósito de sección constante. Su entrada es regulable y su salida, dentro del intervalo modelado, es proporcional a la altura del líquido. El nivel sube rápido cuando hay una entrada grande y poca salida. A medida que aumenta la altura, crece la salida y se reduce la diferencia entre ambas.

Esta proporcionalidad es una hipótesis del ejemplo, no la ley general de cualquier orificio. El diseño de la salida importa. El estudio histórico del MONIAC describe formas especiales que permitían obtener relaciones hidráulicas buscadas. Un depósito cualquiera no reproducirá automáticamente la misma ecuación. [5]

Definimos una altura de referencia `H` y un tiempo característico `T`. La entrada normalizada `u` será constante durante cada prueba. El modelo queda así:

```text
dh/dt = (H·u − h)/T
```

Dividimos la altura por `H` y llamamos `x = h/H` al resultado. También definimos el tiempo sin unidades `τ = t/T`. La ecuación se simplifica:

```text
dx/dτ = u − x
x(0) = 0
```

Para obtener la derivada basta con restar el estado actual a la entrada. Al integrar esa diferencia aparece el nuevo estado. La salida del integrador vuelve al bloque de resta y cierra la realimentación. Es una formulación original del ejemplo que utiliza las operaciones documentadas en los manuales. [6] [7]

![Modelo matemático ideal: la entrada u llega con signo positivo al bloque diferencia e igual a u menos x; la diferencia alimenta un integrador no inversor; su salida x vuelve con signo negativo a la diferencia; una conexión discontinua fija x inicial igual a cero.](../assets/img/modelo-analogico-realimentacion.webp)

*Figura 1. Diagrama original y determinista del modelo `dx/dτ = u − x`. La conexión discontinua configura la condición inicial; la rama de retorno aporta `−x`. El integrador dibujado es matemático y no inversor. Para implementarlo con integradores operacionales inversores deben ajustarse los signos y las escalas. No es un plano eléctrico cableable. [6] [7]*

Cuando `u = 1` y `x(0) = 0`, la solución ideal es `x(τ) = 1 − exp(−τ)`. Al principio la diferencia vale uno y el estado aumenta. Después, cuanto más se aproxima `x` a uno, menor es su derivada. El equilibrio está en `x = 1`, donde entrada y salida se compensan.

La tabla usa `H = 100 cm` y la representación eléctrica `V = 5x`. Los valores se calcularon con la solución matemática y se redondearon. No son mediciones de una computadora analógica.

| Tiempo normalizado τ | Estado x | Altura h en cm | Tensión V en voltios |
| --- | --- | --- | --- |
| 0 | 0,000000 | 0,000 | 0,0000 |
| 0,5 | 0,393469 | 39,347 | 1,9673 |
| 1 | 0,632121 | 63,212 | 3,1606 |
| 2 | 0,864665 | 86,466 | 4,3233 |
| 3 | 0,950213 | 95,021 | 4,7511 |
| 5 | 0,993262 | 99,326 | 4,9663 |

La forma de la curva ofrece una comprobación: con estas condiciones el nivel debe crecer sin superar el equilibrio. Una caída inicial o un crecimiento que se acelera indicarían otra ecuación, otra condición inicial o un error de signo. En una máquina real también habría que comprobar los componentes y la medición. [6]

## 10. Escalar amplitud y tiempo

Una variable del problema puede ser demasiado grande o demasiado pequeña para representarla directamente. No se requieren millones de voltios para simular una población de millones de individuos. Se define una correspondencia entre el valor físico de la señal y el valor del modelo. [7] [10]

En el depósito, `V = 5x` equivale a `0,05 V` por centímetro. El equilibrio de cien centímetros se representa mediante cinco voltios. Si se eligiera una máquina cuyo intervalo de salida fuera de menos diez a más diez voltios, esa trayectoria usaría parte de su rango y dejaría margen. Ese intervalo es un ejemplo documentado en equipos concretos, no una propiedad universal de la computación analógica. [6] [10]

Elegir una escala demasiado grande puede provocar saturación. Una variable interna puede superar el rango aunque la salida que interesa parezca pequeña. Por eso hay que estimar también velocidades, aceleraciones y señales intermedias. Una escala demasiado pequeña reduce la separación entre el resultado útil y el ruido de la representación. [6] [7]

El tiempo de la máquina puede diferir del tiempo representado. Supongamos que `T = 10 minutos` para el depósito y que deseamos representar ese intervalo en dos segundos de máquina. Llamamos `tₘ` al tiempo del equipo:

```text
τ = t/(10 minutos) = tₘ/(2 segundos)
V = 5x

dV/dtₘ = (5u − V)/(2 segundos)
```

A los dos segundos de máquina corresponde un tiempo físico simulado de diez minutos. Con `u = 1`, la tensión ideal será aproximadamente `3,1606 V`. La altura representada será `63,212 cm`. Acelerar la simulación cambia la escala del integrador; no significa que el depósito real se haya llenado más rápido.

La velocidad elegida también tiene límites. Una ejecución demasiado rápida puede exigir más ancho de banda del disponible. Una muy lenta da más tiempo a la fuga y a la deriva para alterar los estados. El escalado busca un intervalo en el que el dispositivo represente bien la evolución completa. [7]

## 11. MONIAC: distinguir cantidades acumuladas y flujos

Bill Phillips y Walter Newlyn construyeron un modelo hidráulico de una economía y lo demostraron en la London School of Economics en noviembre de 1949. El modelo posterior, conocido como Type II, estaba preparado en el otoño de 1950. Sus tuberías y depósitos hacían visibles relaciones que resultaban difíciles de seguir sólo mediante expresiones algebraicas. [5]

El caudal representaba dinero por unidad de tiempo. Un depósito representaba una cantidad acumulada. Válvulas, flotadores y mecanismos de regulación relacionaban esos valores. La máquina permitía explorar respuestas dinámicas al cambiar parámetros y conexiones del modelo económico. [4] [5]

La distinción entre flujo y acumulación evita una confusión frecuente. Un ingreso anual es un flujo; un saldo es una cantidad en un instante. Para pasar de los ingresos y gastos a la evolución del saldo hay que acumular sus diferencias. El depósito realiza físicamente esa acumulación, con la escala y las relaciones elegidas. [5]

El MONIAC también muestra por qué un resultado visible puede ser convincente sin resolver todas las preguntas. La máquina materializa supuestos sobre consumo, ahorro y otros comportamientos. La correspondencia entre agua y dinero no demuestra esos supuestos. Un modelo puede ayudar a estudiar sus consecuencias y, aun así, representar de forma insuficiente una economía concreta. [5] [7]

Bissell documenta su difusión fuera del Reino Unido y menciona al banco central de Guatemala entre los destinos de estas máquinas. Es una conexión con la circulación internacional de herramientas de enseñanza y análisis. Su valor pedagógico incluía seguir varios cambios relacionados y modificar parámetros durante una demostración. [5]

## 12. Un sistema de segundo orden: masa, resorte y amortiguamiento

Un modelo normalizado de movimiento puede describirse mediante posición `q` y velocidad `v`. Tomemos un resorte lineal, amortiguamiento proporcional a la velocidad y una fuerza externa normalizada `f`. Con una escala temporal apropiada, las ecuaciones pueden escribirse así:

```text
dq/dτ = v
dv/dτ = f − 2ζv − q
```

El parámetro `ζ` representa el amortiguamiento normalizado. Una integración de la aceleración produce velocidad. Otra integración de la velocidad produce posición. El sumador que determina la aceleración recibe la fuerza y resta las contribuciones del amortiguamiento y del resorte. Este procedimiento sigue la conversión a integradores que describen los manuales, con notación y desarrollo propios. [6] [10]

Para empezar desde un resorte desplazado y en reposo, se fija `q(0) = 1` y `v(0) = 0`. No basta con inicializar sólo la posición. El otro integrador también debe partir del valor indicado. Si `f = 0`, la aceleración inicial del modelo vale menos uno, cualquiera que sea el amortiguamiento, porque la velocidad inicial es cero.

Sin fuerza externa y con `ζ = 0`, el modelo ideal conserva oscilaciones. Con amortiguamiento positivo pierde energía. Para las variables normalizadas puede definirse `E = (q² + v²)/2`; su derivada es `−2ζv²`. Esta relación ofrece una comprobación independiente: la energía no debe aumentar cuando no entra fuerza y el amortiguamiento es positivo.

En una representación física puede aparecer pérdida adicional o una pequeña ganancia no deseada. Una oscilación que crece lentamente no prueba un fenómeno nuevo del resorte: puede revelar deriva de los coeficientes o un error del montaje. También es posible que la señal alcance el límite del amplificador antes de que termine la ejecución. [6] [7]

## 13. Exactitud, resolución, ruido y deriva

La exactitud describe la cercanía del resultado al valor que se desea conocer. La precisión de la representación depende de aspectos como resolución y estabilidad. Una máquina puede repetir una curva de manera consistente y, aun así, representar mal el sistema por haber usado una ecuación inadecuada. [7]

En una computadora analógica hay varias fuentes de diferencia. Los componentes tienen tolerancias. Los amplificadores pueden añadir una pequeña tensión de desequilibrio. Los capacitores presentan fugas. La temperatura y el envejecimiento cambian características. Las conexiones y la carga de los instrumentos también pueden alterar señales. [6] [7]

La deriva merece atención porque cambia con el tiempo. Una entrada idealmente nula puede producir una salida del integrador que se desplaza despacio. Ese efecto es distinto de una dispersión rápida causada por ruido. Balancear y calibrar ayudan a reducir ciertos errores, pero no sustituyen una estimación de su efecto sobre el problema. [6] [11]

La representación continua tampoco ofrece infinitos dígitos medibles. En la escala del depósito, un error hipotético de `10 mV` equivale a `0,2 cm`. Esa conversión utiliza `0,05 V/cm`. No afirma que una máquina concreta tenga ese error: muestra cómo traducir una incertidumbre eléctrica a las unidades del modelo.

Una lectura digital posterior también tiene límites. Un cuantizador ideal de ocho bits que dividiera un intervalo de diez voltios en doscientos cincuenta y seis niveles tendría un paso de `0,0390625 V`. Con la misma escala, el paso correspondería a `0,78125 cm`. El ruido y la calibración serían factores adicionales. Cambiar la pantalla no recupera información que la cadena de medición no conserva.

El esfuerzo de obtener más precisión tiene consecuencias distintas en ambas tecnologías. Una representación digital puede ampliar su cantidad de bits, con los costes de memoria y operación correspondientes. Una representación analógica más fina exige también controlar mejor el fenómeno físico que codifica cada valor. No basta con imprimir más cifras al lado de un voltímetro. [7]

## 14. Computación híbrida y simulación de vuelo

En una computadora híbrida, una parte analógica y otra digital participan en el cálculo. La primera puede resolver una dinámica mediante integradores. La segunda puede evaluar funciones, gestionar secuencias o registrar resultados. La interfaz traduce representaciones y coordina cuándo se intercambian. [7] [8]

El historiador y participante Gene L. Waltman describe el uso de computadoras analógicas en el Flight Research Center de NASA. Su relato cubre simulaciones desarrolladas entre 1955 y 1975. Incluye cabinas, programadores, técnicos y pilotos, además de los equipos de cálculo. La simulación debía responder a una persona que movía controles durante la ejecución. [8]

En 1964 se añadió una computadora digital al simulador del X-15 de ese centro. El equipo digital SDS 930 pasó a generar funciones no lineales necesarias para una configuración modificada de la aeronave. La dinámica analógica y las funciones digitales se integraron en un sistema común. Waltman atribuye a John Perry un papel de programación en esa transición. [8]

El caso muestra una decisión de reparto de trabajo. Las relaciones difíciles de preparar con generadores analógicos podían expresarse en software. Los integradores disponibles seguían aportando la evolución dinámica. La interfaz y el programa de tiempo real debían mantener la coherencia entre ambas partes. [8]

La conversión introduce problemas propios. Una medición hacia la parte digital requiere muestreo y cuantización. La devolución de una orden al circuito necesita una representación física compatible. El retardo entre observar y actuar puede modificar el comportamiento de un lazo. No basta con que cada mitad dé por separado un resultado correcto. [7] [8]

Waltman documenta también dificultades de puesta a tierra y tendidos de señales, así como defectos de los primeros sistemas de software en tiempo real. Esas tareas formaban parte del simulador. Una fotografía de la cabina no permite conocer por sí sola la fidelidad de todo el sistema. [8]

Estas instalaciones estaban en tierra. Sus fechas y configuraciones no se trasladan a la computadora de a bordo de Apollo o de Soyuz. El cómputo para diseñar, ensayar, entrenar y controlar un vehículo puede estar distribuido entre máquinas distintas. El capítulo espacial del portal profundiza en esa separación.

## 15. Por qué se extendieron las soluciones digitales

Las computadoras digitales fueron asumiendo problemas que antes se resolvían con equipos analógicos. Permitían conservar programas, cambiar modelos mediante instrucciones y combinar cálculo con lógica y manejo de datos. Al aumentar su capacidad, también resultaron más adecuadas para muchas simulaciones que necesitaban precisión, repetibilidad y funciones variadas. [3] [8]

La sustitución no ocurrió en un único año para todas las aplicaciones. Las máquinas de mareas siguieron su propio calendario. Los laboratorios de simulación combinaron equipos durante períodos de transición. El relato de Waltman sitúa después de 1975 otra etapa de simulación enteramente digital en su centro, con solapamiento entre instalaciones. [1] [8]

Una comparación útil necesita incluir la preparación del problema. Una ejecución analógica rápida podía requerir antes cableado, ajuste y comprobación. Un programa digital exigía desarrollo y pruebas, pero facilitaba conservar configuraciones y reutilizar procedimientos. El tiempo de una corrida aislada cuenta sólo una parte del trabajo. [2] [7] [8]

El método numérico también importa. Para el depósito, el método explícito de Euler puede escribirse como `x siguiente = x + Δτ·(1−x)`. Con paso `0,5`, comienza con los valores `0; 0,5; 0,75; 0,875`. La solución ideal en esos tiempos es diferente. Reducir el paso cambia la aproximación y el coste de cálculo.

Un paso excesivo produce otro comportamiento. Con `Δτ = 2`, el mismo procedimiento alterna entre cero y dos desde la condición inicial elegida. Con `Δτ = 3`, las desviaciones crecen. El modelo continuo original se aproxima suavemente a uno. Aquí la inestabilidad procede del procedimiento numérico escogido, no del depósito.

La máquina analógica evita esa discretización temporal particular al implementar la evolución continua, pero conserva sus errores físicos. Una simulación digital puede emplear métodos más apropiados y estimar el error numérico. Compararlas exige especificar la ecuación, el método, la tolerancia y el sistema completo de ejecución. [7]

## 16. Cálculo analógico en memoria y redes neuronales

Las redes neuronales realizan muchas operaciones que combinan multiplicación y suma. Una transformación lineal puede expresarse como `y = W·x`, donde `x` es un vector de entrada y `W` una matriz de pesos. Después pueden aplicarse funciones adicionales. El interés del cálculo en memoria es reducir ciertos movimientos de datos y ejecutar parte de esas combinaciones en el lugar donde están representados los pesos. [12]

En una explicación idealizada de una matriz resistiva, una conductancia `G` representa un coeficiente. Una tensión `V` aplicada a una celda produce una corriente relacionada por `I = G·V`. Las corrientes que llegan a una conexión común se suman. La organización de filas y columnas permite formar sumas de productos mediante el comportamiento eléctrico. [12]

Los pesos con signo requieren una codificación adicional. El chip descrito por Le Gallo y sus colaboradores utiliza pares de conductancias de distintas polaridades en sus celdas. También incluye conversión de las corrientes y procesamiento digital. El cálculo útil no se reduce a conectar resistencias ideales y leer un resultado exacto. [12]

El trabajo publicado en Nature Electronics en agosto de 2023 presentó un chip con sesenta y cuatro núcleos de cálculo analógico en memoria. Empleaba memoria de cambio de fase, conocida como PCM, y una red de comunicación en el chip. Las operaciones digitales completaban funciones necesarias para las tareas de inferencia demostradas. [12]

En PCM, el estado físico del material permite ajustar la conductancia. Representar un peso exige programar y medir ese estado con suficiente control. La variación de dispositivos y los cambios de sus características condicionan la precisión. Los datos extendidos del artículo describen procedimientos de programación y las interfaces de lectura. [12]

Este ejemplo se refiere a inferencia: ejecutar redes con pesos preparados para las tareas del estudio. Entrenar, programar los dispositivos y resolver otras aplicaciones son trabajos distintos. Evaluar una mejora requiere contar la conversión de señales, las comunicaciones y las operaciones que siguen siendo digitales. El propio artículo plantea la integración de esas partes como condición para obtener beneficios en el sistema completo. [12]

El vínculo histórico con el analizador diferencial está en representar operaciones mediante fenómenos físicos. La organización es diferente: un analizador clásico suele configurar una dinámica con integradores, mientras una matriz de cálculo en memoria acelera determinadas operaciones algebraicas. «Analógico» reúne principios de representación; no identifica una arquitectura única. [2] [7] [12]

## 17. Qué conviene preguntar ante una nueva propuesta

Una propuesta de cómputo físico debe explicar qué cantidades codifica y qué operación realiza. También debe indicar el intervalo válido y cómo se prepara la entrada. Un resultado convincente para una ecuación o una red neuronal concreta no describe automáticamente todas las aplicaciones. [7] [12]

La comparación debe usar una tarea y un criterio de calidad equivalentes. Importa saber si la energía citada corresponde sólo al núcleo de cálculo o incluye memoria, conversión y control. También importa qué trabajo previo requiere representar los coeficientes y cuándo hay que repetir su programación. [12]

La precisión necesaria depende de la pregunta. Una exploración cualitativa de oscilaciones y una predicción que exige pequeños márgenes de error tienen requisitos diferentes. Si el modelo o sus datos de entrada son inciertos, mostrar una larga sucesión de decimales no vuelve exacta la conclusión. [7]

Los manuales contemporáneos, como First Steps de THE ANALOG THING, mantienen accesible la programación mediante conexiones y condiciones iniciales. Su utilidad docente consiste en observar la relación entre ecuación, estado y respuesta. Las afirmaciones comerciales sobre ventajas generales deben separarse de los resultados medidos para un dispositivo y una tarea. [10] [12]

## 18. Cronología de mecanismos y usos

| Fecha | Acontecimiento | Contexto y fuente |
| --- | --- | --- |
| 1873 | Se construye la máquina predictora de mareas diseñada por William Thomson. | Suma diez componentes principales y registra una curva de altura. [1] |
| 1876 | William Thomson publica una propuesta de integración mecánica de ecuaciones diferenciales. | Bush identifica este antecedente al explicar la conexión de integradores desarrollados por James Thomson. [2] |
| 1882 | Se completa la máquina predictora de William Ferrel. | Sus escalas indican horas y alturas de pleamar y bajamar. [1] |
| 1910 | Se completa la Tide-Predicting Machine No. 2 estadounidense. | Organizada para treinta y siete componentes y cálculo de alturas y extremos. [1] |
| 1927 | Bush y Hazen publican trabajo sobre solución de ecuaciones mediante integradores. | Forma parte de la secuencia de desarrollo citada por Bush en su artículo posterior. [2] |
| 1931 | Bush publica la descripción del analizador diferencial del MIT. | Integra mecanismos, amplificación de par, interconexiones y procedimientos de preparación. [2] |
| 1941 | Shannon publica un tratamiento teórico de computación analógica. | Antecedente señalado en la retrospectiva académica de Tsividis. [9] |
| 1949 | Phillips y Newlyn demuestran su modelo hidráulico en la LSE. | La demostración de noviembre relaciona flujos y cantidades acumuladas de una economía modelada. [5] |
| 1950 | Está preparada la máquina Type II de Phillips. | Su versión desarrollada amplía la herramienta de enseñanza y experimentación dinámica. [5] |
| 1955 | Comienza la etapa de simuladores analógicos con cabina descrita por Waltman. | Corresponde al centro de investigación de vuelo de NACA que pasó a NASA; no a toda simulación mundial. [8] |
| 1964 | Se incorpora cálculo digital al simulador X-15 del Flight Research Center. | La combinación permite generar funciones no lineales junto al sistema analógico. [8] |
| 1966 | Las predicciones estadounidenses de mareas pasan a computadoras electrónicas. | NOAA describe la transición de mecanismos a programas de predicción. [1] |
| 2003 | Se restaura la máquina Phillips de Cambridge para demostraciones. | Bissell documenta su recuperación y uso pedagógico en el siglo XXI. [5] |
| 2017 | Tsividis plantea complementar el cálculo digital con nuevas realizaciones analógicas. | Texto de divulgación universitaria sobre la continuidad de este campo. [9] |
| 2022 | First Steps documenta programación y observación de THE ANALOG THING. | Manual contemporáneo de conexiones, escalado y modos de operación; no se atribuye aquí una fecha de invención. [10] |
| 2023 | Se publica el chip de sesenta y cuatro núcleos de cálculo analógico en memoria con PCM. | Integra operaciones analógicas, procesamiento digital y comunicación para inferencia neuronal. [12] |

## 19. Glosario de lectura

| Término | Significado en este capítulo |
| --- | --- |
| Analógico | Representación de cantidades mediante magnitudes físicas continuas y relaciones entre ellas. |
| Analizador diferencial | Máquina que configura operaciones, especialmente integración, para resolver ecuaciones diferenciales. |
| Estado | Conjunto de valores que, junto con las entradas, permite determinar la evolución del modelo. |
| Integrador | Operación que acumula una entrada respecto al tiempo o a otra variable independiente. |
| Condición inicial | Valor del estado desde el que comienza una ejecución. |
| Realimentación | Uso de una salida para determinar una entrada del mismo sistema. |
| Coeficiente | Parámetro que pondera una variable dentro de una relación. |
| Escalado de amplitud | Correspondencia elegida entre unidades del problema y magnitudes de la máquina. |
| Escalado temporal | Correspondencia entre el tiempo del fenómeno representado y el de la ejecución. |
| Saturación | Salida del intervalo en que un dispositivo puede representar correctamente la relación deseada. |
| Deriva | Cambio lento de una característica o de una señal que altera la representación. |
| Computación híbrida | Cálculo coordinado que utiliza representaciones y operaciones analógicas y digitales. |
| ADC | Conversión de una magnitud analógica a una representación digital finita. |
| PCM | Memoria de cambio de fase; en el ejemplo moderno permite representar conductancias asociadas a pesos. |

Las definiciones se apoyan en los manuales, el tratamiento de MacLennan y el artículo de cálculo en memoria. [6] [7] [10] [12]

## 20. Actividades sin construir circuitos

**Seguir una realimentación.** En la figura, parte de `x = 0` y `u = 1`. Explica el signo de la diferencia. Repite mentalmente con `x = 0,8` y con `x = 1,2`. Respuesta: la primera situación aumenta el estado; la segunda también, pero más despacio; la tercera lo reduce. La resta orienta la evolución hacia el equilibrio.

**Cambiar la entrada.** Supón `u = 0,5` y conserva `x(0) = 0`. El equilibrio será `x = 0,5`. Con la escala eléctrica del capítulo, corresponde a `2,5 V`. Si se parte de un nivel por encima de ese equilibrio, la derivada inicial será negativa. Comprueba el resultado sin cambiar el significado de las unidades.

**Separar escalas.** En el ejemplo, una constante temporal del depósito equivale a diez minutos físicos y a dos segundos de máquina. ¿Cuánto tiempo físico representan seis segundos de máquina? Respuesta: treinta minutos. La altura ideal en ese punto corresponde a la fila `τ = 3`, no a la fila `τ = 6`.

**Auditar un signo.** Cambia por error `u−x` por `u+x`. Con entrada positiva y estado inicial cero, el crecimiento se refuerza en lugar de frenarse. Explica por qué ajustar sólo la condición inicial no recupera la ecuación original. El error está en la relación dinámica, no en el punto de partida.

**Comparar métodos.** Usa una hoja de cálculo para aplicar Euler con pasos `0,5` y `0,1`. Compara los resultados en tiempos coincidentes con `1−exp(−τ)`. Guarda el paso junto a los valores. La hoja calcula una aproximación digital del modelo; no se convierte en una computadora analógica por dibujar una curva.

**Examinar una afirmación de rendimiento.** Imagina una ficha que dice «mil veces más rápido» sin indicar tarea ni precisión. Anota qué información pedirías: modelo, tamaño, tolerancia, preparación, conversión y sistema comparado. Distingue la velocidad de una operación de la del trabajo completo.

## 21. Lecturas relacionadas

El capítulo de [orígenes de la computación mecánica](../historia/articulos/origenes-computacion-mecanica.html) explica otras maneras de representar números e instrucciones mediante mecanismos. La lectura de [memoria y almacenamiento](../historia/articulos/memoria-almacenamiento-jerarquias.html) profundiza en carga, estados y conservación de datos sin identificar todo almacenamiento con cálculo analógico.

La [historia de la inteligencia artificial](../historia/articulos/historia-inteligencia-artificial.html) sitúa las redes neuronales en su evolución conceptual. El capítulo de [cómputo espacial](../historia/articulos/computacion-espacial-apollo-soyuz.html) distingue computadoras de a bordo, software y laboratorios de simulación. Los accesos a https://lab.computo.org/ y https://lab.computo.org/linux/ conservan sus actividades y tutoriales; este capítulo no altera sus motores.

## Referencias

Las referencias documentan los mecanismos y los episodios históricos próximos a cada cita. Los ejemplos del depósito, las comprobaciones de energía y los valores numéricos son desarrollos originales. El resumen y los datos extendidos accesibles del artículo de Nature Electronics respaldan el caso PCM; no se reutilizan sus figuras ni texto de suscripción. Los metadatos completos se conservan en la bibliografía descargable del artículo y en la sección central del portal.

[1]: https://tidesandcurrents.noaa.gov/predmach.html "NOAA — Tide Predicting Machines"
[2]: https://fab.cba.mit.edu/classes/862.22/notes/computation/Bush-1931.pdf "Vannevar Bush — The Differential Analyzer. A New Machine for Solving Differential Equations"
[3]: https://ethw.org/Differential_Analyzers "Michael R. Williams — Differential Analyzers"
[4]: https://www.engineeringnz.org/programmes/heritage/engineering-heritage-records/new-zealand-innovations/moniac-and-bill-phillips/ "Engineering New Zealand — MONIAC and Bill Phillips"
[5]: https://oro.open.ac.uk/7942/1/04064850.pdf "Chris Bissell — The Moniac: A Hydromechanical Analog Computer of the 1950s"
[6]: https://courses.grainger.illinois.edu/ECE486/sp2025/laboratory/docs/lab1/analog_computer_manual.pdf "Robert Paz — Analog Computing: Programming Principles and Techniques"
[7]: https://web.eecs.utk.edu/~bmaclenn/Classes/494-594-UC/handouts/UC-VCD.pdf "Bruce J. MacLennan — Fundamentals of analog computing"
[8]: https://www.nasa.gov/wp-content/uploads/2023/04/sp-4520.pdf "Gene L. Waltman — Black Magic and Gremlins: Analog Flight Simulations at NASA’s Flight Research Center"
[9]: https://www.ee.columbia.edu/news/not-your-fathers-analog-computer-professor-yannis-tsividis "Yannis Tsividis — Not Your Father’s Analog Computer"
[10]: https://the-analog-thing.org/w/images/4/4b/THAT_First_Steps.pdf "Thomas Fischer y Bernd Ulmann — THE ANALOG THING: First Steps"
[11]: https://www.ccapitalia.net/descarga/docs/1959-ec-1-heathkit.pdf "Heath Company — Educational Electronic Analog Computer Model EC-1"
[12]: https://www.nature.com/articles/s41928-023-01010-1 "Manuel Le Gallo y colaboradores — A 64-core mixed-signal in-memory compute chip based on phase-change memory for deep neural network inference"
