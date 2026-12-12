# Bases de datos: modelos, consultas y transacciones

Autor: Manus AI para computo.org · Edición del 12 de diciembre de 2026 · Redacción original en español. Los ejemplos, las tablas docentes y el esquema de biblioteca son propios. Las fuentes enlazadas conservan sus derechos. Esta lectura no instala una base de datos en el portal ni incorpora un servicio de ejecución de SQL.

Una base de datos permite conservar hechos relacionados y consultarlos desde distintos programas. Su dificultad aparece cuando esos programas deben compartir información, corregirla sin contradicciones y seguir trabajando después de un fallo. La historia de las bases de datos trata de esas garantías tanto como de la capacidad de guardar registros. El modelo relacional de Edgar F. Codd propuso separar el significado de los datos de los caminos físicos usados para encontrarlos. [1] [3]

Una biblioteca pequeña servirá como ejemplo. Queremos distinguir una obra de sus ejemplares físicos y registrar los préstamos de cada ejemplar. Si esa distinción se pierde, una consulta puede contar libros que no existen o dar por disponible un ejemplar todavía prestado. El diseño de las tablas y la interpretación de una pregunta forman parte del mismo problema.

## 1. Del archivo de una aplicación a los datos compartidos

En los sistemas de procesamiento por lotes, una aplicación podía leer secuencialmente un archivo maestro y producir una versión actualizada. Otra aplicación mantenía su propio archivo, quizá con los mismos nombres o números de producto. Esa organización funcionaba para tareas previstas, pero multiplicaba las copias que había que mantener de acuerdo. La aparición del acceso directo a disco amplió las posibilidades de compartir y consultar los registros. [1]

Un sistema gestor de bases de datos, o SGBD, añade una capa entre las aplicaciones y la representación almacenada. Puede controlar acceso, consultas, cambios concurrentes y recuperación. La base de datos es el conjunto organizado de datos; el gestor es el software que los administra. Una consulta SQL es una petición que recibe ese gestor. Ninguno de esos tres conceptos equivale al disco donde terminan guardándose los archivos. [1]

Supongamos que el catálogo, la circulación y la contabilidad de una biblioteca mantienen por separado el título de una obra. Una corrección ortográfica exige encontrar todas las copias. Con un catálogo compartido, el título puede mantenerse en un lugar lógico y relacionarse con los registros que lo necesitan. Hace falta decidir quién puede modificarlo y qué ocurrirá mientras otras personas lo leen.

Centralizar una definición tampoco exige concentrar todos los bytes en una sola máquina. Un gestor distribuido puede repartir físicamente los datos y ofrecer una interfaz común. Esa posibilidad posterior conserva la pregunta inicial: qué hechos comparten las aplicaciones y qué compromisos establece el sistema sobre ellos. [1] [17]

## 2. Jerarquías, redes e IMS en el programa Apollo

Las primeras soluciones de gestión compartida no tenían todas la forma de tablas relacionadas. IMS organizó información mediante una estructura jerárquica de registros padre e hijo. El Integrated Data Store, asociado al trabajo de Charles Bachman, permitió conexiones más generales. En estos modelos, los programas recorrían caminos definidos entre registros para llegar a la información. [1]

La jerarquía puede encajar bien con una estructura de componentes. Una pieza pertenece a un conjunto, que a su vez forma parte de otro. Los problemas aparecen cuando una aplicación necesita recorrer esa información desde una perspectiva distinta. Un informe por proveedor quizá no siga el mismo camino que un informe por ensamblaje. La organización del acceso condiciona la programación de las preguntas. [1] [3]

IMS tiene una relación concreta con la historia espacial. IBM, Rockwell y Caterpillar participaron en el sistema que ayudó a gestionar listas de materiales y cambios de ingeniería del programa Apollo. Su antecedente ICS/DL/I mostró un mensaje de disponibilidad el 14 de agosto de 1968 en Downey, California. Se trataba de gestión de información en tierra, no del programa de guiado que ejecutaba el AGC dentro de la nave. [2]

Bachman recibió el Premio Turing de 1973 por su trabajo en sistemas de bases de datos. Su conferencia sobre el programador como navegante explica la perspectiva de moverse por un espacio de registros y conexiones. Los informes del grupo DBTG de CODASYL, publicados en versiones preliminar y final entre 1969 y 1971, buscaron normalizar interfaces de esa tradición. [1]

Estos sistemas no desaparecieron simplemente al publicarse el modelo relacional. Las aplicaciones existentes, sus operaciones y sus exigencias de rendimiento mantuvieron otras arquitecturas en uso. La historia es una convivencia de diseños y migraciones, además de una sucesión de propuestas. [1] [2]

## 3. Codd y la independencia de los datos

En junio de 1970, Codd publicó *A Relational Model of Data for Large Shared Data Banks*. Su preocupación era que las aplicaciones dependieran demasiado del orden de almacenamiento, de los índices o de los caminos de acceso. Cambiar uno de esos elementos podía exigir reescribir programas que sólo pretendían consultar hechos. [3]

La propuesta relacional permite expresar la información mediante relaciones entre valores. Una relación matemática es un conjunto de tuplas definidas sobre dominios. Una tupla reúne valores que forman una afirmación; un dominio delimita los valores admisibles de una posición. En la presentación habitual, las tuplas se muestran como filas y los atributos como columnas. [3]

El orden visual de las filas no define el significado de una relación. Una obra sigue siendo la misma aunque el gestor la encuentre por un índice o mediante un recorrido completo. La identidad se expresa mediante valores y claves. El usuario puede solicitar una combinación de información sin programar una cadena concreta de punteros almacenados. [3]

Esa independencia es una separación entre niveles. En el nivel lógico hablamos de obras, ejemplares y préstamos. En el físico aparecen páginas, índices, archivos y cachés. Cambiar un índice debería conservar la respuesta lógica de una consulta correcta, aunque cambie su tiempo de ejecución. Una reorganización física no debería alterar qué préstamo pertenece a qué ejemplar. [3] [10]

SQL adoptó ideas relacionales, pero tiene características propias. Puede conservar filas duplicadas en un resultado y representar valores ausentes mediante `NULL`. Por eso conviene distinguir el modelo matemático de las reglas del lenguaje que utilizamos para implementarlo. La diferencia afecta a conteos, comparaciones y resultados, no sólo a la terminología. [1]

## 4. System R, INGRES y las personas que hicieron viable la propuesta

El modelo tenía que demostrar que una consulta declarativa podía ejecutarse con eficiencia. System R, iniciado en IBM en 1973, investigó esa viabilidad. En Berkeley, INGRES desarrolló otra ruta experimental bajo la dirección de Michael Stonebraker y Eugene Wong. Ambos proyectos publicaron resultados que otros equipos pudieron estudiar. INGRES también distribuyó su implementación a universidades y laboratorios. [1] [4]

Donald Chamberlin y Raymond Boyce diseñaron SEQUEL, presentado en 1974. Buscaban expresar consultas con una sintaxis reconocible para personas sin formación de programador. La evolución del lenguaje amplió las operaciones de definición y modificación. En 1977, el nombre se acortó a SQL. Su utilización terminó siendo especialmente importante dentro de programas escritos por profesionales. [1]

Patricia Selinger lideró el trabajo de optimización basada en costes en System R. El optimizador compara alternativas de ejecución y estima cuáles consumen menos recursos. El resultado práctico es que una petición de alto nivel puede transformarse en un plan que el usuario no tuvo que escribir. Raymond Lorie contribuyó a la preparación y conservación de planes para uso posterior. [1] [4]

Phyllis Reisner estudió experimentalmente la facilidad de aprendizaje de SEQUEL. Su aportación conecta bases de datos e interacción humana: la sintaxis también debía someterse a pruebas con usuarios. Jim Gray, entre otros integrantes de System R, trabajó en problemas que hicieron posible el procesamiento transaccional. Los avances requirieron lenguaje, almacenamiento, concurrencia y evaluación, además del modelo formal. [1]

La normalización institucional ayudó a sostener la difusión de SQL. ANSI aprobó su primer estándar en 1986; la adopción internacional llegó en 1987. Los comités y las pruebas de conformidad establecieron un punto de comparación entre implementaciones. El lenguaje siguió creciendo y tuvo una nueva edición en 2023. Los dialectos de los gestores mantienen diferencias concretas. [1]

## 5. Del prototipo universitario al motor dentro de una aplicación

Los años ochenta extendieron las bases relacionales hacia productos comerciales y organizaciones de tamaños distintos. Oracle publicó una implementación comercial de SQL en 1979. SQL/DS e INGRES tuvieron lanzamientos comerciales en 1981. DB2 comenzó su distribución en 1983. Estas fechas corresponden a productos específicos; no son la fecha de invención de la base de datos ni del modelo relacional. [1] [4]

La línea de Berkeley continuó con POSTGRES, cuya implementación comenzó en 1986. Andrew Yu y Jolly Chen incorporaron un intérprete SQL en 1994. La distribución Postgres95 fue seguida por el nombre PostgreSQL, elegido en 1996. Esta trayectoria enlaza investigación sobre tipos extensibles con mantenimiento comunitario de software. [5]

SQLite, publicado inicialmente en 2000 por Richard Hipp, ilustra otra organización técnica. Es una biblioteca que se integra en el proceso de la aplicación, en lugar de exigir un servidor separado. Una base embebida puede ofrecer SQL y transacciones sin que haya un servicio de red escuchando peticiones. El lenguaje y la arquitectura de despliegue son decisiones diferentes. [1]

Las prácticas de este capítulo usan SQLite en memoria. Así pueden ejecutarse sin crear un servidor ni tocar registros reales. Los ejemplos seleccionan un subconjunto pequeño de SQL y señalan las particularidades de SQLite. Las explicaciones de aislamiento de PostgreSQL se presentan por separado, porque su comportamiento concurrente no se deduce de ejecutar estos ejercicios. [7] [12]

## 6. Diseñar una biblioteca: obra, ejemplar y préstamo

Una obra es una entrada del catálogo de nuestro ejemplo. Un ejemplar es una copia física identificable. Un préstamo es un episodio que afecta a un ejemplar. Dos copias de una misma obra pueden estar en situaciones distintas. Un ejemplar puede acumular muchos préstamos a lo largo del tiempo.

El esquema usa tres tablas. `obras` conserva el título. `ejemplares` referencia la obra y tiene una signatura única. `prestamos` referencia el ejemplar y conserva salida y devolución. Todos los títulos y movimientos son ficticios. Omitimos personas, multas y reservas para concentrarnos en las relaciones.

![Tres tablas relacionadas de una biblioteca: obras se identifica por obra_id; ejemplares tiene su propia clave y referencia una obra; prestamos identifica cada episodio y referencia un ejemplar. Cada obra admite cero o muchos ejemplares, y cada ejemplar cero o muchos préstamos históricos.](../assets/img/esquema-biblioteca-relacional.webp)

*Figura 1. Esquema relacional original y determinista. Las claves externas enlazan valores, no direcciones físicas de memoria. Cada ejemplar pertenece a una obra; cada préstamo corresponde a un ejemplar. Las cardinalidades describen todos los préstamos históricos. La regla adicional de un solo préstamo abierto se establece en el SQL. [3] [6] [18]*

Una **clave candidata** identifica una fila sin necesitar atributos superfluos. El diseño elige una de ellas como **clave primaria**. Una clave puede estar formada por varias columnas. Una **clave externa** exige que el valor referenciado exista en una clave admisible de la tabla de destino, salvo los casos de ausencia que permita el esquema. [3] [6]

Nuestro `obra_id` es una identidad del catálogo, no el número de una posición de almacenamiento. La signatura identifica un ejemplar según la regla de esta biblioteca ficticia. El título no es una buena clave: dos obras pueden compartirlo y una corrección no debería cambiar las referencias que las identifican.

Una clave externa nullable permite que falte la referencia. Por eso las referencias obligatorias del ejemplo también llevan `NOT NULL`. La existencia de una clave externa no expresa por sí sola todas las reglas de la biblioteca. Tampoco dice si un registro es históricamente verdadero: sólo comprueba la relación declarada entre valores. [6] [7]

## 7. Normalizar para evitar cambios contradictorios

Imaginemos una tabla que repite título, signatura y fechas por cada préstamo. Si un ejemplar se ha prestado muchas veces, su título aparece muchas veces. Corregir una sola fila deja versiones distintas. Eliminar el último préstamo podría eliminar también la única información que teníamos de una obra. Registrar una obra nueva sería incómodo si todavía no hay un préstamo que completar.

Son anomalías de actualización, borrado e inserción. La separación de hechos reduce esa dependencia accidental. El título depende de la obra; la signatura pertenece al ejemplar; las fechas describen el episodio. La normalización estudia dependencias y descomposiciones que permitan representar esas relaciones sin redundancias problemáticas. El artículo de Codd de 1970 introdujo una normalización de grupos repetidos dentro de su propuesta relacional. [3]

En el ejemplo simplificado, conocer `ejemplar_id` determina a qué obra pertenece y cuál es su signatura. Conocer `prestamo_id` determina el ejemplar y las fechas del episodio. El título se consulta a través de la obra, en lugar de copiarse a cada movimiento. Son reglas que hemos elegido para el dominio docente.

La descomposición debe permitir reconstruir los hechos mediante uniones correctas. Separar columnas arbitrariamente puede perder información o producir combinaciones que nunca existieron. Antes de dividir una tabla hay que identificar sus claves y dependencias. Una tabla pequeña no está bien diseñada sólo por tener pocas columnas. [3]

También hay redundancias deliberadas, como una copia de lectura para un informe costoso. En ese caso se necesita una política de actualización y un significado para su posible retraso. La decisión cambia del modelo lógico de referencia a una representación derivada para una carga concreta. El coste de mantener esa copia forma parte del diseño. [1] [10]

## 8. Crear el esquema y sus restricciones en SQLite

Los bloques SQL están identificados para que las pruebas editoriales puedan extraerlos. Se ejecutan en el orden explicado. En una consola SQLite se puede abrir una sesión temporal con `sqlite3 :memory:` y pegar el esquema y los datos. Cerrar esa sesión descarta la base. El módulo de pruebas del proyecto usa también una conexión `:memory:`.

La instrucción `PRAGMA foreign_keys = ON` es específica de SQLite. Se establece por conexión y fuera de una transacción abierta. La consulta `PRAGMA foreign_keys` debe devolver `1`. Declarar las relaciones sin activar su aplicación no basta en las configuraciones que las dejan deshabilitadas por defecto. [7]

```sql
-- bloque: esquema
PRAGMA foreign_keys = ON;

CREATE TABLE obras (
    obra_id INTEGER PRIMARY KEY NOT NULL,
    titulo TEXT NOT NULL
);

CREATE TABLE ejemplares (
    ejemplar_id INTEGER PRIMARY KEY NOT NULL,
    obra_id INTEGER NOT NULL REFERENCES obras(obra_id),
    signatura TEXT NOT NULL UNIQUE
);

CREATE TABLE prestamos (
    prestamo_id INTEGER PRIMARY KEY NOT NULL,
    ejemplar_id INTEGER NOT NULL REFERENCES ejemplares(ejemplar_id),
    salida TEXT NOT NULL,
    devolucion TEXT
);

CREATE UNIQUE INDEX un_prestamo_abierto
ON prestamos(ejemplar_id)
WHERE devolucion IS NULL;
```

El índice único parcial incluye sólo los préstamos cuya devolución es `NULL`. Impide que un mismo ejemplar tenga dos préstamos abiertos. Conserva la posibilidad de muchos episodios ya cerrados. SQLite admite índices parciales desde la versión 3.8.0 de 2013. Es una característica que debe comprobarse al trasladar el esquema a otro gestor. [18]

Las fechas son texto con formato uniforme en estos datos de práctica. El esquema no valida el calendario ni impide una devolución anterior a la salida. Un sistema real necesita definir esas reglas y su tratamiento de zonas horarias, correcciones y operaciones administrativas. Aquí estudiamos claves, ausencia y transacciones sin fingir un sistema bibliotecario completo.

```sql
-- bloque: datos
BEGIN;
INSERT INTO obras(obra_id, titulo) VALUES
    (1, 'Maquinas y memoria'),
    (2, 'Redes compartidas'),
    (3, 'Archivo sin ejemplares');

INSERT INTO ejemplares(ejemplar_id, obra_id, signatura) VALUES
    (101, 1, 'A-01'),
    (102, 1, 'A-02'),
    (201, 2, 'B-01');

INSERT INTO prestamos(prestamo_id, ejemplar_id, salida, devolucion) VALUES
    (1, 101, '2026-10-01', NULL),
    (2, 102, '2026-10-02', '2026-10-09'),
    (3, 201, '2026-10-03', NULL);
COMMIT;
```

La tercera obra existe aunque no tenga ejemplares. Esa situación permite probar que el catálogo no depende de haber comprado una copia ni de haberla prestado. El ejemplar 102 tiene un préstamo devuelto; los ejemplares 101 y 201 tienen préstamos abiertos.

## 9. Consultar relaciones sin programar el recorrido físico

Una consulta declarativa describe las filas deseadas y sus relaciones. El gestor decide cómo ejecutar la petición. Para listar préstamos abiertos, combinamos las tres tablas por sus claves y filtramos la devolución ausente. Los alias `p`, `e` y `o` acortan las referencias a columnas. [1] [8]

```sql
-- bloque: abiertos
SELECT p.prestamo_id, e.signatura, o.titulo
FROM prestamos AS p
JOIN ejemplares AS e ON e.ejemplar_id = p.ejemplar_id
JOIN obras AS o ON o.obra_id = e.obra_id
WHERE p.devolucion IS NULL
ORDER BY p.prestamo_id;
```

El resultado inicial contiene el préstamo 1, con signatura `A-01`, y el préstamo 3, con signatura `B-01`. La unión relaciona cada movimiento con un ejemplar y ese ejemplar con una obra. Una condición de unión omitida puede multiplicar combinaciones sin expresar ninguna relación real. [8]

`ORDER BY` hace explícito el orden de presentación. Sin esa cláusula, el orden devuelto por SQLite no está definido. Que una prueba pequeña parezca salir por clave primaria no convierte ese comportamiento observado en un contrato. Incluso con ordenación, conviene resolver empates si necesitamos una secuencia totalmente determinada. [8]

La unión también explica los duplicados. Si consultamos los títulos desde `ejemplares`, la primera obra aparece dos veces porque tiene dos copias. Eso puede ser exactamente lo pedido. `DISTINCT` elimina filas de resultado duplicadas cuando queremos títulos distintos. Añadirlo por costumbre puede esconder un error de multiplicación y también eliminar repeticiones con significado. [1] [8]

```sql
-- bloque: titulos_por_ejemplar
SELECT o.titulo
FROM obras AS o
JOIN ejemplares AS e ON e.obra_id = o.obra_id
ORDER BY o.obra_id, e.ejemplar_id;
```

## 10. NULL, COUNT y los catálogos sin movimientos

`NULL` representa una ausencia según la convención del esquema. En esta biblioteca significa que todavía no hay devolución registrada. En otros dominios puede significar valor desconocido o no aplicable. Conviene documentar cuál de esas situaciones se está representando. Si varias ausencias tienen efectos distintos, una sola marca puede ser insuficiente. [1]

Se usa `IS NULL` para buscar la ausencia. La comparación ordinaria con `NULL` no produce una igualdad verdadera que pase el filtro `WHERE`. Las filas se conservan cuando ese filtro resulta verdadero; se descartan cuando resulta falso o desconocido. Por eso sustituir `IS NULL` por `= NULL` en nuestra consulta deja un resultado vacío. [8]

`COUNT(*)` cuenta filas. `COUNT(columna)` cuenta las filas donde esa columna no es `NULL`. Sobre los datos iniciales hay tres préstamos y una devolución registrada. El segundo número no expresa cuántos libros hay en la biblioteca ni cuántos préstamos están abiertos. [9]

```sql
-- bloque: contar
SELECT COUNT(*) AS prestamos,
       COUNT(devolucion) AS devoluciones
FROM prestamos;
```

Para conservar las obras sin ejemplares utilizamos `LEFT JOIN`. El resultado incluye la fila de la izquierda aunque no encuentre coincidencia a la derecha. En las columnas de esa parte ausente aparecen valores `NULL`. Después agrupamos por obra y contamos identificadores reales de préstamo. [8] [9]

```sql
-- bloque: resumen
SELECT o.obra_id, o.titulo,
       COUNT(p.prestamo_id) AS prestamos,
       COUNT(p.devolucion) AS devoluciones
FROM obras AS o
LEFT JOIN ejemplares AS e ON e.obra_id = o.obra_id
LEFT JOIN prestamos AS p ON p.ejemplar_id = e.ejemplar_id
GROUP BY o.obra_id, o.titulo
ORDER BY o.obra_id;
```

| Obra | Préstamos registrados | Devoluciones registradas |
| --- | --- | --- |
| Maquinas y memoria | 2 | 1 |
| Redes compartidas | 1 | 0 |
| Archivo sin ejemplares | 0 | 0 |

Usar `COUNT(*)` en esa última consulta contaría la fila conservada por la unión externa para la tercera obra. No sería el número de préstamos. Mover filtros de la condición `ON` a `WHERE` también puede eliminar las filas sin coincidencia que queríamos conservar. Las uniones externas requieren leer la pregunta con cuidado. [8] [9]

Para localizar ejemplares disponibles buscamos aquellos para los que no existe un préstamo abierto. Un ejemplar con un préstamo antiguo devuelto sigue siendo elegible. El resultado inicial es `A-02`.

```sql
-- bloque: disponibles
SELECT e.ejemplar_id, e.signatura
FROM ejemplares AS e
WHERE NOT EXISTS (
    SELECT 1
    FROM prestamos AS p
    WHERE p.ejemplar_id = e.ejemplar_id
      AND p.devolucion IS NULL
)
ORDER BY e.ejemplar_id;
```

## 11. Índices, estadísticas y planes de ejecución

Un índice mantiene una estructura auxiliar para localizar determinadas filas sin recorrer siempre toda la tabla. Puede beneficiar búsquedas selectivas, uniones y algunas ordenaciones. También consume espacio y trabajo de mantenimiento. Insertar, modificar o borrar datos puede exigir actualizarlo. [10]

La independencia de datos permite añadir un índice sin cambiar la pregunta de la consulta. El gestor puede usarlo o decidir que un recorrido completo es más conveniente. Para una tabla diminuta, leer todo puede costar menos que consultar una estructura auxiliar. Las estadísticas ayudan a estimar cuántas filas se esperan y a comparar alternativas. [3] [10]

```sql
-- bloque: indices
CREATE INDEX ejemplares_por_obra ON ejemplares(obra_id);
CREATE INDEX prestamos_por_ejemplar ON prestamos(ejemplar_id);
```

El primer índice puede ayudar a encontrar los ejemplares de una obra. El segundo incluye préstamos abiertos y cerrados, a diferencia del índice parcial del esquema. Son estructuras que sirven a preguntas distintas. El hecho de declarar una clave externa no debe confundirse con haber diseñado todos los índices útiles de la tabla que referencia. [7] [10] [18]

En SQLite, `EXPLAIN QUERY PLAN` permite observar el plan elegido para una consulta. El texto concreto depende de la versión, de los datos y de los índices disponibles. Las pruebas del capítulo comprueban que la consulta puede planificarse, no una cadena de salida que pretenda servir para todos los equipos.

```sql
-- bloque: plan
EXPLAIN QUERY PLAN
SELECT prestamo_id
FROM prestamos
WHERE ejemplar_id = 101
ORDER BY prestamo_id;
```

El optimizador no adivina el propósito humano del informe. Una consulta equivocada puede ejecutarse muy deprisa. La labor del diseño es conservar el significado; la del plan es encontrar un procedimiento para producir el resultado definido por la consulta. El trabajo de Selinger y su equipo hizo operativa esa separación en la historia relacional. [1] [4]

## 12. Transacciones: cancelar o confirmar un cambio completo

Una transacción agrupa operaciones que deben tratarse como una unidad. `BEGIN` abre el bloque explícito. `COMMIT` solicita confirmarlo. `ROLLBACK` cancela los cambios todavía no confirmados de ese bloque. Las bibliotecas cliente pueden introducir transacciones implícitas, así que el programa debe conocer el comportamiento de su conexión. [11]

Podemos registrar por error la devolución del préstamo 1 y cancelar antes de confirmar. Tras el siguiente bloque, ese préstamo sigue abierto.

```sql
-- bloque: cancelar
BEGIN;
UPDATE prestamos
SET devolucion = '2026-10-12'
WHERE prestamo_id = 1;
ROLLBACK;
```

Ahora registramos y confirmamos la devolución. Después del bloque, el préstamo 1 tiene fecha de devolución y `A-01` vuelve a aparecer entre los ejemplares disponibles.

```sql
-- bloque: confirmar
BEGIN;
UPDATE prestamos
SET devolucion = '2026-10-12'
WHERE prestamo_id = 1;
COMMIT;
```

En una aplicación real hay que comprobar que el cambio afectó al registro esperado. Una instrucción válida que no encuentra filas puede terminar sin haber realizado la operación de negocio. Confirmar una transacción no transforma una selección equivocada en una devolución correcta.

Las propiedades conocidas como ACID reúnen objetivos distintos del procesamiento transaccional. Su aplicación concreta depende de las garantías y la configuración del gestor. [1] [11] [12] [13]

| Propiedad | Qué expresa | Pregunta en la biblioteca |
| --- | --- | --- |
| Atomicidad | El efecto del bloque confirmado es una unidad; si se aborta, sus cambios no quedan aplicados parcialmente. | ¿Se registró completa la operación o se canceló? |
| Consistencia | Las operaciones preservan las reglas de integridad definidas. | ¿Las referencias y las restricciones siguen siendo válidas? |
| Aislamiento | Controla la interacción entre transacciones concurrentes. | ¿Qué ocurre si dos puestos intentan prestar la misma copia? |
| Durabilidad | Los cambios confirmados sobreviven a los fallos cubiertos por el sistema y su configuración. | ¿Puede recuperarse el registro después de un reinicio? |

La consistencia aquí se refiere a las reglas del estado de la base. Más adelante, «consistencia de réplicas» hablará de lo que observan distintos lectores en un sistema distribuido. Comparten una palabra, pero requieren especificaciones diferentes. [12] [17]

## 13. Concurrencia: dos puestos frente al mismo ejemplar

Dos puestos pueden consultar a la vez que un ejemplar está disponible. Si ambos insertan un préstamo sin una protección efectiva, la comprobación previa de cada programa no basta. Entre leer y escribir puede haber actuado otro programa. El índice único parcial del ejemplo convierte la exclusividad de los préstamos abiertos en una regla que aplica SQLite. [18]

El aislamiento regula qué cambios ve cada transacción y qué combinaciones se permiten. Una lectura sucia observa cambios aún no confirmados de otra transacción. Una lectura no repetible obtiene otro valor al volver a leer una fila. Un fantasma aparece cuando cambia el conjunto que cumple una condición. También hay anomalías cuya ejecución conjunta no corresponde a ningún orden secuencial de las transacciones. [12]

El nivel serializable exige que el efecto de las transacciones confirmadas equivalga a algún orden de ejecución de una en una. El gestor puede ejecutar trabajo concurrente y abortar una transacción si detecta un conflicto incompatible con esa garantía. La aplicación debe poder reintentar el bloque completo cuando el sistema lo exige. [12]

PostgreSQL ofrece un ejemplo concreto de diferencias entre niveles. En `Read Committed`, dos consultas sucesivas de una misma transacción pueden ver confirmaciones ajenas distintas. Su `Repeatable Read` mantiene una instantánea estable, pero todavía puede permitir anomalías de serialización. Su nivel `Serializable` añade detección para impedirlas entre transacciones que se confirman con ese nivel. [12]

No se debe trasladar esa descripción literalmente a SQLite ni a cualquier producto que utilice nombres parecidos. Bloqueos, versiones múltiples y detección de conflictos son mecanismos de implementación. Para diseñar una regla concurrente hay que conocer las garantías del motor elegido, las restricciones declaradas y el protocolo de reintento. [7] [12]

## 14. Registro anticipado y recuperación después de un fallo

Un gestor modifica datos en memoria antes de que todas las páginas nuevas lleguen al almacenamiento persistente. Si se interrumpe el proceso, necesita distinguir lo confirmado de lo incompleto. Un registro de recuperación conserva información que permite reconstruir un estado válido según el mecanismo del gestor. [13]

La regla de *write-ahead logging*, o WAL, exige hacer durable el registro pertinente antes de escribir las páginas de datos modificadas que dependen de él. Así puede rehacerse un cambio confirmado que todavía no había llegado a su página final. Confirmar una transacción no exige volcar inmediatamente cada archivo de tabla afectado. [13]

ARIES, publicado en 1992 por C. Mohan, Don Haderle, Bruce Lindsay, Hamid Pirahesh y Peter Schwarz, documentó un método de recuperación con registro anticipado, bloqueos de granularidad fina y cancelaciones parciales. Su título refleja la combinación de recuperación y concurrencia que investigaban los motores transaccionales. [14]

El WAL de un gestor no debe confundirse con el diario del sistema de archivos ni con un listado de actividades para el usuario. Sus registros tienen una función de recuperación específica. Las copias físicas y los registros archivados pueden combinarse para restaurar una base a un momento cubierto por ese historial. Hace falta conservar ambos en condiciones compatibles. [13]

La práctica `:memory:` de este capítulo sólo prueba cambios y cancelaciones dentro de un proceso vivo. No demuestra durabilidad tras pérdida de energía: al cerrar la conexión se descartan los datos. Las pruebas no simulan fallos eléctricos ni escriben discos de visitantes. El mecanismo físico de conservación se desarrolla en el [capítulo de memoria y almacenamiento](../historia/articulos/memoria-almacenamiento-jerarquias.html).

## 15. Distribuir datos: particionar y replicar

Particionar significa repartir conjuntos de datos entre unidades de almacenamiento o nodos. Replicar significa conservar varias copias. Un sistema puede hacer ambas cosas: dividir una tabla en rangos y mantener réplicas de cada rango. Son respuestas a necesidades distintas de capacidad, localidad y continuidad. [15] [17]

La distribución añade comunicación al camino de las operaciones. Los mensajes tardan y pueden no llegar. Una máquina que no responde puede estar averiada o aislada por la red. El sistema debe decidir cuándo puede contestar, qué versiones admite y qué sucede al reencontrar copias que evolucionaron por separado. [16] [17]

En 2006, el artículo de Bigtable describió un mapa ordenado, distribuido y persistente, indexado por fila, columna y marca temporal. Los rangos de filas se dividían en unidades llamadas *tablets*. Elegir las claves influía en la localidad de acceso. Su modelo no era una implementación completa del modelo relacional. [15]

La versión descrita en ese artículo ofrecía operaciones atómicas sobre una fila, pero no transacciones generales entre distintas claves de fila. Esa elección simplificaba unas cargas y trasladaba trabajo a las aplicaciones que necesitaban coordinar más información. La fecha importa: estamos describiendo el diseño publicado, no enumerando las funciones de un servicio actual. [15]

El artículo de Dynamo de 2007 estudió otra combinación. Buscaba mantener disponible un almacén clave–valor para servicios de Amazon. Las versiones podían divergir y requerir reconciliación. Los relojes vectoriales ayudaban a identificar relaciones causales; algunas decisiones de combinación dependían del significado de los datos de la aplicación. [16]

La convergencia eventual necesita que las actualizaciones se propaguen y que los conflictos se resuelvan según reglas. No establece por sí sola un plazo universal de actualización. Tampoco decide si fusionar dos carritos de compra es la política apropiada para dos reservas de un único ejemplar. La regla del negocio determina qué divergencias son admisibles. [16]

## 16. Spanner y las garantías de tiempo en un sistema global

El artículo de Spanner de 2012 combinó particionamiento, replicación síncrona y transacciones distribuidas. Presentó tablas con esquema y un lenguaje de consultas basado en SQL. El objetivo incluía ofrecer transacciones con consistencia externa a través de centros de datos. [17]

La consistencia externa añade una relación con el tiempo observable. Si una transacción termina antes de que otra comience, su orden debe respetarse en la serialización. Mantener ese orden entre máquinas requiere coordinar decisiones, no simplemente asignar a cada escritura la hora local de un ordenador. [17]

TrueTime expone un intervalo de incertidumbre del reloj. Spanner utiliza esa información junto con sus protocolos para ordenar confirmaciones. Cuando la incertidumbre aumenta, el sistema puede tener que esperar más. Los relojes tienen un error acotado que el algoritmo considera; no son una fuente de tiempo infinitamente precisa. [17]

La replicación mediante Paxos y la coordinación de transacciones entre grupos cumplen funciones distintas en el diseño publicado. El acuerdo de las réplicas mantiene decisiones compartidas dentro de un grupo. Una transacción que abarca grupos necesita coordinar su confirmación. El artículo describe el uso de confirmación en dos fases sobre esa infraestructura replicada. [17]

Estos trabajos permiten comparar compromisos sin declarar un ganador universal. Bigtable destacó un modelo de acceso ordenado y localidad. Dynamo priorizó disponibilidad y tratamiento de versiones divergentes. Spanner combinó distribución global con garantías transaccionales más fuertes. Son diseños publicados para cargas concretas, no tres peldaños que vuelvan inútil al anterior. [15] [16] [17]

## 17. El modelo de información también decide qué se puede saber

Un esquema selecciona hechos y deja otros fuera. Nuestra biblioteca conoce obras y movimientos, pero no sabe quién tiene un ejemplar. Esa omisión protege la sencillez del ejercicio y limita las preguntas que puede contestar. Añadir una persona exigiría definir identidad, acceso y conservación de esa información; no basta con añadir una columna de texto.

La calidad de un dato también depende de su procedencia. Una fecha puede haber sido observada, importada o inferida. Si el sistema sólo conserva el valor final, puede perder la explicación de una corrección. Un catálogo histórico necesita separar lo que afirma una fuente de las decisiones editoriales que lo representan.

El portal computo.org ofrece un ejemplo cercano sin necesitar un motor de base de datos en producción. Sus catálogos JSON relacionan artículos y fuentes; el generador reúne las referencias por URL y produce páginas estáticas. Los modelos de información existen también en archivos y programas. Un SGBD aporta mecanismos adicionales cuando las necesidades de consulta, actualización o concurrencia los requieren.

La continuidad histórica de las bases de datos está en hacer explícitos esos contratos. El modelo define qué entidades y relaciones reconocemos. Las restricciones delimitan estados admisibles. Las transacciones regulan cómo se pasa entre ellos. Los sistemas distribuidos amplían el contrato a máquinas que deben comunicarse y recuperarse de fallos. [3] [6] [11] [17]

## 18. Cronología: de los caminos de acceso a las transacciones distribuidas

| Fecha | Acontecimiento | Contexto documentado |
| --- | --- | --- |
| Década de 1960 | IDS y la gestión compartida de registros | Charles Bachman desarrolla la tradición de acceso navegacional y sistemas integrados. [1] |
| 1968 | ICS/DL/I registra su mensaje READY | El antecedente de IMS gestiona materiales y cambios de ingeniería para Apollo en tierra. [2] |
| 1969–1971 | Informes DBTG de CODASYL | Las versiones preliminar y final buscan normalizar interfaces de bases navegacionales. [1] |
| 1970 | Codd publica el modelo relacional | Relaciones entre valores e independencia frente a detalles de representación. [3] |
| 1973 | Comienzan System R e INGRES | Dos programas de investigación prueban la viabilidad de gestores relacionales. [1] [4] |
| 1974 | Chamberlin y Boyce publican SEQUEL | La consulta declarativa recibe una sintaxis orientada a preguntas. [1] |
| 1976–1977 | SEQUEL 2 y el nombre SQL | El lenguaje amplía operaciones y adopta su denominación abreviada. [1] |
| 1979 | Se comercializa Oracle con SQL | Una implementación lleva las especificaciones publicadas al mercado. [1] |
| 1981 | Productos SQL/DS e INGRES | Distintas líneas de investigación llegan a productos comerciales. [1] |
| 1983 | DB2 comienza a distribuirse | SQL se incorpora a la línea de mainframes MVS de IBM. [1] [4] |
| 1986 | Primer estándar ANSI de SQL | Se establece una interfaz normalizada para implementaciones del lenguaje. [1] |
| 1986 | Comienza la implementación de POSTGRES | Berkeley investiga una nueva línea con capacidades extensibles. [5] |
| 1987 | SQL se adopta como estándar internacional | La normalización amplía el marco común entre productos. [1] |
| 1992 | Se publica ARIES | Mohan y su equipo documentan recuperación con registro anticipado y cancelaciones parciales. [14] |
| 1994–1996 | De POSTGRES a PostgreSQL | Se incorpora SQL, aparece Postgres95 y se elige el nombre PostgreSQL. [5] |
| 2000 | Primera publicación de SQLite | La biblioteca embebida integra el gestor en el proceso de una aplicación. [1] |
| 2006 | Se publica el diseño de Bigtable | Un mapa ordenado y versionado distribuye rangos de filas. [15] |
| 2007 | Se publica el diseño de Dynamo | Disponibilidad, versiones y reconciliación en un almacén clave–valor. [16] |
| 2009 | SQLite incorpora aplicación de claves externas | La versión 3.6.19 permite su comprobación con activación explícita por conexión. [7] |
| 2012 | Spanner publica su diseño distribuido | Transacciones, replicación síncrona y una API de incertidumbre temporal. [17] |
| 2013 | SQLite incorpora índices parciales | La versión 3.8.0 permite indexar subconjuntos y aplicar unicidad condicionada. [18] |
| 2023 | Nueva edición del estándar SQL | La normalización continúa décadas después de SEQUEL. [1] |

## 19. Glosario para leer una consulta y sus garantías

| Término | Significado en esta lectura |
| --- | --- |
| SGBD | Software que administra una base de datos y sus operaciones. |
| Esquema | Definición de estructuras y reglas que organizan los datos. |
| Relación | Conjunto matemático de tuplas; fundamento del modelo relacional. |
| Tupla | Combinación de valores que representa un hecho dentro de una relación. |
| Clave primaria | Identificador elegido para las filas de una tabla. |
| Clave externa | Referencia declarada hacia una clave admisible de otra tabla o de la misma. |
| Integridad referencial | Cumplimiento de las referencias declaradas entre registros. |
| Normalización | Estudio de dependencias y descomposiciones para reducir redundancias problemáticas. |
| JOIN | Operación que combina filas según una relación expresada en la consulta. |
| NULL | Marca de ausencia cuyo significado debe definir el esquema. |
| Índice | Estructura auxiliar de acceso; puede también aplicar una regla de unicidad. |
| Plan | Procedimiento elegido por el gestor para ejecutar una consulta. |
| Transacción | Unidad de operaciones que se confirma o se cancela según las garantías del gestor. |
| Serializable | Garantía de equivalencia a algún orden secuencial de transacciones confirmadas. |
| WAL | Registro anticipado usado en mecanismos de recuperación. |
| Particionamiento | Reparto de subconjuntos de datos entre unidades o nodos. |
| Replicación | Mantenimiento de varias copias coordinadas de datos. |
| Consistencia externa | Orden transaccional que respeta las precedencias temporales observables. |

Las definiciones se apoyan en el modelo de Codd, la documentación de SQL y los artículos de sistemas distribuidos utilizados en el capítulo. [3] [6] [8] [10] [11] [12] [13] [15] [17]

## 20. Actividades: comprobar una pregunta antes de optimizarla

**Seguir una clave.** Partiendo del préstamo 1, identifica qué valor lleva al ejemplar y cuál lleva a la obra. Explica por qué esas referencias siguen teniendo sentido aunque el gestor reorganice sus páginas o añada un índice. Compáralas con un puntero y una dirección en el [capítulo dedicado a C](../historia/articulos/lenguaje-c-historia-practica.html).

**Provocar errores sólo en la base temporal.** Intenta insertar un ejemplar con una obra inexistente. Después prueba una signatura repetida, un título `NULL` y un segundo préstamo abierto del ejemplar 101. Cada instrucción debe ser rechazada por la restricción correspondiente. Haz los intentos antes de la devolución confirmada. No uses bases de datos propias ni de terceros para esta actividad. [6] [7] [18]

**Contar lo que pregunta el informe.** Predice la diferencia entre contar filas, contar devoluciones y contar préstamos en el resumen por obra. Comprueba la tercera obra, que no tiene ejemplares. Explica qué representa la fila conservada por `LEFT JOIN` y por qué no debe convertirse en un préstamo inventado. [8] [9]

**Observar una cancelación.** Ejecuta el bloque `cancelar` y vuelve a listar los préstamos abiertos. Ejecuta después `confirmar` y repite la consulta de disponibilidad. El primer recorrido conserva dos préstamos abiertos; el segundo deja sólo el préstamo 3. La disponibilidad pasa de `A-02` a `A-01` y `A-02`.

**Separar concurrencia y recuperación.** Dibuja dos puestos intentando prestar la misma copia. Señala qué regla impide que ambos dejen un préstamo abierto. En otro dibujo, representa una confirmación cuyo registro ya es durable aunque una página de tabla aún no esté actualizada. Son problemas distintos que un gestor debe resolver de manera compatible. [13] [18]

**Elegir un contrato distribuido.** Imagina dos sedes temporalmente incomunicadas. ¿Aceptarían cambios independientes al texto descriptivo de una obra? ¿Permitirían reservar el último ejemplar en ambas sedes? Explica por qué las consecuencias difieren. Relaciona la necesidad de comunicación con el [capítulo de redes e Internet](../historia/articulos/redes-internet-web.html). [16] [17]

## Referencias

[1]: https://cacm.acm.org/research/50-years-of-queries/ "Donald Chamberlin — 50 Years of Queries"
[2]: https://www.ibm.com/history/information-management-system "IBM — Information Management Systems"
[3]: https://www.engineering.upenn.edu/~zives/03f/cis550/codd.pdf "E. F. Codd — A Relational Model of Data for Large Shared Data Banks"
[4]: https://www.ibm.com/history/relational-database "IBM — The relational database"
[5]: https://www.postgresql.org/docs/current/history.html "PostgreSQL — A Brief History of PostgreSQL"
[6]: https://www.postgresql.org/docs/current/ddl-constraints.html "PostgreSQL — Constraints"
[7]: https://www.sqlite.org/foreignkeys.html "SQLite — Foreign Key Support"
[8]: https://www.sqlite.org/lang_select.html "SQLite — SELECT"
[9]: https://www.sqlite.org/lang_aggfunc.html "SQLite — Built-in Aggregate Functions"
[10]: https://www.postgresql.org/docs/current/indexes-intro.html "PostgreSQL — Introduction to Indexes"
[11]: https://www.postgresql.org/docs/current/tutorial-transactions.html "PostgreSQL — Transactions"
[12]: https://www.postgresql.org/docs/current/transaction-iso.html "PostgreSQL — Transaction Isolation"
[13]: https://www.postgresql.org/docs/current/wal-intro.html "PostgreSQL — Write-Ahead Logging"
[14]: https://research.ibm.com/publications/aries-a-transaction-recovery-method-supporting-fine-granularity-locking-and-partial-rollbacks-using-write-ahead-logging "C. Mohan y colaboradores — ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking and Partial Rollbacks Using Write-Ahead Logging"
[15]: https://research.google.com/archive/bigtable-osdi06.pdf "Fay Chang y colaboradores — Bigtable: A Distributed Storage System for Structured Data"
[16]: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf "Giuseppe DeCandia y colaboradores — Dynamo: Amazon’s Highly Available Key-value Store"
[17]: https://www.usenix.org/system/files/conference/osdi12/osdi12-final-16.pdf "James C. Corbett y colaboradores — Spanner: Google’s Globally-Distributed Database"
[18]: https://www.sqlite.org/partialindex.html "SQLite — Partial Indexes"
