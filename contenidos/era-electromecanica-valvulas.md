# De los relés a las válvulas: la era electromecánica y las primeras computadoras electrónicas

**Capítulo 2 de computo.org**  
**Autor:** Manus AI  
**Fecha:** 11 de diciembre de 2026  
**Estado:** borrador editorial original para revisión; no es una página publicada  
**URL propuesta:** https://computo.org/historia/articulos/era-electromecanica-valvulas

Los engranajes podían calcular, pero automatizar un trabajo completo exigía algo más: representar los datos, decidir qué operación seguía y conservar los resultados. La electricidad permitió separar esas tareas de nuevas maneras. Primero accionó mecanismos y detectó perforaciones. Después, los circuitos electrónicos realizaron operaciones sin mover contactos mecánicos.

El cambio no ocurrió de una vez. Las tarjetas de una oficina censal, los relés de un calculador y las válvulas de una máquina científica respondían a necesidades distintas. Algunas máquinas contaban registros. Otras seguían instrucciones desde una cinta. Otras guardaban esas instrucciones en su propia memoria. Durante años convivieron soluciones que hoy solemos reunir bajo la palabra «computadora».

Para continuar la historia del cálculo mecánico conviene seguir esas diferencias. Veremos qué se construyó, qué trabajo podía hacer y cuánto dependía de las personas que lo preparaban. La pregunta útil no será quién ganó una carrera única, sino qué parte del trabajo logró automatizar cada sistema.

## 1. Cuando una perforación cerraba un circuito

Una rueda dentada transmite movimiento a otra. Un contacto eléctrico permite que una posición física active un circuito situado en otra parte de la máquina. Esa separación abrió una posibilidad práctica: registrar información en un soporte y hacer que una máquina la detectara repetidamente.

El sistema de Herman Hollerith convirtió esa posibilidad en una herramienta para el censo estadounidense de 1890. Cada tarjeta representaba a una persona. La posición de sus perforaciones codificaba respuestas del formulario censal. El conjunto incluía dispositivos para perforar, tabular y clasificar las tarjetas. Era un sistema especializado de procesamiento de datos, no una computadora que ejecutara programas generales. [1] [2]

La tarjeta no contenía una frase que la máquina comprendiera. Un agujero en una posición convenida significaba un atributo determinado. El significado procedía del diseño del formulario y de la correspondencia entre posiciones y respuestas. La máquina detectaba una señal física; las personas habían establecido qué representaba.

El lector tampoco fotografiaba ni examinaba ópticamente el papel. Una persona colocaba la tarjeta entre placas y cerraba una palanca. Las clavijas atravesaban las perforaciones y tocaban mercurio en cavidades inferiores. Así cerraban circuitos que activaban los contadores correspondientes. Una campana indicaba que había terminado el ciclo. [1]

El mecanismo combina lo eléctrico con lo mecánico. La perforación permite el paso de una clavija; el contacto hace circular corriente; el contador registra el caso. Todavía hay desplazamientos, manipulación de papel y lectura humana de resultados. La electricidad enlaza esas acciones, pero no convierte por sí sola el sistema en una computadora electrónica.

## 2. La oficina como problema de cálculo

Antes del recuento había que preparar las tarjetas. Empleados trasladaban las respuestas de los formularios mediante una perforadora y un pantógrafo. Después alimentaban el tabulador, manejaban los resultados y separaban las tarjetas en los cajones indicados por el clasificador. El procesamiento dependía de toda esa cadena de trabajo. [1]

Clasificar era tan importante como sumar. Una colección ordenada por un atributo podía volver a tabularse para obtener otro recuento. El papel perforado conservaba los registros y permitía reagruparlos. Los mismos datos podían participar en preguntas diferentes sin volver a copiar cada respuesta desde el formulario original. [1] [2]

Imaginemos, como ejemplo didáctico, un archivo ficticio de habitantes de varios barrios. Un primer recuento pregunta cuántas tarjetas pertenecen a cada barrio. Otro exige separar antes las tarjetas según una categoría de edad. Son operaciones distintas sobre el mismo conjunto. El ejemplo no reproduce una configuración histórica concreta de Hollerith: muestra por qué contar y clasificar forman parte del procesamiento de datos.

El censo planteaba un problema de volumen y repetición. Tras el de 1880, la Oficina del Censo buscó un método más eficiente. En 1888 comparó sistemas y adjudicó a Hollerith el contrato para tabular el censo de 1890. El uso de ese año fue, por tanto, el resultado de desarrollo y selección previos. [1]

La máquina aceleraba tareas concretas, pero una tasa de lectura de tarjetas no describía todo el servicio. También había que recoger información, perforarla, organizarla y transcribir resultados. Confundir la rapidez del lector con la rapidez de toda la institución deja fuera buena parte del trabajo.

Esta perspectiva seguirá siendo útil cuando aparezcan máquinas electrónicas. Una operación aritmética veloz no resuelve por sí sola la entrada de datos ni la preparación de un problema. Tampoco garantiza que el resultado llegue a quien lo necesita. En el procesamiento administrativo, el archivo y el procedimiento importan tanto como el dispositivo de cálculo.

Versiones modificadas de la tecnología de tabulación continuaron en la Oficina del Censo hasta su sustitución por computadoras durante la década de 1950. La historia de la oficina no terminó cuando apareció una técnica nueva: los soportes existentes condicionaron cómo se adoptó. [1]

## 3. Un relé mueve contactos; una válvula controla electrones

Un **relé electromagnético** es un interruptor accionado mediante electricidad. La corriente que atraviesa una bobina produce un campo magnético. Ese campo atrae una pieza móvil y cambia el estado de los contactos. Al abrirlos o cerrarlos, el relé controla otro circuito.

Podemos usar esos estados para representar información. Un contacto cerrado puede corresponder al valor uno y uno abierto al cero, según la convención del diseño. Varios relés conectados permiten combinar condiciones y organizar operaciones. Pero cada cambio exige una acción mecánica: alguna pieza tiene que desplazarse.

La **válvula de vacío**, también llamada tubo de vacío o válvula termoiónica, funciona de otra manera. Dentro de un recipiente evacuado, un cátodo calentado emite electrones. Un electrodo de control modifica el paso de esa corriente hacia otro electrodo. La señal eléctrica controla el flujo electrónico sin abrir ni cerrar contactos móviles.

En una explicación simplificada, un circuito puede distinguir entre conducción y bloqueo. Esos estados sirven para representar condiciones lógicas. La válvula no necesita golpear una pieza contra otra para cambiar de estado; el cambio depende de las condiciones eléctricas del circuito. Por eso ofrece una vía para conmutar sin esperar el movimiento de un mecanismo.

La válvula no es por naturaleza un cero o un uno. El circuito debe producir estados suficientemente distinguibles y reconocerlos de forma consistente. Tampoco todo circuito de válvulas es una computadora. La forma de conectar sus componentes determina qué señales combina, qué información conserva y qué operaciones ejecuta.

Eliminar contactos móviles del cálculo no elimina las necesidades materiales. Los relés requieren alimentación y sus piezas pueden desgastarse. Las válvulas necesitan energía para su funcionamiento, incluido el calentamiento del cátodo. El calor, las conexiones y el estado de los componentes forman parte del problema de ingeniería.

Una máquina de válvulas exige mantener condiciones adecuadas de operación. Un fallo puede alterar una señal o impedir que una unidad responda. El mantenimiento incluye localizar averías, revisar circuitos y sustituir componentes cuando corresponde. La velocidad de una operación solo resulta útil si la máquina puede completar trabajos correctos.

Estas son explicaciones de funcionamiento, no instrucciones de montaje. Las fuentes de alimentación y los circuitos de estos equipos pueden implicar tensiones peligrosas. Para comprender su papel histórico basta distinguir movimiento de contactos, control electrónico y necesidades de alimentación; no hace falta intervenir en equipos de alta tensión.

También hay que mirar dónde ocurre el cálculo. Una computadora electrónica puede usar lectores mecánicos de tarjetas. El ABC incorporó tambores giratorios y otros mecanismos auxiliares, aunque su lógica aritmética era electrónica. Clasificar una máquina exige distinguir sus circuitos de cálculo de sus dispositivos de transporte o entrada. [9]

## 4. Digital, binario y electrónico son preguntas distintas

**Digital** describe una representación mediante valores discretos. **Binario** indica que se trabaja con dos símbolos o estados básicos. **Electrónico** se refiere al soporte físico de los circuitos. Estas palabras responden a preguntas diferentes y no deben usarse como sinónimos.

Un sistema digital puede representar números decimales. La Harvard Mark I era electromecánica y decimal. ENIAC era electrónica y también decimal. La Z3, en cambio, usaba relés y aritmética binaria. Las combinaciones históricas muestran por qué «digital» no equivale automáticamente a «binario» ni a «electrónico». [3] [5] [13]

En decimal, las posiciones representan potencias de diez. En binario, representan potencias de dos. El número binario `1001` vale nueve en decimal: hay una unidad en la posición que vale ocho y otra en la de las unidades. Los ceros indican que las posiciones intermedias no aportan cantidad.

Un bit es una unidad de información binaria. Su soporte puede ser un contacto, una condición eléctrica o una carga almacenada. El símbolo que escribimos en el papel y el estado físico de la máquina son cosas distintas. El diseño establece cómo corresponde uno con otro.

### Una suma binaria, con el acarreo a la vista

La suma elemental de dos bits se resume así:

| Primer bit | Segundo bit | Bit que se escribe | Acarreo a la siguiente posición | Resultado completo en binario |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 1 | 10 |

La última fila suele causar confusión. Uno más uno sigue siendo dos. En binario, dos se escribe `10`: se deja un cero en la posición actual y se lleva una unidad a la siguiente. El acarreo cambia de posición, no desaparece.

Probemos una suma original para este capítulo: `1101 + 1011`. Los operandos corresponden a trece y once en decimal. Trabajamos desde la derecha y tenemos en cuenta el acarreo que deja cada columna.

| Posición, desde la derecha | Bit de `1101` | Bit de `1011` | Acarreo que llega | Total de la columna, en decimal | Bit escrito | Acarreo que sale |
|---|---|---|---|---|---|---|
| Unidades | 1 | 1 | 0 | 2 | 0 | 1 |
| Segunda | 0 | 1 | 1 | 2 | 0 | 1 |
| Tercera | 1 | 0 | 1 | 2 | 0 | 1 |
| Cuarta | 1 | 1 | 1 | 3 | 1 | 1 |

En la última columna, el total es tres: uno queda en esa posición y otro pasa a la siguiente. Al conservar el acarreo final obtenemos `11000`. La comprobación decimal es `13 + 11 = 24`. Tanto esta suma como las filas elementales se han verificado con Python.

La tabla no describe el circuito exacto de ninguna máquina histórica. Explica la operación que un diseño binario debe realizar. También muestra por qué sumar exige algo más que comparar parejas aisladas: una posición puede depender del acarreo producido por la anterior.

## 5. Datos e instrucciones: el contenido y la tarea

Un dato puede ser una respuesta censal, un coeficiente de una ecuación o una secuencia de caracteres cifrados. Una instrucción indica una acción dentro del procedimiento: sumar, guardar un resultado o continuar con otra operación. Para automatizar un trabajo necesitamos saber tanto con qué información operar como qué hacer con ella.

El soporte no decide por sí solo esa diferencia. Una tarjeta perforada puede transportar datos. Una cinta perforada puede transportar instrucciones o datos, según el sistema. Ver papel con agujeros no basta para afirmar que estamos ante un programa.

En Hollerith, las tarjetas censales representaban registros de personas. En la Z3, la cinta externa proporcionaba el programa. En la Harvard Mark I, una cinta establecía la secuencia de control, mientras los números podían entrar por varios medios. Cada soporte desempeñaba una función dentro de una organización concreta. [1] [3] [5]

La memoria de datos tampoco implica memoria de instrucciones. Un contador que retiene un resultado intermedio conserva información útil, pero no tiene por qué indicar la próxima operación. El ABC almacenaba datos de trabajo sin guardar un programa. ENIAC original retenía números en acumuladores, aunque su procedimiento se preparaba mediante conexiones y conmutadores. [9] [13]

Podemos distinguir tres formas de organizar el control. En la **configuración cableada**, conexiones y ajustes físicos establecen relaciones entre operaciones. Con **programa externo**, la máquina lee órdenes desde un soporte como una cinta. Con **programa almacenado**, las instrucciones están codificadas en una memoria interna desde la cual se recuperan para ejecutarlas.

Estas formas no se corresponden con tres generaciones limpias. Una máquina puede combinar ajustes manuales con una secuencia externa. Otra puede cargar desde cinta un programa que luego ejecuta desde memoria. El control, la entrada y el almacenamiento deben describirse por separado.

## 6. La Z3: secuencias de cálculo mediante relés

La Z3 de Konrad Zuse fue presentada en Berlín el 12 de mayo de 1941. Era una computadora electromecánica binaria que utilizaba miles de relés. Su objetivo práctico era automatizar cálculos técnicos; está documentada su aplicación a cálculos aerodinámicos. [3] [4]

El problema al que respondía era distinto del censo. Aquí interesaba encadenar operaciones numéricas para resolver trabajos técnicos. Una persona podía introducir los datos mediante teclado y preparar un programa en cinta perforada. La máquina seguía esa secuencia externa, en lugar de requerir que alguien ordenara manualmente cada operación. [3]

La Z3 utilizaba aritmética de punto flotante. En términos generales, esa representación separa una parte significativa del número y una escala. Para el lector principiante importa distinguirla del simple recuento de tarjetas: la máquina estaba organizada para manipular cantidades durante un cálculo técnico. El Computer History Museum documenta palabras de veintidós bits. [4]

Su condición binaria no la hacía electrónica. Los relés seguían conmutando mediante movimiento físico. Su condición programable tampoco la convertía en una máquina de programa almacenado: las órdenes procedían de la cinta, que era un soporte externo. [3]

El avance que nos interesa es la separación entre problema y secuencia automática. Una vez preparado el procedimiento en el formato que aceptaba la máquina, el cálculo no consistía en pedir a una persona cada paso aritmético. Preparar correctamente esa secuencia seguía siendo trabajo humano.

El original fue destruido durante un bombardeo de Berlín a fines de 1943. La máquina que aparece en la historia museística posterior es una reconstrucción, no el aparato intacto de 1941. Esta diferencia importa cuando una fotografía de exposición parece ofrecer una presencia directa del pasado. [4]

## 7. Harvard Mark I: automatizar un trabajo largo

La Harvard Mark I, construida por IBM como *Automatic Sequence Controlled Calculator* o ASCC, siguió otra línea electromecánica. Howard Aiken dirigió el proyecto en colaboración con ingenieros de IBM. Harvard identifica entre sus responsables de diseño y construcción a Clair Lake, Benjamin Durfee y Frank Hamilton. [5]

El proyecto recibió aprobación formal en 1939. La máquina llegó a Harvard a comienzos de febrero de 1944 y quedó operativa el 15 de marzo. Su presentación oficial se celebró el 7 de agosto. La ceremonia y el comienzo de funcionamiento son hitos diferentes. [5]

La Mark I trabajaba con números decimales. Realizaba operaciones aritméticas, utilizaba tablas y podía encadenar cálculos de funciones. La secuencia se especificaba mediante cinta perforada. Contadores de almacenamiento retenían resultados intermedios y otros dispositivos permitían fijar constantes. [5]

Pensemos en el trabajo que había alrededor. Había que transformar un problema matemático en una secuencia, preparar la cinta e introducir los valores necesarios. Después se alimentaban lectores y se recogían impresiones o tarjetas de salida. El automatismo de las operaciones no sustituía la preparación ni la interpretación. [5] [6]

La Marina utilizó la máquina para cálculos de guerra, incluidos problemas de radar y óptica. Los operadores trabajaban en turnos continuos y realizaban las tareas físicas de preparación y recuperación de resultados. La computación era una actividad organizada, con responsabilidades distintas, no una conversación directa entre una persona y una pantalla. [6]

Grace Murray Hopper se incorporó al equipo en 1944 como una de sus primeras cuatro personas dedicadas a la codificación. Su trabajo incluyó programar y formar a otras personas. También reunió conocimiento operativo en el manual publicado en 1946. La programación requería comprender la máquina lo suficiente para convertir un procedimiento matemático en acciones ejecutables. [6] [7]

Atribuir todo el sistema a Aiken dejaría fuera la ingeniería de IBM. Atribuir toda su programación a Hopper borraría al resto del equipo. La máquina funcionaba mediante una colaboración que reunía diseño, matemáticas y operación cotidiana. [5] [6]

El nombre merece atención: **Harvard Mark I** no es **Manchester Mark 1**. La primera es la máquina electromecánica decimal que acabamos de describir. La segunda aparecerá en la evolución del prototipo electrónico de Manchester. Compartir una expresión tan general como «Mark» no implica compartir diseño ni institución. [5] [17]

## 8. El ABC: electrónica para un problema específico

El Atanasoff–Berry Computer, o ABC, nació del trabajo de John Vincent Atanasoff y Clifford Berry en Iowa State College. Atanasoff buscaba aliviar el cálculo repetitivo necesario para resolver sistemas de ecuaciones lineales. Berry colaboró en el diseño y la construcción del equipo. [8] [9]

El proyecto reunió conceptos desarrollados desde 1937 y trabajo de construcción durante los años siguientes. Su lógica binaria funcionaba en el verano de 1940. La integración del prototipo y de su almacenamiento avanzó gradualmente, hasta alrededor de 1942, mientras la guerra interrumpía el proyecto. No hay una sola fecha que describa todas esas etapas. [8] [9]

Una ecuación lineal relaciona cantidades sin elevar las incógnitas a potencias superiores. Resolver varias a la vez puede exigir muchas operaciones repetidas sobre sus coeficientes. El ABC se diseñó para ayudar en ese procedimiento, no para recibir cualquier clase de programa. [9]

La lógica de cálculo utilizaba válvulas y representación binaria. Su memoria de trabajo guardaba cargas en condensadores dispuestos sobre tambores giratorios. Esas cargas tenían que regenerarse para conservar la información. Los mecanismos hacían girar y sincronizaban el soporte; la lógica aritmética era electrónica. [9]

Esta combinación resulta útil para abandonar una imagen demasiado simple de la evolución. Lo electrónico no sustituyó todos los elementos mecánicos del aparato. Sustituyó el modo de realizar determinadas operaciones lógicas y aritméticas.

El almacenamiento era de datos, principalmente coeficientes y resultados intermedios. El operador introducía información, seleccionaba coeficientes y accionaba controles. La secuencia completa del procedimiento no avanzaba como un programa automático almacenado. [9]

El equipo también recurría a tarjetas para conservar y recuperar resultados intermedios. Ese mecanismo presentó problemas de fiabilidad. Por ello, su contribución debe describirse mediante lo que demostró en cálculo electrónico y memoria, sin convertir su capacidad prevista en una garantía de resolución fiable de cualquier sistema dentro de ella. [9]

El ABC permite separar dos logros que suelen confundirse: realizar operaciones por medios electrónicos y automatizar un procedimiento completo. Se puede avanzar mucho en el primero mientras varias decisiones del segundo siguen en manos de una persona.

## 9. Colossus: contar condiciones en mensajes cifrados

Colossus fue una familia de máquinas electrónicas construidas para un trabajo de criptoanálisis durante la Segunda Guerra Mundial. Procesaba información relacionada con Lorenz, el sistema de cifrado de comunicaciones de teleimpresora que los británicos conocían como Tunny. Su tarea consistía en acelerar análisis estadísticos útiles para encontrar ajustes de sus ruedas. [10] [11]

Aquí hay una distinción que conviene fijar desde el principio. **Colossus se relaciona con Lorenz/Tunny. La Bombe se relaciona con Enigma.** Eran problemas y máquinas diferentes. Usar los nombres como equivalentes mezcla dos líneas de trabajo. [11]

El texto cifrado entraba mediante cinta de papel. Los caracteres se representaban mediante cinco canales, que proporcionaban flujos de señales binarias. Colossus combinaba condiciones lógicas y acumulaba conteos. Esos resultados orientaban el análisis posterior; no entregaba automáticamente la lectura completa de cualquier mensaje. [10] [12]

Podemos imaginar, sin reproducir una prueba criptográfica histórica, una máquina que cuente cuántas veces se cumple cierta relación entre dos flujos. Cambiar la relación examinada produce otro conteo. El interés está en reconocer patrones estadísticos, no en sumar cantidades comerciales ni calcular trayectorias.

Tommy Flowers y su equipo del General Post Office diseñaron y construyeron la máquina. Una de sus soluciones fue simular electrónicamente las ruedas que antes exigían sincronizar dos cintas físicas. Eliminar esa dependencia resolvía un problema concreto de funcionamiento. [10] [21]

La primera Colossus se construía y probaba en diciembre de 1943. Llegó a Bletchley Park el 18 de enero de 1944 y estaba operativa a comienzos de febrero. Construcción, traslado y servicio describen momentos distintos de su incorporación al trabajo. [10] [11]

Su configuración permitía elegir condiciones lógicas y parámetros mediante conexiones, interruptores y selectores. Sin embargo, la secuencia básica estaba fijada en el diseño. Por eso se habla de programabilidad limitada; el término no describe lo mismo que cargar una secuencia arbitraria de instrucciones en memoria. [12]

Las Wrens, integrantes del servicio naval femenino británico, operaban las máquinas. Bletchley Park documenta su funcionamiento continuo y la participación de unas doscientas cincuenta mujeres en las diez Colossus. Preparar cintas y ejecutar corridas formaba parte del trabajo de inteligencia, junto con el análisis matemático y la ingeniería. [11]

La guerra concentró recursos en tareas urgentes, pero no convirtió esos proyectos en esfuerzos idénticos. El cifrado, la balística y el cálculo técnico exigían tratamientos distintos. El propósito ayuda a entender por qué algunas máquinas eran especializadas y otras admitían una variedad mayor de problemas.

## 10. ENIAC: electrónica decimal y programación física

ENIAC se desarrolló en la Universidad de Pensilvania bajo contrato del Ejército estadounidense. El proyecto comenzó en 1943 para reducir el trabajo de cálculo de tablas balísticas. Esas tablas exigían resolver trayectorias bajo distintas condiciones de armas, proyectiles y entorno. [14]

La construcción comenzó en junio de 1944 y el ensamblaje final se completó en el otoño de 1945. En diciembre realizó un problema de prueba para el proyecto de la bomba de hidrógeno. La presentación pública y dedicación formal se celebraron el 15 de febrero de 1946. [14] [16]

La máquina estaba concebida para problemas científicos y de ingeniería variados, aunque su encargo inicial fuera balístico. Esa capacidad de reconfiguración permite describirla como de propósito general. No significa que cambiar de problema fuera tan sencillo como abrir un archivo en una computadora actual. [13] [14]

Su aritmética era decimal. Los acumuladores sumaban o restaban y conservaban resultados; otras unidades realizaban operaciones como multiplicación o división. La presencia de válvulas no imponía una representación binaria. ENIAC es un ejemplo especialmente claro de electrónica digital decimal. [13]

En su configuración original, el programa se preparaba mediante cables y conmutadores. Las señales de control activaban unidades según la organización establecida. Había que planificar cómo pasarían los números y qué operaciones se ejecutarían. Los acumuladores guardaban datos, pero no una secuencia general de instrucciones como la que encontraremos en una memoria de programa almacenado. [13]

Programar así exigía entender tanto el problema como los recursos de la máquina. Una ecuación no indicaba directamente qué cable conectar. Había que descomponer el cálculo, asignar tareas a las unidades y comprobar que las señales produjeran la secuencia deseada. [13] [15]

J. Presper Eckert y John Mauchly fueron sus diseñadores principales, dentro de un equipo técnico más amplio. El grupo inicial de programadoras estuvo formado por Kathleen McNulty, Jean Jennings Bartik, Betty Snyder Holberton, Marlyn Wescoff Meltzer, Frances Bilas Spence y Ruth Lichterman Teitelbaum. Habían trabajado realizando cálculos balísticos como «computadoras» humanas. [14] [15]

Su labor incluía traducir procedimientos, configurar conexiones e interruptores, hacer pruebas y operar el equipo. Bartik y Holberton prepararon el cálculo de trayectoria utilizado en la demostración de prensa de 1946. Esa programación era una parte intelectual del proyecto, además de un trabajo material. [15]

### La ENIAC original y su modo posterior

ENIAC cambió durante su vida operativa. En 1948 se adaptó para ejecutar un modo de programa fijo almacenado internamente mediante un código de conversión. Esa modificación fue posterior a la máquina presentada en 1946. [14]

Conviene conservar las dos descripciones. La original dependía de conexiones y ajustes físicos para organizar la ejecución. La modificación permitió otra forma de secuenciación interna, pero no debe equipararse automáticamente con una memoria general y flexible de instrucciones. El nombre de una máquina puede abarcar configuraciones históricas diferentes. [14]

Si una tabla solo dice «ENIAC: programa almacenado», oculta el funcionamiento original. Si solo dice «ENIAC: cableado», omite una transformación posterior. Para comparar equipos necesitamos indicar qué versión o momento estamos describiendo.

## 11. Guardar el procedimiento dentro de la máquina

Una secuencia de instrucciones también puede codificarse como información. Si una memoria conserva esa codificación, la unidad de control puede recuperar una instrucción, interpretarla y ejecutar la acción correspondiente. Después recupera la siguiente. Esa es la idea básica de programa almacenado.

El cambio afecta al trabajo de preparación. La secuencia deja de depender exclusivamente de tender conexiones o de leer cada orden directamente desde un soporte externo. El programa puede cargarse en memoria y ejecutarse desde allí. Una cinta todavía puede servir para introducirlo, como ocurrió en EDSAC. [20] [23]

Compartir memoria no vuelve idénticos los datos y las instrucciones en su función. Un patrón puede representar una cantidad o una orden, según cómo se utilice. La máquina necesita reglas para interpretar las instrucciones y localizar los datos con los que operarán.

No hace falta atribuir toda esta transformación a una sola persona para comprenderla. Hacerla funcionar exigió resolver almacenamiento, control y carga de información. Las pruebas de Manchester y el servicio de Cambridge permiten observar dos usos diferentes de esas soluciones. [17] [19]

### Un programa ficticio, sin máquina histórica detrás

Imaginemos una computadora didáctica inventada para este capítulo. Tiene una memoria que conserva órdenes y datos, además de un registro temporal llamado acumulador. Sus instrucciones son palabras en español para facilitar la lectura. No corresponden al repertorio de ninguna máquina histórica.

| Lugar de memoria | Contenido ficticio | Cómo se interpreta en este ejemplo |
|---|---|---|
| Inicio | CARGA A | Copiar el valor de A al acumulador |
| Siguiente | SUMA B | Añadir el valor de B al acumulador |
| Después | GUARDA R | Copiar el acumulador a R |
| Final | DETENTE | Terminar la ejecución |
| A | 6 | Dato de entrada |
| B | 9 | Dato de entrada |
| R | 0 | Lugar reservado para el resultado |

La unidad de control comienza en «Inicio». Tras la primera orden, el acumulador contiene seis. Después de la suma contiene quince. La tercera orden deja quince en R y la última detiene la ejecución. La operación `6 + 9 = 15` se ha comprobado con Python.

Los nombres de los lugares son etiquetas explicativas. La tabla no presupone una codificación concreta ni reproduce direcciones de una computadora del periodo. Su finalidad es mostrar que el procedimiento y sus operandos pueden conservarse como contenidos diferenciados de una memoria.

Podríamos cambiar los datos sin cambiar las órdenes. También podríamos cargar otro procedimiento en los lugares que contienen instrucciones. Esta separación ayuda a entender por qué disponer de memoria de trabajo para números no era todavía lo mismo que disponer de programa almacenado.

## 12. Manchester Baby: probar que la memoria podía hacerlo

El Small-Scale Experimental Machine de la Universidad de Manchester recibió el apodo de Baby. Frederic Williams, Tom Kilburn y Geoff Tootill lo construyeron para probar una memoria electrónica basada en un tubo de rayos catódicos. Los tres tenían experiencia previa en diseño de radar. [17] [18]

Su objetivo inmediato era experimental. Había que demostrar que la memoria podía retener información y permitir la ejecución de instrucciones almacenadas. No era todavía un servicio de cálculo universitario organizado para atender una cola de usuarios. [18]

La memoria representaba bits mediante patrones de cargas y puntos asociados al tubo de rayos catódicos. Guardaba datos e instrucciones. Las válvulas realizaban la lógica de la máquina, mientras el dispositivo de almacenamiento conservaba los patrones necesarios para trabajar. [18]

El 21 de junio de 1948, Baby ejecutó su primer programa, escrito por Kilburn. Fue una demostración exitosa de computación electrónica con programa guardado en memoria. El problema matemático servía para comprobar el funcionamiento del conjunto; el interés estaba en validar la máquina y su almacenamiento. [17] [18]

El tamaño experimental de la tarea no disminuye la dificultad de lo demostrado. Conservar bits útiles exige más que producir una señal momentánea. La máquina debe recuperar la información correcta cuando la necesita y mantenerla disponible mientras sigue ejecutando el procedimiento.

Baby fue mejorado hacia el **Manchester Mark 1**. Después, Ferranti adoptó ese desarrollo para su **Ferranti Mark 1**, comercializado desde 1951. Son nombres de etapas y equipos relacionados, no tres maneras intercambiables de nombrar al mismo prototipo. [17] [18]

Tampoco debe mezclarse esta línea con la Harvard Mark I. En Harvard vimos control desde cinta y cálculo electromecánico decimal. En Manchester estamos ante una máquina electrónica binaria de experimentación con programa almacenado. La semejanza entre los nombres desaparece cuando describimos soporte, representación y control.

## 13. EDSAC: de la prueba al servicio científico

EDSAC se desarrolló en el Mathematical Laboratory de Cambridge bajo la dirección de Maurice Wilkes. Bill Renwick dirigió su construcción y David Wheeler contribuyó a características que facilitaron su uso. La meta era ofrecer cálculo general a investigadores, no limitarse a demostrar un componente de memoria. [19] [20]

Su primer programa exitoso se ejecutó el 6 de mayo de 1949. La comunidad universitaria empezó a utilizarla para investigación después de ese comienzo. El Museo Nacional de Computación distingue ese hito de la entrada en servicio cotidiano que fecha en 1951. [19] [20]

La máquina utilizaba válvulas y representación binaria. Su memoria principal empleaba líneas de retardo acústicas: pulsos ultrasónicos recorrían tubos con mercurio y se recirculaban para conservar la información. Datos e instrucciones ocupaban ese almacenamiento. [22] [23]

El nombre «memoria» puede hacernos pensar en una caja donde cada dato permanece quieto. Aquí la información se conservaba mediante señales que circulaban. Para disponer de un contenido había que recuperarlo en el momento adecuado de ese recorrido. Era otra solución física al problema de retener bits utilizables. [22] [23]

Los programas llegaban en cinta perforada. Un sistema de órdenes iniciales cargaba y traducía las instrucciones para dejarlas en memoria. La cinta era el medio de entrada del programa; la ejecución utilizaba después el contenido almacenado. La salida se imprimía por teleimpresor. [20] [23]

Esta diferencia merece una pausa. En la Z3 la cinta era el soporte externo del programa que dirigía el cálculo. En EDSAC, una cinta podía traer instrucciones destinadas a la memoria. Dos máquinas con lector de papel pueden tener organizaciones de control muy distintas. [3] [23]

El servicio requería operadores que recibieran cintas y organizaran trabajos. Los ingenieros mantenían el equipo y atendían problemas durante el día. También había rutinas de biblioteca que podían incorporarse a los programas. La utilidad práctica dependía de ese conocimiento compartido y de los procedimientos de uso. [20] [23]

Cambridge documenta aplicaciones de investigación, entre ellas cálculos para un artículo de genética de R. A. Fisher. La computadora empezaba a funcionar como un recurso para preguntas científicas formuladas fuera del equipo que la había construido. [19]

## 14. UNIVAC I: volver al censo con electrónica

La ruta llega de nuevo a la administración con UNIVAC I. Eckert y Mauchly impulsaron un proyecto civil que interesó a la Oficina del Censo. En 1946 recibieron un contrato de estudio para especificar una computadora destinada a esa institución. La construcción comenzó en 1948. [24]

La primera máquina fue entregada en 1951 y se dedicó en una ceremonia el 14 de junio. El contrato de estudio, el comienzo de construcción y la dedicación no son distintas fechas de un mismo acto: describen cómo el proyecto pasó de propuesta a equipo disponible. [24] [25]

UNIVAC I procesó parte de los datos del censo de población de 1950. Más adelante tabuló la totalidad del censo económico de 1954 y participó en encuestas económicas mensuales. Su trabajo combinaba tratamiento de registros, tabulación y procedimientos estadísticos. [24]

El equipo empleaba válvulas y otros circuitos electrónicos. Tenía memoria central de líneas de retardo acústicas y utilizaba cinta magnética para almacenamiento externo y entrada o salida. La salida también podía imprimirse. La memoria central y el archivo en cinta cumplían funciones distintas. [25]

El Smithsonian la caracteriza como la primera computadora estadounidense diseñada desde el comienzo para uso comercial y administrativo. Esa formulación sitúa un propósito y un ámbito nacional; no necesita convertirse en una prioridad mundial para explicar su papel. [26]

La adopción encontró un problema muy concreto: las organizaciones tenían archivos en tarjetas perforadas. UNIVAC inicialmente no podía leerlas ni perforarlas directamente. Hicieron falta convertidores entre tarjetas y cinta para integrar esa información en el nuevo sistema. [26]

Un archivo heredado no cambia de soporte solo porque haya llegado una máquina más rápida. Hay que convertir registros, organizar movimientos y comprobar resultados. El problema recuerda al trabajo de Hollerith, aunque el circuito de cálculo y el soporte externo sean diferentes.

El Smithsonian también destaca la contribución de las personas usuarias al desarrollo de lenguajes de programación. La historia administrativa incluye equipos técnicos, operadores y usuarios que adaptaron procedimientos. La computadora se incorporaba a una organización con obligaciones y registros previos. [25]

La continuidad con el censo de 1890 está en la necesidad de transformar muchos registros en resultados útiles. La diferencia no se reduce a sustituir un contador por una válvula. Cambiaron las posibilidades de cálculo, los medios de almacenamiento y la preparación del trabajo, mientras seguía siendo necesario gestionar toda la cadena de información.

## 15. Cronología: qué ocurrió en cada fecha

Una fecha aislada puede designar una idea, una prueba, una entrega o una presentación. Esta cronología mantiene la naturaleza del hito para evitar que «construida», «operativa» y «anunciada» parezcan equivalentes.

| Fecha | Máquina o proyecto | Naturaleza del hito |
|---|---|---|
| 1888 | Sistema Hollerith | Concurso y adjudicación del trabajo de tabulación del censo. [1] |
| 1890 | Sistema Hollerith | Uso para tabular datos censales. [1] [2] |
| 1937 | ABC | Desarrollo de conceptos básicos por Atanasoff. [8] |
| Marzo de 1939 | ABC | Financiación institucional e incorporación de Berry. [8] |
| 1939 | Harvard Mark I | Aprobación formal del proyecto por IBM. [5] |
| Verano de 1940 | ABC | Funcionamiento de la lógica binaria; integración aún en desarrollo. [9] |
| 12 de mayo de 1941 | Z3 | Presentación en Berlín. [3] |
| Hacia 1942 | ABC | Culminación gradual del prototipo, con interrupciones del proyecto durante la guerra. [8] [9] |
| 1943 | ENIAC | Comienzo del proyecto contratado por el Ejército. [14] |
| Diciembre de 1943 | Colossus | Construcción y pruebas del primer equipo. [10] |
| 18 de enero de 1944 | Colossus | Llegada a Bletchley Park. [11] |
| Comienzos de febrero de 1944 | Colossus | Funcionamiento operativo. [10] |
| 15 de marzo de 1944 | Harvard Mark I | Máquina en condición operativa. [5] |
| Junio de 1944 | ENIAC | Comienzo de la construcción. [14] |
| 7 de agosto de 1944 | Harvard Mark I | Presentación oficial y entrega de IBM a Harvard. [5] |
| Otoño de 1945 | ENIAC | Ensamblaje final. [14] |
| Diciembre de 1945 | ENIAC | Resolución de un problema de prueba. [16] |
| 15 de febrero de 1946 | ENIAC | Presentación pública y dedicación. [14] |
| 1946 | UNIVAC | Contrato de estudio para especificar una computadora civil. [24] |
| 1947 | EDSAC | Diseño del equipo según TNMOC. [20] |
| 1948 | ENIAC | Adaptación al modo de programa fijo almacenado internamente. [14] |
| 21 de junio de 1948 | Manchester Baby | Primera ejecución exitosa de su programa almacenado. [17] |
| 1948 | UNIVAC I | Comienzo de construcción. [24] |
| 6 de mayo de 1949 | EDSAC | Primer programa exitoso. [19] [20] |
| Comienzos de 1951 | UNIVAC I | Entrega al Census Bureau según el Smithsonian. [25] |
| 14 de junio de 1951 | UNIVAC I | Ceremonia de dedicación. [24] |
| 1951 | EDSAC | Servicio cotidiano según TNMOC. [20] |

## 16. Comparar máquinas sin borrar sus diferencias

La tabla separa el soporte que realiza el cálculo, la representación y el modo de control. «Memoria» tampoco significa lo mismo en todas las filas: puede conservar datos de trabajo, instrucciones o ambos. Para UNIVAC I se mantiene sin detallar la codificación y el control que las fuentes citadas no describen.

| Máquina | Soporte de cálculo | Representación | Control y memoria | Propósito |
|---|---|---|---|---|
| Hollerith, 1890 | Electromecánico; contactos y contadores | Atributos codificados por posiciones perforadas | Configuración del sistema y acciones humanas; registros en tarjetas | Tabulación y clasificación censal. [1] [2] |
| Z3 | Relés electromecánicos | Binaria, punto flotante | Programa externo en cinta; datos por teclado | Cálculo técnico, con aplicación aerodinámica. [3] [4] |
| Harvard Mark I | Electromecánico | Decimal | Secuencia en cinta; contadores para resultados y registros de constantes | Cálculos científicos y militares repetitivos. [5] |
| ABC | Lógica electrónica de válvulas; mecanismos auxiliares | Binaria | Operador ordena pasos; memoria de datos en condensadores, sin programa almacenado | Sistemas de ecuaciones lineales. [9] |
| Colossus | Electrónica de válvulas | Flujos binarios de caracteres y conteos | Secuencia básica fija; parámetros configurables; cinta de datos | Análisis estadístico de Lorenz/Tunny. [10] [12] |
| ENIAC original | Electrónica de válvulas | Decimal | Conexiones y conmutadores; acumuladores para datos | Balística y otros cálculos científicos generales. [13] [14] |
| Manchester Baby | Electrónica de válvulas | Binaria | Datos e instrucciones en memoria CRT | Prueba de memoria y programa almacenado. [18] |
| EDSAC | Electrónica de válvulas | Binaria; enteros y punto fijo | Programa almacenado en líneas de retardo; carga desde cinta | Servicio de cálculo científico general. [20] [23] |
| UNIVAC I | Válvulas y otros circuitos electrónicos | Codificación no detallada en las fuentes citadas | Memoria central acústica y cinta externa; control no detallado aquí | Datos censales, económicos y administrativos. [24] [25] |

Dos filas pueden compartir válvulas y diferir en casi todo lo demás. Colossus y EDSAC no hacían el mismo trabajo ni aceptaban los procedimientos del mismo modo. Z3 y ENIAC podían automatizar cálculos, pero una era electromecánica binaria y la otra electrónica decimal.

Por eso la pregunta «¿cuál fue la primera computadora?» necesita un criterio. Podemos preguntar por cálculo electrónico, secuencia automática o programa almacenado. También por un prototipo experimental, un servicio práctico o un producto comercial. Cada pregunta selecciona una propiedad distinta; un único nombre no responde bien a todas.

## Glosario

**Acumulador.** Registro o unidad que retiene un resultado de trabajo y puede intervenir en operaciones aritméticas. En ENIAC, los acumuladores también efectuaban sumas y restas. [13]

**Acarreo.** Valor que pasa a una posición superior cuando el resultado de una columna supera lo que esa posición puede representar con un solo dígito.

**Binario.** Sistema de representación con dos símbolos básicos. Para escribir números se emplean habitualmente cero y uno.

**Bit.** Unidad de información binaria. El estado físico que lo representa depende del dispositivo.

**Cinta perforada.** Soporte de papel con perforaciones codificadas. Puede transportar datos o instrucciones según el sistema.

**Condensador.** Componente capaz de conservar carga eléctrica. El ABC utilizaba condensadores para almacenar bits y regeneraba esas cargas durante el funcionamiento. [9]

**Decimal.** Sistema de representación numérica en base diez. Una máquina decimal puede ser mecánica, electromecánica o electrónica.

**Digital.** Que representa información mediante valores discretos. No implica por sí solo una base numérica ni un soporte físico específico.

**Electromecánico.** Que combina fenómenos eléctricos con acciones mecánicas. En un relé, un electroimán mueve contactos.

**Línea de retardo.** Dispositivo que conserva información mediante señales que recorren un medio y se recirculan. EDSAC utilizaba líneas acústicas con mercurio. [22]

**Memoria de datos.** Almacenamiento de cantidades o información sobre las que trabaja un procedimiento. Tenerla no implica conservar instrucciones ejecutables.

**Programa almacenado.** Procedimiento cuyas instrucciones codificadas se conservan en memoria interna y se recuperan para ejecutarse.

**Programa externo.** Secuencia de instrucciones conservada fuera de la memoria interna de trabajo, como la cinta que dirigía la Z3. [3]

**Propósito general.** Capacidad de realizar clases diversas de problemas mediante procedimientos diferentes, dentro de los recursos y posibilidades de la máquina.

**Relé.** Interruptor cuyos contactos se accionan mediante un electroimán. Su conmutación incluye movimiento mecánico.

**Válvula de vacío.** Dispositivo que permite controlar un flujo de electrones en un recipiente evacuado. En los circuitos aquí tratados realiza funciones electrónicas sin conmutar contactos móviles.

## Ejercicios

### 1. Sumar con acarreo

Suma `101 + 11` en binario. Alinea los números por la derecha y escribe los acarreos. Comprueba el resultado en decimal.

### 2. Clasificar sin usar sinónimos

Una máquina trabaja con números decimales y realiza las operaciones mediante válvulas. ¿Puede ser digital? ¿Tiene que ser binaria? Indica un caso del capítulo que corresponda a esa combinación.

### 3. Seguir el recorrido de un programa

Una cinta introduce instrucciones en la memoria y después la máquina las ejecuta desde esa memoria. ¿Es el mismo caso que leer una secuencia directamente de una cinta externa? Explica qué función cumple el papel en cada situación.

### 4. Reconocer el trabajo humano

Una descripción afirma: «Las primeras computadoras eliminaron la necesidad de preparar los cálculos». Refútala con dos tareas documentadas. Utiliza máquinas diferentes y distingue preparación intelectual de manejo físico del equipo.

### 5. Corregir nombres y sistemas

Corrige estas frases: «Colossus descifraba Enigma como la Bombe» y «Manchester Baby era otro nombre de la Harvard Mark I». Explica la diferencia de propósito o diseño en cada caso.

### 6. Distinguir un hito de otro

Una ficha fecha ENIAC en 1946 y otra menciona su adaptación de 1948. ¿Se contradicen necesariamente? Identifica qué ocurrió en cada fecha y describe el control original sin atribuirle la modificación posterior.

## Respuestas

**1.** Al alinear los operandos tenemos `101 + 011`. En unidades, uno más uno deja cero y acarreo. En la posición siguiente, el uno del segundo operando y ese acarreo vuelven a producir cero y acarreo. En la última, uno más el acarreo deja cero y un acarreo final. El resultado es `1000`. En decimal, `5 + 3 = 8`. La suma está verificada con Python.

**2.** Sí, puede ser digital porque opera con valores discretos. No tiene que ser binaria: decimal indica una base diferente. ENIAC corresponde a esa combinación de electrónica y representación decimal. [13]

**3.** Son organizaciones distintas. En la primera, la cinta transporta un programa que se carga en memoria, como en EDSAC. En la segunda, la cinta sigue siendo el soporte externo desde el que llegan las instrucciones, como en la Z3. La presencia del lector no determina dónde reside el programa durante el cálculo. [3] [23]

**4.** En ENIAC, las programadoras traducían problemas a operaciones y preparaban la secuencia: era trabajo intelectual de programación. En la Harvard Mark I, los operadores perforaban y alimentaban cintas, ajustaban dispositivos y recogían resultados: era manejo material necesario para el servicio. Ambas clases de tarea podían requerir conocimiento de la máquina. [6] [15]

**5.** Colossus contribuía al análisis de Lorenz/Tunny; la Bombe ayudaba a atacar Enigma. Baby era un prototipo electrónico binario de Manchester para probar memoria y programa almacenado. Harvard Mark I era un calculador electromecánico decimal dirigido mediante cinta. [5] [11] [18]

**6.** No se contradicen. En febrero de 1946 se presentó públicamente ENIAC; su programa original se organizaba mediante conexiones y conmutadores. En 1948 se adaptó a un modo de programa fijo almacenado internamente. Son hitos de configuraciones distintas de la misma máquina. [13] [14]

## Referencias

[1]: https://www.census.gov/about/history/bureau-history/census-innovations/technology/hollerith-machine.html "U.S. Census Bureau: The Hollerith Machine"
[2]: https://americanhistory.si.edu/collections/object/nmah_694410 "Smithsonian National Museum of American History: Hollerith Tabulating Machine"
[3]: https://www.fau.eu/2026/05/news/how-the-first-computer-made-history-85-years-of-the-zuse-z3/ "Friedrich-Alexander-Universität Erlangen-Nürnberg: How the first computer made history: 85 years of the Zuse Z3"
[4]: https://www.computerhistory.org/timeline/1941/ "Computer History Museum: Timeline of Computer History: 1941"
[5]: https://chsi.emuseum.com/objects/23490/ibm-automatic-sequence-controlled-calculator-ascc-harvard "Harvard Collection of Historical Scientific Instruments: IBM Automatic Sequence Controlled Calculator ASCC: Harvard Mark I"
[6]: https://chsi.harvard.edu/harvard-ibm-mark-1-crew "Harvard Collection of Historical Scientific Instruments: Harvard IBM Mark I - Crew"
[7]: https://chsi.harvard.edu/harvard-ibm-mark-1-manual "Harvard Collection of Historical Scientific Instruments: Harvard IBM Mark I - Manual"
[8]: https://findingaids.lib.iastate.edu/spcl/arch/rgrp/13-20-51.html "Iowa State University Special Collections and University Archives: John Vincent Atanasoff Papers, RS 13/20/51"
[9]: http://www.johngustafson.net/pubs/pub57/ABCPaper.htm "John Gustafson: Reconstruction of the Atanasoff-Berry Computer"
[10]: https://www.tnmoc.org/colossus "The National Museum of Computing: Colossus"
[11]: https://www.bletchleypark.org.uk/our-story/75-years-since-colossus-arrived-at-bletchley/ "Bletchley Park: 75 years since Colossus arrived at Bletchley"
[12]: https://www.mediacoop.uni-siegen.de/wp-content/uploads/sites/13/WPS_10_Haigh.pdf "Thomas Haigh y Mark Priestley: Colossus: The Missing Manual"
[13]: https://americanhistory.si.edu/comphist/pr4.pdf "U.S. War Department: Physical Aspects, Operation of ENIAC Are Described"
[14]: https://ftp.arl.army.mil/~mike/comphist/96summary/ "William T. Moye, Army Research Laboratory: ENIAC: The Army-Sponsored Revolution"
[15]: https://penntoday.upenn.edu/news/eniacs-anniversary-nod-its-female-computers "Penn Today: On ENIAC’s anniversary, a nod to its female computers"
[16]: https://ethw.org/ENIAC "IEEE Engineering and Technology History Wiki: ENIAC"
[17]: https://www.manchester.ac.uk/about/news/how-a-70-year-old-baby-changed-the-face-of-modern-computing/ "University of Manchester: How a 70-year-old Baby changed the face of modern computing"
[18]: https://collection.sciencemuseumgroup.org.uk/objects/co8418186/replica-of-the-baby-or-ssem-computer "Science Museum Group Collection: Replica of the Baby or SSEM computer"
[19]: https://www.cl.cam.ac.uk/news/2019/05-03-70-years-first-computer/ "University of Cambridge: 70 years since the first computer designed for practical everyday use"
[20]: https://www.tnmoc.org/edsac "The National Museum of Computing: EDSAC - Electronic Delay Storage Automatic Calculator"
[21]: https://www.tnmoc.org/tunny-heath-robinson "The National Museum of Computing: Tunny and Heath Robinson"
[22]: https://www.tnmoc.org/notes-from-the-museum/2020/3/31/delay-line-storage-in-edsac-pick-your-poison "Peter Linington, The National Museum of Computing: Delay line storage in EDSAC - pick your poison"
[23]: https://www.cl.cam.ac.uk/events/EDSAC99/simulators/india/arch.html "University of Cambridge Computer Laboratory: EDSAC Architecture"
[24]: https://www.census.gov/about/history/bureau-history/census-innovations/technology/univac-i.html "U.S. Census Bureau: UNIVAC I"
[25]: https://www.si.edu/object/univac-i-model%3Anmah_334370 "Smithsonian National Museum of American History: UNIVAC I Model"
[26]: https://www.si.edu/object/univac-i-console%3Anmah_334763 "Smithsonian National Museum of American History: UNIVAC I Console"
