# Lenguajes, sistemas operativos, Unix y Linux

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

Un programa describe operaciones; un sistema operativo organiza los recursos necesarios para ejecutarlas. Entre ambos hay herramientas que traducen instrucciones, cargan archivos en memoria y conectan la ejecución con dispositivos. Comprender esas relaciones permite explicar tanto los primeros compiladores como una orden escrita hoy en una terminal de Linux. Unix hizo especialmente visible esa separación: su intérprete de órdenes era un programa de usuario, mientras el sistema proporcionaba servicios para archivos y procesos. [7] [8]

## Del texto de un programa a su ejecución

### Lenguaje, compilador y enlazador

Un lenguaje de programación establece una sintaxis, que determina cómo se escriben sus expresiones, y una semántica, que determina su significado. Una asignación modifica un valor; una condición selecciona una acción; un bucle repite operaciones. El informe de ALGOL 60 distinguía expresamente las reglas de escritura del significado de las instrucciones. Escribir un texto que cumple la sintaxis no garantiza que resuelva correctamente el problema. [5]

El procesador ejecuta instrucciones de su arquitectura. Un compilador traduce un programa fuente a otra representación, frecuentemente código objeto destinado a una máquina. También puede comprobar tipos y transformar el programa para mejorar su ejecución. La compilación separada permite traducir partes por separado. Después, un enlazador resuelve las referencias entre esas partes y las bibliotecas necesarias. Ritchie describe esa combinación de compilación separada y enlace en la evolución de C. [7]

La carga y la ejecución constituyen otra etapa. El sistema prepara el entorno de ejecución del programa, con memoria y recursos asociados. En Unix, la operación de ejecutar un archivo puede reemplazar el código de un proceso que ya existe. Por eso «compilar», «enlazar» y «ejecutar» no son nombres intercambiables. Un error de traducción impide avanzar; un programa traducido correctamente todavía puede calcular un resultado equivocado. [7] [8]

![Ilustración conceptual: el compilador traduce el código fuente a código objeto; el enlazador reúne módulos y bibliotecas para crear un ejecutable, que después se carga y ejecuta.](../sitio/assets/img/explicacion-compiladores.webp)

*Del código a la ejecución. Este recorrido representa una compilación anticipada habitual; otros sistemas combinan interpretación, código intermedio y compilación durante la ejecución. La traducción, el enlace y la ejecución cumplen funciones diferentes. Ilustración original de computo.org. [7] [8] [14]*

Un intérprete realiza las operaciones descritas por un programa mediante otro programa. La shell es un ejemplo: lee órdenes y decide qué ejecutar. Compilación e interpretación también pueden combinarse. Ritchie cuenta que el compilador de B producía inicialmente una representación interpretada, antes de que la evolución hacia C incorporara generación de instrucciones de máquina. La distinción describe implementaciones, no dos grupos inmutables de lenguajes. [7] [14]

### Hopper y A-0: qué significaba compilar en 1952

Grace Hopper tenía operativo A-0 en UNIVAC durante la primavera de 1952. Era un avance de la programación automática: ayudaba a reunir subrutinas previamente preparadas. Una subrutina es un fragmento reutilizable que realiza una tarea, como calcular una función matemática. Automatizar su incorporación reducía trabajo que antes debía organizar el programador. [1]

El nombre histórico de «compilador» exige un matiz. En este contexto, compilar incluía reunir y colocar código procedente de bibliotecas. Esa función se aproxima a tareas actuales de enlace y carga. A-0 no debe describirse como si hubiera traducido un lenguaje moderno completo, ni como un traductor de inglés corriente. Las atribuciones de «primer compilador» cambian según la definición adoptada. Su aporte concreto fue convertir parte de la preparación de programas en una tarea realizada por software. [1]

### FORTRAN y COBOL: problemas diferentes

FORTRAN se desarrolló en IBM bajo la dirección de John Backus y se distribuyó para IBM 704 en 1957. El equipo incluía a Lois Haibt y a otros especialistas con experiencias distintas. Buscaban que científicos e ingenieros expresaran cálculos mediante una notación cercana a las fórmulas, sin detallar cada instrucción de máquina. [2]

El compilador era tan importante como la notación. Había que producir código suficientemente eficiente para que mereciera la pena abandonar parte de la programación manual. La optimización respondía a esa necesidad: traducir una expresión correctamente y elegir una realización eficaz son problemas relacionados, pero distintos. La historia de FORTRAN muestra que una mejora de productividad necesitaba demostrar también su utilidad sobre el hardware disponible. [2]

COBOL atendía a nóminas, presupuestos y registros administrativos. Su diseño fue colectivo: CODASYL, una organización de representantes gubernamentales y empresariales, se formó en 1959. FLOW-MATIC, asociado al trabajo de Hopper, aportó parte de sus antecedentes. Hopper no fue la autora única de COBOL. Su sintaxis más verbal y su tratamiento de datos respondían a necesidades diferentes de las del cálculo científico. [3] [4]

El Smithsonian documenta una prueba de 1960 en la que los mismos programas COBOL funcionaron en computadoras de dos fabricantes. Conviene separar el diseño de 1959 de esa demostración de portabilidad. La portabilidad consiste en trasladar un programa entre entornos conservando su comportamiento; requiere compiladores adecuados y atención a los servicios de cada sistema. No significa que cualquier archivo ejecutable funcione sin cambios en cualquier computadora. [3] [7]

### ALGOL: describir algoritmos con reglas explícitas

ALGOL 60 surgió de un trabajo internacional, con una conferencia decisiva en enero de 1960. Peter Naur preparó el borrador que sirvió de base a las discusiones y editó el informe. El texto revisado publicado en 1963 incorporó correcciones acordadas en 1962. El lenguaje, la reunión de revisión y la publicación del documento son hitos diferentes. [5]

El informe define bloques, procedimientos, condiciones y repeticiones. Un bloque reúne declaraciones e instrucciones entre `begin` y `end`. Las declaraciones tienen un ámbito: la parte del programa donde son válidas. Esta organización permite razonar sobre qué variable se utiliza y dónde. Su notación formal también permite definir la gramática sin depender sólo de explicaciones informales. [5]

Los lenguajes pueden compararse por los problemas que sus diseñadores priorizaron. La tabla resume sus orientaciones iniciales; no limita todos sus usos posteriores.

| Lenguaje | Problema destacado | Decisión técnica o expresiva |
| --- | --- | --- |
| FORTRAN | Cálculo científico e ingeniería | Fórmulas y generación eficiente de código. [2] |
| COBOL | Datos y operaciones administrativas | Descripción verbal, registros y cálculo decimal. [3] [4] |
| ALGOL 60 | Expresión y comunicación de algoritmos | Bloques, procedimientos y definición formal. [5] |
| C | Implementación de sistemas | Tipos y operaciones cercanas a la máquina, con abstracciones utilizables entre arquitecturas. [7] |

## Sistemas operativos y tiempo compartido

### De esperar un lote a trabajar de forma interactiva

En el procesamiento por lotes, los trabajos se preparan y se entregan para ejecutarse sin una conversación continua con el usuario. El tiempo compartido buscó que varias personas pudieran interactuar con una misma computadora. El sistema distribuye oportunidades de ejecución y conserva el estado necesario para continuar cada trabajo. La respuesta interactiva importa tanto como terminar el conjunto de tareas. [6]

El MIT demostró CTSS, Compatible Time-Sharing System, en noviembre de 1961. Fernando Corbató trabajó con Marjorie Daggett, entonces Marjorie Merwin, y Robert Daley. Daggett recuerda tareas de interrupciones, conservación del estado y entrada de caracteres. Corbató trabajó en la supervisión y las colas de ejecución; Daley participó en el supervisor y en la organización de archivos. El nombre «compatible» aludía a conservar también el procesamiento por lotes. [6]

Compartir una computadora obliga a resolver cuestiones de protección. Un trabajo no debe sobrescribir arbitrariamente el estado de otro. Tampoco debe apropiarse indefinidamente del procesador. Las interrupciones y el software supervisor permiten recuperar el control y decidir qué tarea continúa. CTSS fue uno de los sistemas que demostraron la viabilidad de ese uso, antes del nacimiento de Unix. [6]

### C y Unix se desarrollan juntos

Unix comenzó en Bell Labs hacia 1969, con Ken Thompson como principal impulsor inicial y Dennis Ritchie entre sus desarrolladores. El entorno procedía de la experiencia con Multics, pero se construyó con recursos más limitados. Las primeras versiones se escribieron en ensamblador para PDP-7. El artículo de 1974 reconoce también aportes de otros miembros del equipo, entre ellos Rudd Canaday, Lorinda Cherry, Robert Morris, Douglas McIlroy y Joseph Ossanna. [7] [8]

Thompson creó B a partir de BCPL, diseñado por Martin Richards. Ritchie transformó B durante los primeros años setenta, añadiendo tipos y cambiando la generación de código. Las diferencias del PDP-11, incluida su organización por bytes, hicieron insuficiente el modelo de B basado en una palabra genérica. Los tipos de C ayudaban a representar caracteres, enteros y punteros de manera más adecuada. [7]

Ritchie sitúa la formación de C entre 1969 y 1973, con especial actividad en 1972. Unix se reescribió en C durante el verano de 1973. El equipo aceptó un aumento de tamaño a cambio de un sistema más fácil de entender y modificar. La portabilidad ganó importancia después: disponer de código en C facilitaba el traslado, aunque seguía haciendo falta adaptar componentes dependientes de la máquina. [7] [8]

Unix reunió ideas que ya tenían antecedentes y las articuló en un entorno de programación. Su artículo de 1974 describe archivos jerárquicos, procesos y una shell reemplazable por usuario. También explica cómo conectar programas mediante tuberías. La utilidad de esa combinación depende de interfaces regulares: una herramienta puede producir texto y otra consumirlo sin conocer sus detalles internos. [8]

## Núcleo, programas y procesos

El núcleo, o kernel, es la parte del sistema que proporciona servicios básicos y controla recursos como memoria y dispositivos. La shell y las herramientas de edición o copia pertenecen al entorno de usuario. El sistema operativo completo incluye más componentes que su núcleo. El proyecto GNU enumera compiladores, bibliotecas, editores e interfaces entre las piezas de un sistema de tipo Unix. [8] [10]

Un programa es código preparado para una tarea. Un proceso es una ejecución con estado: posición dentro del programa, valores de trabajo, archivos abiertos y directorio actual, entre otros recursos. Dos procesos pueden ejecutar el mismo programa y estar en momentos diferentes. La distinción aparece de forma explícita en el artículo de Unix: el proceso ejecuta una imagen que representa su entorno de ejecución. [8]

Las llamadas al sistema son solicitudes de un programa a los servicios del núcleo. En el modelo clásico de Unix, `fork` crea otro proceso a partir del que llama. Una operación de la familia `exec` sustituye el programa que ejecuta un proceso. `wait` permite esperar a un hijo. La shell puede así conservarse mientras otro proceso ejecuta la orden del usuario. [8] [14]

Un proceso que espera entrada no necesita estar calculando continuamente. El sistema puede ejecutar otro trabajo y reanudar el primero cuando corresponda. El tiempo compartido se apoya en conservar estados y gestionar esas esperas. La concurrencia permite que varias tareas progresen durante un mismo intervalo; en una computadora con un único procesador, ese progreso puede producirse por alternancia. [6] [8]

### Memoria virtual y protección

En el modelo con unidad de gestión de memoria, o MMU, un programa utiliza direcciones virtuales. El hardware las traduce a direcciones físicas mediante tablas de páginas organizadas por el sistema. Una página es una unidad de esa organización; su tamaño depende de la arquitectura. Este mecanismo separa la visión de memoria de una aplicación de la distribución física de la RAM. [13]

La memoria virtual permite proteger datos y compartirlos de manera controlada. También permite mantener en RAM sólo partes necesarias mediante paginación por demanda. Las páginas que contienen datos de archivos pueden conservarse en una caché para evitar lecturas repetidas del almacenamiento. La memoria ocupada por esa caché cumple una función útil y puede recuperarse cuando el sistema la necesita. [13]

El intercambio, o swap, es uno de los mecanismos para desplazar determinados contenidos fuera de RAM. No es sinónimo de memoria virtual. Tener direcciones virtuales tampoco proporciona memoria ilimitada: hay límites físicos y recursos de respaldo. Si el sistema no logra recuperar memoria suficiente, Linux puede terminar una tarea para permitir que el resto continúe. [13]

El Unix descrito en 1974 intercambiaba imágenes de procesos con disco. La documentación moderna de Linux describe una gestión por páginas mucho más desarrollada. Ambos relatos comparten la necesidad de organizar memoria y ejecución, pero sus mecanismos concretos no deben confundirse. [8] [13]

## Archivos, shell y permisos

### Rutas y herramientas que se combinan

El sistema de archivos organiza nombres en directorios. Una ruta absoluta empieza en `/`; una relativa se interpreta desde el directorio actual. `.` señala ese directorio y `..` su padre. Estas convenciones permiten navegar sin que cada aplicación invente una forma distinta de localizar archivos. El artículo de Unix ya explica este modelo. [8]

La terminal recibe teclas y muestra caracteres. La shell interpreta órdenes. El núcleo proporciona los servicios que utilizan los programas. Confundir esas capas dificulta entender un error: la terminal puede funcionar aunque una orden no exista, y la shell puede informar de un permiso insuficiente sin que Linux se haya detenido. En el laboratorio de computo.org esas piezas están presentes dentro de una computadora emulada. [14] [16]

En `cat nombres.txt`, la shell identifica una orden y un argumento. Para una herramienta externa, busca el programa y prepara su ejecución. Algunas órdenes son internas: `cd` debe cambiar el directorio de la propia shell. Un programa independiente que cambiara sólo su directorio no modificaría el de la shell que continúa aceptando órdenes. [14]

Una tubería, escrita `|`, conecta la salida de una orden con la entrada de la siguiente. Una redirección cambia el destino o el origen de un flujo: `>` crea o vacía el archivo de salida, mientras `>>` añade al final. La shell interpreta esos operadores; las herramientas pueden seguir leyendo y escribiendo sus flujos normales. El diseño aparece en Unix y continúa en shells actuales. [8] [14]

### Quién puede leer, escribir y ejecutar

Los permisos ordinarios distinguen propietario, grupo y otras personas. Para cada categoría pueden concederse lectura, escritura y ejecución. En `ls -l`, esas autorizaciones aparecen mediante `r`, `w` y `x`. Un permiso ausente aparece como `-`. El primer carácter indica el tipo de archivo, por ejemplo `d` para un directorio. [15]

En un archivo regular, leer permite consultar su contenido, escribir permite modificarlo y ejecutar permite utilizarlo como programa cuando su formato es adecuado. En un directorio, lectura permite enumerar nombres; ejecución permite buscar y acceder a sus entradas. Escritura, junto con el acceso necesario, permite crear o eliminar entradas. Por eso la eliminación depende del directorio y no sólo de que el archivo sea escribible. [15]

`chmod 600 notas.txt` establece lectura y escritura para el propietario, sin permisos ordinarios para grupo ni otras personas. En la representación octal, lectura vale 4, escritura 2 y ejecución 1 dentro de cada categoría. También existe la forma simbólica, como `chmod go-rwx notas.txt`. Los permisos son una pieza del control de acceso: hay atributos y condiciones del sistema de archivos que también influyen. [15]

## GNU, Linux y software libre

Richard Stallman anunció GNU el 27 de septiembre de 1983. El trabajo comenzó efectivamente en enero de 1984. La propuesta era construir un sistema completo compatible con Unix, con herramientas que permitieran escribir y ejecutar programas. Compatibilidad de interfaces y disponibilidad de un sistema terminado eran objetivos distintos; el anuncio describía un plan. [9]

Según la historia del propio proyecto, hacia 1990 GNU había escrito o encontrado sus componentes principales salvo el núcleo. Linus Torvalds desarrolló Linux en 1991, y Linux pasó a ser software libre en 1992. La combinación con componentes GNU permitió formar sistemas GNU/Linux. GNU y Linux tienen orígenes distintos; tampoco corresponde llamar GNU a todo componente que utiliza una computadora con Linux. [10]

Una distribución reúne el núcleo y otros componentes en un sistema utilizable. «Linux» puede referirse con precisión al núcleo o, en el uso cotidiano, al conjunto distribuido. «GNU/Linux» identifica la combinación donde GNU aporta una parte del sistema. Conviene nombrar las piezas al explicar un caso concreto: el laboratorio de este capítulo utiliza Linux con herramientas BusyBox, no un escritorio GNU completo. [10] [16]

La definición de la Free Software Foundation se centra en cuatro libertades: ejecutar para cualquier propósito; estudiar y modificar; redistribuir copias; distribuir versiones modificadas. El acceso al código fuente es necesario para estudiar y cambiar el programa. Poder mirar código, por sí solo, no concede todas esas libertades. Tampoco «libre» significa necesariamente gratuito: la venta de copias y el soporte comercial son compatibles con la definición. [11]

El copyleft utiliza condiciones de redistribución para conservar libertades para quienes reciben el software. Hay también licencias libres sin copyleft. Las licencias regulan derechos sobre el software; los permisos `rwx` regulan operaciones dentro de un sistema concreto. Son planos diferentes: un archivo con lectura autorizada no adquiere por eso una licencia libre. [11] [15]

El recorrido histórico se cierra con Linux 6.18. Su etiqueta oficial fue firmada por Torvalds el 30 de noviembre de 2025. Ese registro documenta una versión concreta del núcleo, no una renovación simultánea de todas las herramientas ni de todas las distribuciones. [12]

## Cronología: de A-0 a Linux 6.18

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1952 | A-0 de Hopper está operativo en UNIVAC. | Automatiza la reunión de subrutinas; compiler tenía un sentido distinto del actual. [1] |
| 1957 | IBM distribuye FORTRAN para IBM 704. | El equipo de Backus combina notación científica y traducción eficiente. [2] |
| 1959–1960 | Diseño colectivo de COBOL y prueba en dos fabricantes. | El trabajo de 1959 precede a la demostración de portabilidad de 1960. [3] [4] |
| 1960; 1962–1963 | Definición de ALGOL 60, revisión y publicación revisada. | Conferencia inicial en 1960; correcciones en 1962; informe revisado de 1963. [5] |
| Noviembre de 1961 | Demostración de CTSS en el MIT. | El equipo de Corbató desarrolla uso interactivo compatible con procesamiento por lotes. [6] |
| Hacia 1969 | Primer Unix en Bell Labs. | Entorno inicialmente escrito en ensamblador para PDP-7. [7] [8] |
| 1969–1973 | Formación del lenguaje C. | Evolución desde B; Ritchie destaca la actividad de 1972. [7] |
| Verano de 1973 | Reescritura de Unix en C. | Facilita comprensión y modificación; la portabilidad gana importancia después. [7] [8] |
| Julio de 1974 | Publicación del artículo sobre Unix en ACM. | Describe el sistema, sus archivos, procesos y shell; no es la fecha de creación. [8] |
| Septiembre de 1983; enero de 1984 | Anuncio de GNU e inicio del trabajo. | Proyecto de un sistema completo compatible con Unix y libre. [9] |
| 1991–1992 | Desarrollo inicial de Linux y paso a software libre. | Su combinación con GNU permite formar sistemas GNU/Linux. [10] |
| 30 de noviembre de 2025 | Etiqueta oficial Linux 6.18. | Hito que cierra este recorrido; las distribuciones eligen sus propios ritmos de actualización. [12] |

## Recorrido práctico en el Linux real de computo.org

Abre el [laboratorio Linux de computo.org](https://lab.computo.org/linux/) y arranca la máquina. No hace falta instalar un sistema ni activar opciones adicionales. El emulador ejecuta Linux en tu equipo dentro de la pestaña. Los archivos de práctica viven en memoria: **recargar, reiniciar o abandonar la sesión no ofrece conservación entre visitas**. Guarda fuera del laboratorio cualquier resultado que quieras mantener. [16]

La imagen utiliza BusyBox: sus utilidades son compactas y algunas opciones difieren de GNU. Los ejemplos siguientes emplean órdenes incluidas en su lista publicada y formas básicas. Ejecuta las líneas por separado. No escribas contraseñas ni información personal. Este recorrido no necesita privilegios administrativos. [16]

### 1. Identifica sistema, usuario y directorio

```sh
uname -a
id
pwd
ls
```

`uname` informa sobre el sistema; `id`, sobre la identidad; `pwd`, sobre la ubicación; `ls`, sobre los nombres del directorio. La versión de Linux del laboratorio puede ser diferente de la última fila de la cronología. Observa la salida real en vez de esperar un número de versión prefijado. [15] [16]

### 2. Crea un espacio de trabajo

```sh
mkdir /tmp/recorrido-computo
cd /tmp/recorrido-computo
pwd
printf 'Unix\nLinux\nLinux\n' > nombres.txt
cat nombres.txt
wc -l nombres.txt
```

La ruta de `mkdir` es absoluta. Después de `cd`, `nombres.txt` es relativo al nuevo directorio. `printf` escribe tres líneas y `>` las dirige al archivo. `wc -l` debe contar tres saltos de línea. Si el directorio ya existe, reutilízalo con `cd`; no hace falta borrar trabajo anterior. [14] [15]

### 3. Añade texto y conecta herramientas

```sh
printf 'GNU\n' >> nombres.txt
cat nombres.txt
sort nombres.txt | uniq -c
```

El archivo tiene ahora cuatro líneas. `sort` reúne las iguales y `uniq -c` cuenta repeticiones adyacentes. Debe haber dos apariciones de Linux y una de cada otro nombre. Los espacios de presentación pueden variar. Sin ordenar antes, `uniq` no elimina necesariamente repeticiones separadas por otras líneas. [14] [15]

### 4. Copia, renombra y observa permisos

```sh
cp nombres.txt copia.txt
mv copia.txt respaldo.txt
chmod 600 respaldo.txt
ls -l respaldo.txt
```

La copia conserva otro archivo; el cambio de nombre identifica su nuevo destino. Los permisos ordinarios de `respaldo.txt` deben verse como `rw-------`. Si `id` muestra que trabajas como `root`, no uses una lectura exitosa como prueba de que esos permisos están mal: una identidad privilegiada puede eludir restricciones ordinarias. Este laboratorio no representa una prueba completa entre varios usuarios. [8] [15] [16]

### 5. Observa una ejecución en segundo plano

```sh
sleep 30 &
pid=$!
ps
kill "$pid"
```

`&` permite que la shell siga aceptando órdenes. `$!` recoge el identificador del último proceso lanzado en segundo plano. `ps` muestra una instantánea de procesos; `kill` envía una señal al proceso elegido. Ejecuta estas líneas seguidas: si transcurren treinta segundos, `sleep` ya habrá terminado. No copies identificadores de otro ejemplo ni termines procesos del sistema. [14] [15] [16]

### 6. Termina sin borrados amplios

```sh
rm respaldo.txt
cat nombres.txt
```

Sólo se elimina la copia nombrada; el archivo original sigue disponible durante esta sesión. Si deseas dejar vacío tu directorio, elimina también `nombres.txt`, sal con `cd /tmp` y usa `rmdir recorrido-computo`. `rmdir` rechaza directorios con contenido. Evita órdenes recursivas de borrado para este ejercicio. Reiniciar el laboratorio elimina de todos modos los archivos, porque no hay persistencia. [15] [16]

## Glosario breve

**Compilador:** programa que traduce código fuente a otra representación; puede producir código objeto y realizar comprobaciones o transformaciones. [7]

**Enlazador:** herramienta que resuelve referencias entre partes traducidas y bibliotecas para formar el programa utilizable. [7]

**Proceso:** ejecución de un programa con estado y recursos asociados. [8]

**Núcleo:** componente que proporciona servicios básicos y controla recursos del sistema. [8] [10]

**Tiempo compartido:** organización de la ejecución para permitir trabajo interactivo de varios usuarios sobre una computadora. [6]

**Memoria virtual:** modelo de direcciones que, con la MMU, se traduce a memoria física y permite protección y compartición controlada. [13]

**Shell:** intérprete de órdenes y lenguaje para combinar programas. [14]

**Tubería:** canal que conecta la salida de un programa con la entrada de otro. [8] [14]

**Software libre:** software que concede las cuatro libertades de uso, estudio y modificación, copia y redistribución de versiones modificadas. [11]

**Distribución:** conjunto organizado del núcleo y otros componentes que proporciona un sistema utilizable. [10]

## Actividades con respuestas

### 1. Separa tres hitos

¿Por qué no conviene decir que COBOL, Unix y GNU «nacieron» en el momento de publicarse cada documento citado?

**Respuesta:** COBOL tuvo diseño colectivo en 1959 y una prueba de portabilidad en 1960. Unix existía hacia 1969 y su artículo es de 1974. GNU fue anunciado en 1983 y comenzó a desarrollarse en 1984. Diseño, demostración, anuncio y publicación describen acontecimientos diferentes. [3] [4] [8] [9]

### 2. Predice una redirección

Después de crear `nombres.txt` en el paso 2, ¿qué ocurriría con `printf 'C\n' > nombres.txt`? ¿Y con la misma orden usando `>>`?

**Respuesta:** `>` vaciaría el contenido anterior y dejaría una línea con C. `>>` conservaría las tres líneas originales y añadiría una cuarta. La shell realiza la redirección; `printf` produce el texto. [14]

### 3. Distingue programa y proceso

Si lanzas `sleep 30 &` dos veces seguidas, ¿has creado dos programas distintos? ¿Qué relación tiene esto con la memoria virtual?

**Respuesta:** Has iniciado dos ejecuciones del mismo programa, con identidades y estados propios. La memoria virtual permite organizar y proteger las direcciones usadas por procesos; también puede permitir compartir páginas de forma controlada. No exige duplicar físicamente cada parte del programa. [8] [13] [14]

### 4. Evalúa libertad y conservación

Un programa se ofrece sin coste y deja ver su código, pero prohíbe distribuir versiones modificadas. ¿Es libre según la definición estudiada? ¿Un archivo que escribes en el laboratorio queda guardado para la próxima visita?

**Respuesta:** El programa carece de una de las cuatro libertades, por lo que no cumple la definición de software libre. El archivo del laboratorio tampoco queda conservado: la sesión carece de persistencia entre visitas. Precio, licencia y duración de los datos son cuestiones independientes. [11] [16]

## Referencias

[1]: https://cacm.acm.org/blogcacm/did-grace-hopper-create-the-first-compiler/ "ACM — Did Grace Hopper Create the First Compiler?"
[2]: https://www.ibm.com/history/fortran "IBM — Fortran"
[3]: https://americanhistory.si.edu/explore/exhibitions/artifact-walls-cobol "Smithsonian National Museum of American History — COBOL"
[4]: https://www.ibm.com/think/topics/cobol "IBM — What is COBOL?"
[5]: https://web.eecs.umich.edu/~bchandra/courses/papers/Naure_Algol60.pdf "ACM y University of Michigan — Revised Report on the Algorithmic Language ALGOL 60"
[6]: https://people.csail.mit.edu/saltzer/Multics/CTSS-Documents/CTSS_50th_anniversary_web_03.pdf "IEEE Computer Society y MIT — Compatible Time-Sharing System Fiftieth Anniversary Commemorative Overview"
[7]: https://www.nokia.com/bell-labs/about/dennis-m-ritchie/chist.html "Dennis M. Ritchie y Bell Labs — The Development of the C Language"
[8]: https://dsf.berkeley.edu/cs262/unix.pdf "Dennis M. Ritchie y Ken Thompson — The UNIX Time-Sharing System"
[9]: https://www.gnu.org/gnu/initial-announcement.en.html "GNU Project — Initial Announcement"
[10]: https://www.gnu.org/gnu/gnu-history.en.html "GNU Project — Overview of the GNU System"
[11]: https://www.gnu.org/philosophy/free-sw.en.html "GNU Project y Free Software Foundation — What is Free Software?"
[12]: https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/tag/?h=v6.18 "Linux kernel — Etiqueta oficial v6.18"
[13]: https://docs.kernel.org/6.18/admin-guide/mm/concepts.html "Linux kernel — Concepts overview de gestión de memoria en Linux 6.18"
[14]: https://www.gnu.org/software/bash/manual/bash.html "GNU Project — Bash Reference Manual"
[15]: https://www.gnu.org/software/coreutils/manual/coreutils.html "GNU Project — GNU Coreutils Manual"
[16]: https://lab.computo.org/linux/ "computo.org — Laboratorio Linux real en el navegador"
