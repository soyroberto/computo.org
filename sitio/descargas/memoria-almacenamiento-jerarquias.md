# Memoria y almacenamiento: de los núcleos magnéticos a los SSD

Autor: Manus AI. Edición: 12 de diciembre de 2026. Artículo original para computo.org, elaborado mediante consulta de fuentes abiertas. Los documentos y las imágenes de terceros conservan sus derechos; este capítulo no reproduce su prosa ni sus ilustraciones.

Una computadora necesita mantener disponibles las instrucciones y los datos con los que está trabajando. También necesita conservar resultados para utilizarlos después. Estas funciones se reparten entre tecnologías con diferentes tiempos de acceso, capacidades y formas de escritura. La historia de la memoria y el almacenamiento explica cómo se organizó ese reparto, desde las memorias electrónicas y magnéticas hasta las jerarquías de caché, DRAM y unidades de estado sólido. [1] [7]

Una memoria de núcleos podía retener sus bits sin alimentación y servir de memoria principal. Un SSD contiene memoria electrónica no volátil, pero suele presentarse al sistema como un dispositivo de almacenamiento. «Memoria» y «almacenamiento» describen usos y mecanismos que se cruzan; la diferencia entre ambos no se reduce a que uno use chips y el otro piezas móviles. [2] [11]

## 1. Las preguntas que distinguen una tecnología

Antes de comparar capacidades conviene preguntar cómo se llega a un dato. El acceso aleatorio permite seleccionar una posición sin tener que recorrer lógicamente todas las anteriores. El acceso secuencial organiza la lectura como un recorrido. Una cinta puede localizar una sección desplazándose hasta ella, pero cambiar entre regiones alejadas exige movimiento del medio. Un disco permite seleccionar sectores, aunque el tiempo de acceso depende de la posición del cabezal y de la rotación. [1] [4] [16]

La volatilidad responde a otra pregunta: ¿se conserva el estado cuando desaparece la alimentación? La SRAM y la DRAM habituales son volátiles. Los núcleos magnéticos y la flash son no volátiles. Esa clasificación no informa por sí sola de la velocidad, de la resistencia a escrituras ni de la facilidad para modificar un dato pequeño. [2] [7] [11]

| Tecnología | Función habitual en el sistema descrito | Cómo mantiene la información | Aspecto que condiciona su uso |
| --- | --- | --- | --- |
| Núcleos magnéticos | Memoria principal histórica | Orientación magnética de pequeños anillos | Fabricación y ensamblado de las matrices |
| SRAM | Cachés y memorias internas | Circuitos que mantienen un estado mientras reciben alimentación | Coste y superficie por bit |
| DRAM | Memoria principal de trabajo | Carga eléctrica que necesita refresco | Refresco, latencia y movimiento de datos |
| Flash NAND | Medio interno de muchos SSD y tarjetas | Estados eléctricos no volátiles en celdas | Programación, borrado por bloques y desgaste |
| Disco magnético | Almacenamiento de archivos y bloques | Registro magnético sobre platos giratorios | Posicionamiento mecánico y transferencias |
| Cinta magnética | Archivo y copias de grandes conjuntos | Registro magnético sobre una banda | Orden de acceso y tiempo de posicionamiento |

La tabla compara funciones y restricciones, no especificaciones de productos concretos. Las implementaciones cambian y un mismo sistema combina varias tecnologías. La jerarquía funciona porque no exige que todos los datos tengan simultáneamente el coste y el tiempo de acceso del nivel más cercano al procesador. [2] [7] [11] [16]

## 2. Mantener un programa disponible: memorias que debían regenerarse

Las primeras computadoras electrónicas no resolvieron la memoria con un único método. La cronología del Computer History Museum recoge tubos Williams-Kilburn probados en 1947 y líneas de retardo de mercurio utilizadas por EDSAC en 1949. En el primer caso se detectaban estados eléctricos sobre un tubo de rayos catódicos. En el segundo, la información circulaba como señales que debían recuperarse y mantenerse en un recorrido temporal. [1]

El tubo Williams-Kilburn necesitaba renovar sus patrones antes de que se desvanecieran. Este detalle permite reconocer un problema que reaparecería con otros materiales: conservar información puede exigir una actividad permanente del sistema. El mecanismo físico y el intervalo de renovación no son iguales a los de la DRAM, aunque ambos requieren sostener estados que se degradan. [1] [7]

También existieron tambores magnéticos, con información sobre una superficie cilíndrica giratoria y cabezales situados alrededor de ella. El siguiente dato disponible dependía de cuándo pasara por el punto de lectura. La organización del programa y de sus datos debía adaptarse a esa espera. La evolución posterior no consistió solamente en aumentar la cantidad de posiciones almacenadas, sino en cambiar el coste de llegar a cada posición. [1]

El capítulo sobre la [era electromecánica y las computadoras de válvulas](../historia/articulos/era-electromecanica-valvulas.html) desarrolla el contexto de estas máquinas. Aquí interesa el problema que dejaron planteado: una unidad de cálculo rápida puede pasar buena parte de su tiempo esperando instrucciones o datos si la memoria no acompaña su ritmo.

## 3. Núcleos magnéticos: acceso aleatorio sin perder el estado al apagar

Una memoria de núcleos utiliza pequeños anillos de material magnético atravesados por conductores. Los pulsos eléctricos permiten seleccionar y modificar el estado de magnetización de los núcleos. La matriz organiza posiciones accesibles eléctricamente sin esperar el giro de una superficie. A diferencia de la DRAM posterior, los núcleos conservan el estado magnético cuando se interrumpe la alimentación. [2]

El trabajo de Jay Forrester y el equipo de Whirlwind en el MIT convirtió esta técnica en una memoria principal práctica. En agosto de 1953, Whirlwind sustituyó su problemática memoria electrostática por una matriz de núcleos. Robert Everett participó en el desarrollo del sistema, cuyo origen estaba relacionado con simulación y respuesta en tiempo real. La mejora de la memoria formaba parte de un trabajo conjunto sobre fiabilidad, control y operación de la computadora. [2] [3]

La invención tuvo antecedentes y contribuciones distintas. El Computer History Museum documenta solicitudes de patente de Frederick Viehe, An Wang, Jan Rajchman y Forrester. El valor histórico del proyecto Whirlwind está en su realización técnica y en su influencia posterior, no en que una sola persona hubiera concebido de forma aislada cualquier uso de magnetismo para almacenar datos. [2]

Construir las matrices exigía ensamblar muchos elementos y conductores. Su fabricación fue intensiva en trabajo manual, y el museo sitúa la expansión de parte de ese ensamblado hacia plantas asiáticas entre los primeros desplazamientos de producción de la industria electrónica estadounidense. La reducción del coste dependió tanto del diseño como de la organización de la fabricación. Los núcleos siguieron utilizándose hasta que las memorias de semiconductores resultaron competitivas durante los años setenta. [2]

## 4. La cinta y el disco resuelven problemas diferentes

La cinta permitió conservar grandes conjuntos de datos fuera de la memoria principal. La UNISERVO del UNIVAC I aparece en la cronología de 1951. IBM desarrolló unidades con columnas de vacío para controlar el movimiento de la cinta sin obligar a que los carretes completos acelerasen y se detuvieran al mismo ritmo que el tramo cercano al cabezal. El sistema utilizaba una reserva de cinta entre mecanismos con exigencias diferentes. [1] [16]

Esta organización encajaba con el procesamiento por lotes. Si los registros podían leerse en un orden conocido, una pasada secuencial permitía procesarlos sin buscar continuamente posiciones alejadas. Las cintas también eran transportables: los datos podían separarse de la computadora que los había producido. Su utilidad como archivo y copia de seguridad no desapareció cuando el disco ganó importancia. [1] [16]

El IBM 305 RAMAC incorporó almacenamiento en discos en 1956. Su desarrollo en San José, dirigido por Reynold B. Johnson, había comenzado en 1952. El dispositivo podía seleccionar zonas del conjunto de platos mediante un mecanismo de acceso. Esto favoreció aplicaciones que necesitaban consultar o modificar registros sin recorrer previamente una cinta completa. [4]

La capacidad histórica se describía en caracteres, no con la misma unidad que una ficha de un SSD actual. IBM documenta cinco millones de caracteres codificados con siete bits por carácter. Por eso resulta más preciso conservar esa descripción que convertirla sin explicación en una cantidad exacta de bytes modernos. Tampoco debe confundirse el acceso aleatorio del disco RAMAC con que su latencia fuese equivalente a la de una memoria principal de núcleos. [4]

En disco, la ubicación de los datos y la secuencia de solicitudes influyen en el movimiento de los mecanismos. Una lectura larga de zonas contiguas tiene un comportamiento distinto al de muchas consultas pequeñas repartidas por la superficie. Esta diferencia reaparece en el diseño de sistemas de archivos y en las propuestas posteriores de conjuntos de discos. [13]

En un HDD, los platos llevan una capa magnética donde se codifica la información. El motor hace girar los platos y un brazo posiciona los cabezales sobre la pista requerida. Escribir modifica estados magnéticos; leer detecta los patrones registrados. El cabezal trabaja sobre la superficie sin tener que rayarla. El acceso combina posicionamiento, espera de rotación y transferencia. El sistema suele solicitar bloques lógicos en lugar de controlar directamente cada movimiento mecánico. [17]

## 5. DRAM: fabricar memoria como circuito integrado

Robert Dennard desarrolló en IBM la idea de una celda de memoria dinámica con un transistor y un condensador en 1966. La patente se presentó en 1967 y se concedió en 1968. El condensador mantiene una carga y el transistor permite acceder a ella. Como la carga se pierde gradualmente, la información necesita refrescarse. La reducción de componentes por celda permitió aumentar la densidad de memoria. [5] [6] [7]

El Intel 1103, introducido en 1970, fue un producto importante en la competencia con los núcleos magnéticos. Almacenaba 1024 bits. Su desarrollo incorporó una propuesta de Bill Regitz y trabajo de Joel Karp, con aportes de Ted Hoff, Bob Abbott y Bob Reed. La fuente técnica del museo describe una celda de tres transistores: el éxito comercial del 1103 y la celda de un transistor de Dennard pertenecen a una misma evolución, pero no son el mismo diseño. [6]

El camino incluyó otras memorias dinámicas anteriores y productos de varias empresas. El museo documenta que Mostek adoptó la celda de un transistor en la generación de 16 Kbits de 1976. Aumentar densidad, reducir conexiones y ajustar procesos de fabricación fueron tareas sucesivas. El cambio de núcleos a semiconductores ocurrió a través de productos, fábricas y decisiones de los fabricantes de computadoras. [6]

La SRAM resolvió otra necesidad. Sus celdas mantienen un estado estable mientras reciben alimentación, sin el refresco periódico propio de la DRAM. Una celda SRAM convencional utiliza más transistores que una celda DRAM y ocupa más superficie por bit. Esa diferencia ayuda a explicar por qué la SRAM se utiliza en cachés pequeñas y rápidas, mientras la DRAM proporciona una memoria principal de mayor capacidad. [7]

El capítulo de [transistores, circuitos integrados y microprocesadores](../historia/articulos/transistores-circuitos-integrados-microprocesadores.html) explica la fabricación de esos componentes. En una computadora, el efecto de integrarlos depende también de cómo se conectan y de qué datos se mantienen en cada nivel.

## 6. La jerarquía: registros, cachés, RAM y archivos

Una jerarquía de memoria distribuye datos entre niveles. Los registros forman parte del estado inmediato de ejecución del procesador. Las cachés conservan copias de instrucciones y datos para evitar accesos más costosos a memoria principal. La RAM mantiene una parte del trabajo activo, y el almacenamiento conserva archivos o proporciona respaldo para datos que no están presentes en memoria. [7] [8]

La localidad temporal consiste en volver a utilizar un dato o una instrucción ya usados recientemente. La localidad espacial aparece cuando se accede a posiciones cercanas. Un programa que recorre de forma ordenada una región de memoria puede aprovechar datos traídos juntos. Un patrón de acceso disperso puede desperdiciar buena parte de esa transferencia. La organización del programa influye así en el rendimiento aunque no cambie el número de operaciones aritméticas. [7]

La caché no necesita contener el programa entero. Es suficiente con que una proporción útil de los próximos accesos encuentre allí sus datos. Cuando no ocurre, se necesita obtenerlos de otro nivel. El coste depende del destino de la solicitud y del estado del sistema. No existe una cifra única de «velocidad de memoria» que describa todos esos caminos. [7]

![Ilustración conceptual que distingue la caché para reutilizar datos cerca de la CPU, la RAM para mantener trabajo activo y el SSD para conservar archivos; la caché y RAM habituales son volátiles, y guardar exige completar escrituras.](../assets/img/explicacion-memoria-almacenamiento.webp)

*Datos en uso y datos guardados. El dibujo resume funciones habituales y no representa capacidades, tiempos de acceso o conexiones exactas de un equipo. La persistencia depende de completar las escrituras y de conservar tanto datos como información de control. Las copias y las comprobaciones permiten atender fallos posteriores. Ilustración original de computo.org. [7] [8] [11] [14]*

Consideremos una persona que modifica un documento. El programa trabaja con representaciones en memoria. Para que los cambios queden disponibles tras apagar, el sistema debe llevar la información necesaria al almacenamiento y completar las operaciones correspondientes. Las escrituras pueden atravesar memorias intermedias. Que una función del programa haya terminado no describe por sí solo en qué punto de ese recorrido está cada dato. [8] [11]

La misma separación explica por qué disponer de más almacenamiento no resuelve automáticamente la falta de RAM. Ambas capacidades atienden necesidades distintas. La memoria virtual puede coordinar movimientos entre ellas, pero esos movimientos tienen un coste y requieren mecanismos del sistema operativo. [8]

### El viaje de un dato: cómic de RAM, HDD y SSD

![Cómic de seis viñetas: abrir un archivo lleva datos a RAM; la DRAM usa transistores, condensadores y refresco; guardar solicita escrituras; el HDD registra estados magnéticos sobre platos giratorios; el SSD utiliza celdas NAND sin piezas móviles; al apagar, la DRAM pierde el estado mientras HDD y SSD conservan las escrituras completadas. El personaje-dato es una metáfora.](../assets/img/comic-viaje-dato-ram-hdd-ssd.webp)

*El viaje de un dato. Las seis viñetas comparan la memoria principal DRAM habitual con dos alternativas de almacenamiento: HDD y SSD. El personaje representa información, no una partícula que recorra físicamente los dispositivos. Las operaciones pueden pasar por cachés y otras capas antes de quedar persistentes. Cómic original de computo.org. [5] [7] [8] [11] [17]*

Al abrir un archivo, la aplicación utiliza en memoria los datos que necesita; no tiene que cargar siempre el archivo completo. Al editar, puede cambiar esa representación antes de modificar el archivo almacenado. Guardar inicia operaciones que deben completarse en las capas correspondientes. El cómic simplifica ese recorrido para distinguir el trabajo activo de su conservación. [7] [8] [11]

El HDD y el SSD son alternativas, no dos etapas obligatorias en serie. El primero utiliza registro magnético y movimiento mecánico. El segundo utiliza estados eléctricos persistentes en NAND y un controlador que administra sus posiciones. En una actualización del SSD, la nueva versión puede ocupar otra página física y la anterior quedar obsoleta. Borrar un bloque exige atender también a las páginas válidas que contiene. La DRAM, en cambio, renueva continuamente su información mientras recibe alimentación. [5] [7] [11] [17]

La última viñeta supone que las escrituras necesarias se han completado antes de apagar. Ninguno de los dos medios conserva archivos indefinidamente ni sustituye las copias de seguridad. La actividad es seguir el dato en el dibujo y explicar qué versión se perdería si sólo existiera en la memoria de trabajo, sin realizar cortes de energía en una computadora real. [11] [14] [15]

## 7. Memoria virtual: una dirección no es una posición fija del disco

Con memoria virtual, un proceso utiliza un espacio de direcciones cuya relación con la memoria física gestiona el sistema. Las tablas de páginas registran correspondencias y permisos. El hardware de traducción y el sistema operativo permiten ejecutar procesos sin exigir que cada uno conozca las posiciones físicas utilizadas por los demás. [8]

Cuando una página necesaria no está presente en memoria, el procesador puede provocar una excepción que atiende el sistema operativo. Si su contenido debe recuperarse del almacenamiento, el sistema obtiene un marco disponible, solicita la lectura, actualiza la correspondencia y permite reintentar el acceso. Mientras espera, puede ejecutar otro proceso preparado. [8]

El espacio de intercambio, o swap, es una posible ubicación para páginas retiradas de RAM. Otras páginas tienen respaldo en archivos, como partes de un ejecutable. Una página que puede recuperarse sin modificaciones desde su archivo no necesita conservar necesariamente otra copia idéntica en swap. La memoria virtual abarca traducción y gestión de direcciones; swap es sólo uno de sus recursos. [8]

La selección de páginas que permanecen en memoria importa. Si el sistema retira repetidamente datos que los programas vuelven a necesitar enseguida, dedica mucho trabajo a transferirlos. Un almacenamiento rápido puede reducir una parte de ese coste, pero no elimina los pasos adicionales ni convierte la transferencia en un acceso normal a RAM. [8]

Esta sección conecta con [lenguajes, sistemas operativos, Unix y Linux](../historia/articulos/lenguajes-sistemas-operativos-unix-linux.html). El laboratorio del portal se mantiene como un entorno separado: que aquí se expliquen memoria virtual y persistencia no añade almacenamiento duradero a sus sesiones.

## 8. Medios removibles: mover datos también cambia quién puede usarlos

El disquete surgió en IBM como respuesta a una necesidad de carga y actualización de sistemas. El proyecto Minnow comenzó en 1967 bajo la dirección de David Noble. IBM empezó a vender unidades en 1971. El disco flexible, su cubierta protectora y la unidad que lo hacía girar formaban una solución física para transportar instrucciones y datos entre equipos. [9]

Su importancia fue más allá del material magnético. Un programa podía distribuirse separado de la computadora y llegar a muchos usuarios. El soporte facilitaba instalación, intercambio de archivos y copias, sin exigir una conexión permanente entre máquinas. La historia de las computadoras personales incluye por eso una historia de lectores, formatos y prácticas de distribución. [9]

Los medios ópticos ampliaron esa circulación. La cronología del museo sitúa la enciclopedia de Grolier en CD-ROM en 1985, dentro de la expansión del formato anunciado por Philips y Sony. Para obras de consulta y colecciones de software, el soporte permitía distribuir un conjunto amplio de información ya grabada. La utilidad dependía también de disponer de un lector y de programas capaces de interpretar su organización. [1]

Conservar un disco o un cartucho no garantiza conservar la experiencia completa. Un archivo puede depender de un formato, una aplicación y un entorno de ejecución. La preservación debe atender esas dependencias, además del estado físico del soporte. [14]

## 9. Flash NAND: conservar carga y administrar el borrado

La flash permite mantener información sin alimentación y volver a programarla. Toshiba presentó memoria flash en 1984 y NAND en 1987. Su continuidad empresarial, Kioxia, distingue esos anuncios de la comercialización de NAND en 1991. Fujio Masuoka figura como una persona central en esta historia. El desarrollo de memorias no volátiles fue una línea técnica distinta de la DRAM utilizada como memoria principal. [1] [10] [11]

Las celdas flash representan valores mediante estados eléctricos. Algunas codifican un bit por celda; otras distinguen varios niveles para representar más información. Aumentar los niveles exige diferenciar estados más próximos. La densidad, el rendimiento y la resistencia a operaciones de programación y borrado forman parte del compromiso técnico. [11]

En NAND, leer y programar se organiza por páginas, mientras el borrado afecta a bloques que contienen varias páginas. Para cambiar el contenido físico de una página ya programada, el dispositivo debe gestionar esa restricción de borrado. Borrar directamente su bloque eliminaría también otras páginas que quizá sigan conteniendo datos válidos. [11]

Un SSD resuelve este problema mediante un controlador y una capa de traducción de flash, conocida como FTL. El sistema operativo solicita bloques lógicos; la FTL determina qué posiciones físicas contienen las versiones vigentes. Una actualización puede escribirse en una página libre, dejando la versión anterior como obsoleta. Desde fuera sigue pareciendo una modificación de la misma dirección lógica. [11]

Un ejemplo didáctico ayuda a seguir la operación. Supongamos que una página física contiene la versión inicial de un registro. Al actualizarlo, el controlador escribe la nueva versión en otra página disponible y cambia su correspondencia. La página anterior ya no es la versión vigente. Más adelante, antes de borrar el bloque donde estaba, el controlador debe conservar cualquier otra página válida que comparta ese bloque. El ejemplo describe decisiones lógicas, no la secuencia exacta de todos los modelos de SSD. [11]

La recolección recupera espacio que ocupan versiones obsoletas. La nivelación de desgaste distribuye operaciones para evitar concentrarlas innecesariamente en una zona. Estas tareas pueden generar más escrituras internas que las solicitadas por la aplicación: ese fenómeno se conoce como amplificación de escritura. La FTL también necesita poder recuperar sus correspondencias después de perder alimentación. Los datos y la información que permite encontrarlos forman una misma obligación de persistencia. [11]

## 10. NAND tridimensional y NVMe: cambiar el medio y cambiar la interfaz

El aumento de densidad no dependió únicamente de reducir dimensiones sobre una superficie. Kioxia documenta el anuncio de su tecnología de flash tridimensional en 2007 y la comercialización de una generación BiCS de 48 capas en 2015. La organización vertical de celdas añadió otra vía de integración. Anunciar una tecnología, fabricar muestras y comercializar un producto son hitos diferentes. [10]

El medio físico tampoco determina por sí solo cómo se comunica el dispositivo con el sistema. NVMe se diseñó como una interfaz orientada al almacenamiento no volátil y al paralelismo. Su versión inicial se publicó el 1 de marzo de 2011. La documentación del consorcio explica el uso de colas de solicitudes y terminaciones para repartir trabajo y reducir limitaciones de interfaces concebidas en otras condiciones. [12]

NVMe no es un nombre alternativo de la celda NAND. La flash es el medio de muchos dispositivos; NVMe define una forma de comunicarse con el almacenamiento. Tampoco es el nombre de un único tamaño físico. Un dispositivo puede adoptar distintos formatos sin que cambie esa distinción. La ampliación NVMe over Fabrics, completada en 2016 según el documento de época, extendió el modelo hacia conexiones de almacenamiento a través de redes. [12]

Para comprender un resultado de rendimiento hay que preguntar qué se midió. El ancho de banda describe cantidad de datos transferidos por unidad de tiempo. La latencia describe el tiempo de respuesta de una operación. La cantidad de operaciones completadas por unidad de tiempo es otra medida. El tamaño y el patrón de las solicitudes influyen en su relación. Un máximo anunciado para transferencias grandes no describe necesariamente el comportamiento de una aplicación que realiza consultas pequeñas y dependientes. [12] [13]

## 11. RAID: combinar dispositivos para atender fallos

En 1988, David Patterson, Garth Gibson y Randy Katz presentaron un análisis de conjuntos redundantes de discos económicos, RAID. El trabajo estudió cómo organizar dispositivos relativamente pequeños para obtener rendimiento y tolerancia a determinados fallos. Parte del problema era que aumentar la cantidad de discos también aumentaba las oportunidades de que alguno fallara. [13]

Un espejo mantiene copias de la misma información dentro del conjunto. Los diseños con paridad utilizan información redundante para reconstruir datos bajo condiciones definidas. Cada organización tiene costes de capacidad, lectura, escritura y reconstrucción. La redundancia se diseña para un modelo concreto de fallo, no como protección ilimitada ante cualquier incidente. [13]

El propio artículo advertía que sus cálculos suponían fallos independientes y no representaban la fiabilidad de todo el sistema electrónico y de software. Un fallo compartido, una operación incorrecta o un problema durante la reconstrucción puede quedar fuera de una estimación simplificada. Sus predicciones históricas no son garantías para un conjunto actual. [13]

Una copia de seguridad atiende una necesidad adicional: recuperar una versión anterior o separada. Si un conjunto en espejo recibe el borrado de un archivo, puede reproducir correctamente ese borrado en sus miembros. El espejo continúa funcionando según su diseño y, sin embargo, ya no ofrece por sí solo la versión perdida. La separación de copias y la conservación de versiones requieren decisiones que van más allá de duplicar escrituras dentro de un conjunto. [13] [14] [15]

## 12. Preservar información: comprobar bits y mantener su significado

La no volatilidad permite conservar estados sin alimentación, pero preservar información exige trabajo posterior. La guía publicada por la National Digital Stewardship Alliance en 2014 explica la integridad de bits, o fixity, como la estabilidad verificable del contenido. Un valor de referencia permite comparar un archivo recibido o almacenado con una versión conocida. [14]

Una suma de comprobación o un hash sirve para detectar cambios respecto a esa referencia. Por sí solo no proporciona el contenido perdido ni identifica la intención del cambio. Para reparar un archivo alterado hace falta una copia correcta y un procedimiento de recuperación. La Digital Preservation Coalition combina por eso comprobaciones, registros de resultados y mantenimiento de varias copias. [14] [15]

Las transformaciones deliberadas también deben documentarse. Convertir un archivo a otro formato puede cambiar sus bits aunque se quiera conservar su contenido intelectual. La nueva versión necesita sus propios valores de referencia y una relación documentada con el original. La historia de un objeto digital incluye esas operaciones, no sólo el soporte en el que está guardado. [15]

La guía de NDSA distingue expresamente la integridad de bits del acceso comprensible a largo plazo. Mantener todos los bytes de un documento no asegura que exista una aplicación capaz de abrirlo o que se conserven las dependencias necesarias para interpretarlo. Los archivos históricos requieren información sobre formatos, procedencia y contexto de uso. [14]

Este trabajo también tiene protagonistas. La publicación de NDSA reúne autoras y autores de bibliotecas, archivos y centros de investigación. Entre ellos figuran Paula De Stefano, Andrea Goethals, Jane Mandelbaum, Kate Murray y Kate Zwaard. Su contribución documentada en este caso es elaborar criterios operativos para comprobar y conservar información digital. La historia del almacenamiento comprende tanto a quienes fabricaron dispositivos como a quienes hicieron posible cuidar sus contenidos. [14]

## 13. Cronología de memorias y formas de conservar datos

| Fecha | Acontecimiento | Contexto y documentación |
| --- | --- | --- |
| 1947 | Pruebas del tubo Williams-Kilburn | Memoria electrónica basada en patrones sobre un tubo de rayos catódicos, con renovación de estados. [1] |
| 1949 | EDSAC utiliza líneas de retardo | La memoria mantiene información mediante un recorrido de señales en mercurio. [1] |
| 1951 | UNISERVO en UNIVAC I | La cinta aparece como soporte de datos de una computadora comercial. [1] |
| 1953 | Whirlwind incorpora núcleos magnéticos | El equipo del MIT sustituye memoria electrostática por una solución magnética práctica. [2] [3] |
| 1956 | RAMAC utiliza almacenamiento en disco | El equipo dirigido por Reynold Johnson facilita consultas de registros sin recorrer una cinta completa. [4] |
| 1966 | Dennard desarrolla su idea de celda DRAM | Un transistor y un condensador reducen los componentes necesarios para almacenar un bit. [5] |
| 1968 | Concesión de la patente de Dennard | La patente de memoria con transistor de efecto de campo había sido presentada en 1967. [6] |
| 1970 | Intel introduce el 1103 | La memoria de 1024 bits constituye un competidor comercial importante de los núcleos. [6] |
| 1971 | IBM vende unidades de disquete | Un proyecto iniciado para carga de sistemas favorece la distribución de software y archivos. [9] |
| 1976 | Mostek adopta la celda de un transistor | La generación de 16 Kbits forma parte del aumento de densidad de la DRAM. [6] |
| 1984 | Toshiba presenta memoria flash | El anuncio precede al de la arquitectura NAND y a su comercialización. [10] |
| 1984 | IBM introduce cartuchos 3480 | La evolución hacia cartuchos continúa la historia de la cinta en centros de datos. [16] |
| 1985 | Enciclopedia de Grolier en CD-ROM | Un ejemplo de distribución de obras de consulta sobre soporte óptico. [1] |
| 1987 | Toshiba anuncia NAND flash | La arquitectura se integra en la evolución de memorias no volátiles. [10] |
| 1988 | Patterson, Gibson y Katz publican sobre RAID | El análisis combina rendimiento, redundancia y límites del modelo de fallo. [13] |
| 1991 | Comercialización de NAND en Toshiba | La cronología corporativa distingue el producto de su anuncio anterior. [10] |
| 2007 | Anuncio de flash tridimensional de Toshiba | La integración vertical abre otra vía de densidad para NAND. [10] |
| 2011 | Publicación de NVMe 1.0 | La interfaz se orienta al almacenamiento no volátil y al paralelismo de solicitudes. [12] |
| 2014 | NDSA publica su guía de comprobación de integridad | El documento articula referencia inicial, auditoría, copias y recuperación. [14] |
| 2015 | Comercialización de BiCS de 48 capas | Un producto de flash tridimensional posterior al anuncio tecnológico de 2007. [10] |
| 2016 | NVMe over Fabrics extiende el modelo | La documentación del consorcio sitúa en ese año la finalización de la especificación. [12] |

## 14. Glosario para seguir el recorrido de un dato

| Término | Significado en este capítulo |
| --- | --- |
| Acceso aleatorio | Selección de una posición sin recorrer lógicamente todas las anteriores; los costes concretos dependen del dispositivo. |
| Volátil | Estado que requiere alimentación para mantenerse en las tecnologías aquí descritas. |
| Refresco | Renovación periódica necesaria para conservar los datos de DRAM. |
| Caché | Nivel que mantiene copias para atender accesos sin acudir siempre a otro nivel más costoso. |
| Localidad | Tendencia a reutilizar datos o a acceder a posiciones cercanas. |
| Página de memoria virtual | Unidad de gestión de una parte del espacio de direcciones de un proceso. |
| Página de flash | Unidad de lectura o programación dentro de la organización de un chip NAND. |
| Bloque de borrado | Conjunto de páginas flash afectadas por una operación de borrado. |
| FTL | Capa del dispositivo que relaciona direcciones lógicas con posiciones físicas de flash. |
| Amplificación de escritura | Relación entre escrituras internas en flash y escrituras solicitadas al dispositivo. |
| Redundancia | Información adicional que permite atender fallos bajo condiciones definidas. |
| Integridad de bits | Conservación verificable de un contenido respecto a una referencia. |

Las palabras «página» y «bloque» aparecen en varias capas. Una página de memoria virtual no es necesariamente una página de NAND. Identificar la capa evita confundir una decisión del sistema operativo con una operación física dentro del dispositivo. [8] [11]

## 15. Actividades: explicar dónde está una información

**Seguir un documento.** Describe qué ocurre al abrir un archivo, modificarlo y guardarlo. Separa el archivo persistente, los datos que la aplicación utiliza en memoria y las posibles copias intermedias. Después explica qué información necesitas para afirmar que los cambios sobrevivirían a un apagado. El objetivo es identificar etapas, no probar cortes de energía en un equipo real. [7] [8] [11]

**Reconocer la localidad.** Imagina un programa que recorre una colección en orden y otro que salta entre posiciones alejadas. Explica por qué pueden realizar una cantidad parecida de trabajo lógico y, aun así, pedir transferencias distintas a la jerarquía. Evita asignarles tiempos concretos sin conocer la máquina y los datos. [7]

**Distinguir actualización y borrado en NAND.** Dibuja un bloque con varias páginas. Marca una como versión antigua y otra como versión nueva de un registro. Antes de borrar el bloque antiguo, señala qué páginas válidas deben conservarse. El dibujo es un modelo de la restricción, no una especificación de un SSD comercial. [11]

**Planificar la conservación de una colección.** Elige un conjunto de documentos propios y describe qué copia permitiría recuperar un borrado, cómo detectarías cambios inesperados y qué programa necesitarías para abrirlos en el futuro. No cambies ni borres los originales para realizar el ejercicio. Compara el papel de las copias con el de sus comprobaciones de integridad. [14] [15]

**Relacionarlo con Linux.** En el [laboratorio Linux](https://lab.computo.org/linux/) la sesión vive en RAM y se descarta al reiniciar. Un archivo que se crea allí puede existir dentro del sistema de archivos de esa sesión sin convertirse en un archivo persistente del visitante. Conservarlo requiere la exportación manual disponible. El ejercicio no activa red, persistencia ni servicios adicionales.

## Referencias

[1]: https://www.computerhistory.org/timeline/memory-storage/ "Computer History Museum — Memory & Storage | Timeline of Computer History"
[2]: https://www.computerhistory.org/storageengine/whirlwind-computer-debuts-core-memory/ "Computer History Museum — 1953: Whirlwind computer debuts core memory"
[3]: https://lemelson.mit.edu/resources/robert-everett "Lemelson-MIT — Robert Everett and Jay Forrester"
[4]: https://www.ibm.com/history/ramac "IBM — RAMAC"
[5]: https://research.ibm.com/blog/bob-dennard-in-memoriam "IBM Research — Remembering Bob Dennard, inventor of the chip that changed the world"
[6]: https://www.computerhistory.org/siliconengine/mos-dynamic-ram-competes-with-magnetic-core-memory-on-price/ "Computer History Museum — 1970: MOS Dynamic RAM Competes with Magnetic Core Memory on Price"
[7]: https://csapp.cs.cmu.edu/2e/ch6-preview.pdf "Randal E. Bryant y David R. O’Hallaron — The Memory Hierarchy"
[8]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf "Remzi H. Arpaci-Dusseau y Andrea C. Arpaci-Dusseau — Beyond Physical Memory: Mechanisms"
[9]: https://www.ibm.com/history/floppy-disk "IBM — Floppy disk storage"
[10]: https://www.kioxia.com/en-jp/rd/technology/history.html "Kioxia — Technology Development History"
[11]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf "Remzi H. Arpaci-Dusseau y Andrea C. Arpaci-Dusseau — Flash-based SSDs"
[12]: https://nvmexpress.org/wp-content/uploads/NVMe_Overview.pdf "NVM Express — NVMe Overview"
[13]: https://www.cs.cmu.edu/~garth/RAIDpaper/Patterson88.pdf "David A. Patterson, Garth Gibson y Randy H. Katz — A Case for Redundant Arrays of Inexpensive Disks"
[14]: https://www.digitalpreservation.gov/documents/NDSA-Fixity-Guidance-Report-final100214.pdf "National Digital Stewardship Alliance — Checking Your Digital Content: What is Fixity, and When Should I Be Checking It?"
[15]: https://www.dpconline.org/handbook/technical-solutions-and-tools/fixity-and-checksums "Digital Preservation Coalition — Fixity and checksums"
[16]: https://www.ibm.com/history/magnetic-tape "IBM — Magnetic tape"
[17]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf "Remzi H. Arpaci-Dusseau y Andrea C. Arpaci-Dusseau — Hard Disk Drives"
