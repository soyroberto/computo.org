# Lenguaje C: historia, memoria y práctica

**Autor:** Manus AI · **Portal:** computo.org · **Edición:** 12 de diciembre de 2026. Capítulo dedicado a C que complementa, sin reemplazar, la lectura de lenguajes, sistemas operativos, Unix y Linux. Los ejemplos son originales y usan C17 en un entorno con biblioteca estándar. El laboratorio de C en el navegador se describe como propuesta; no está implementado.

C permite expresar algoritmos y organizar datos con un control explícito sobre tipos, memoria y operaciones. Su historia está ligada a Unix, pero su alcance supera a ese sistema. Aprenderlo ayuda a entender qué hace un compilador, cómo se representa un objeto y por qué un programa debe respetar límites y tiempos de vida.

La lectura tiene dos recorridos. El histórico explica de dónde salió C y cómo llegó a ser un lenguaje normalizado. El práctico construye programas pequeños que pueden compilarse localmente. Ninguno de los ejemplos requiere modificar los laboratorios públicos del portal.

## 1. De BCPL y B al trabajo en Bell Labs

Dennis M. Ritchie sitúa la formación de C entre 1969 y 1973, con una etapa especialmente activa en 1972. Ese intervalo expresa un proceso de diseño, no una invención instantánea. Las necesidades de Unix y los cambios de hardware influyeron en las decisiones del lenguaje. [1]

BCPL, diseñado por Martin Richards, fue un antecedente importante. Ken Thompson desarrolló B a partir de ese entorno de ideas. B ofrecía una notación compacta para programas, pero trataba sus valores con un modelo centrado en la palabra de máquina. Era una opción razonable para cierto hardware y un punto de partida limitado para otros equipos. [1]

El PDP-11 de Bell Labs hizo más relevante trabajar con bytes y objetos de tamaños distintos. Las cadenas de caracteres no encajaban cómodamente en una representación que tratara todo como palabras equivalentes. Ritchie introdujo tipos y transformó la implementación. Una etapa intermedia recibió el nombre NB, de *New B*. [1]

C heredó parte de la sintaxis y de las convenciones de sus predecesores. La aportación no consistió en cambiar sólo los símbolos. Los tipos permitieron describir operaciones sobre caracteres, enteros, arreglos y punteros con reglas diferentes. El compilador podía traducir esas diferencias a instrucciones adecuadas para el equipo. [1]

La historia también explica su aspecto actual. Las llaves agrupan instrucciones; el punto y coma termina muchas sentencias; los operadores permiten expresiones breves. Esa brevedad exige lectura cuidadosa. Un programa corto puede ocultar una conversión, una modificación o una condición de borde que conviene hacer explícita.

## 2. Unix, portabilidad y trabajo colectivo

Unix se reescribió en C durante el verano de 1973. Eso permitió expresar una parte importante del sistema con un lenguaje de más alto nivel que el ensamblador. Persistieron componentes dependientes de la máquina. La portabilidad necesitaba separar esas dependencias, revisar supuestos y disponer de herramientas para el nuevo destino. [1]

Un código escrito en C no se vuelve portátil por cambiar la extensión del archivo. Puede depender del tamaño de un entero, del orden de los bytes o de una interfaz del sistema operativo. La experiencia de trasladar Unix obligó a distinguir lo que pertenecía al algoritmo de lo que pertenecía al entorno. [1]

Steve Johnson desarrolló el compilador portable de C, conocido como *pcc*, y la herramienta *lint*. Mike Lesk contribuyó a la biblioteca de entrada y salida portable. Esos trabajos ampliaron la posibilidad de revisar y trasladar programas. La difusión de C incluyó lenguaje, bibliotecas, documentación y herramientas. [1]

En 1978 apareció el libro de Brian W. Kernighan y Dennis M. Ritchie. Se lo conoce como K&R por sus autores. Según el relato de Ritchie, Kernighan se ocupó principalmente de la exposición y Ritchie de la descripción de referencia y de la interfaz de Unix. El libro ayudó a consolidar una forma compartida de aprender y describir el lenguaje. [1]

K&R es una referencia histórica, no la especificación de todos los programas actuales. Entre esa etapa y C17 cambiaron las declaraciones, las bibliotecas y las reglas que una implementación debe cumplir. Al leer software antiguo conviene identificar su época antes de compilarlo con opciones modernas.

El capítulo [Lenguajes, sistemas operativos, Unix y Linux](../historia/articulos/lenguajes-sistemas-operativos-unix-linux.html) desarrolla el contexto del software. Esta lectura se concentra en la relación entre un programa C, sus objetos y las herramientas que lo transforman.

## 3. De C89 a C23: qué significa una versión del lenguaje

La normalización estableció reglas comunes para implementaciones distintas. La documentación de GCC distingue la ratificación ANSI de C89 en 1989 y su publicación en 1990. ISO adoptó C90 en 1990. Los nombres C89 y C90 suelen referirse a esa misma base técnica desde dos recorridos institucionales. [2]

C99 incorporó cambios como comentarios de una línea y nuevas posibilidades para declarar variables. C11 añadió, entre otras cosas, un modelo de memoria para concurrencia y operaciones atómicas. No todas las instalaciones ofrecen las mismas partes opcionales o la misma biblioteca. La versión seleccionada y el entorno siguen importando. [2] [3]

C17 fue preparado en 2017 y publicado como ISO/IEC 9899:2018. Es una revisión principalmente correctiva de C11. En este capítulo se selecciona C17 de forma explícita para ofrecer una base estable de ejercicios. Las construcciones utilizadas pertenecen a esa base y no requieren extensiones de GNU. [2]

C23 conserva ese nombre de uso, aunque la quinta edición de la norma se publicó como ISO/IEC 9899:2024. La ficha de ISO registra octubre de 2024 y el historial de publicación señala el día 31. Confundir el nombre informal con la fecha de publicación produce una cronología incorrecta. [2] [4]

Una opción del compilador elige el dialecto. `-std=c17` pide la versión ISO correspondiente; un dialecto como `gnu17` admite además extensiones de GNU. El valor predeterminado depende de la versión del compilador. Por eso los comandos de esta lectura siempre incluyen la opción y no dependen de ese valor. [2]

El borrador público WG14 N1570, fechado el 12 de abril de 2011, permite consultar muchas reglas básicas que siguen siendo útiles para estos ejemplos. Es un borrador de C11, no una reproducción de la norma final C17 o C23. Se utiliza aquí para tipos, objetos, funciones y biblioteca de esa base. [3]

## 4. Del archivo fuente al programa ejecutable

Un archivo `.c` contiene texto fuente. El compilador y las herramientas relacionadas lo transforman en otra representación. En una cadena típica de GCC se distinguen preprocesamiento, compilación, ensamblado y enlace. El comando `gcc` puede coordinar todas esas etapas. [5]

El preprocesador atiende directivas como `#include` y expande macros. Incluir una cabecera proporciona declaraciones y otros elementos; no inserta por sí solo la implementación completa de cada función de biblioteca. El compilador analiza el programa y produce código para un destino. El ensamblador genera archivos objeto. El enlazador combina objetos y resuelve referencias entre ellos. [3] [5]

Un objeto `.o` puede contener código y referencias aún pendientes de resolución. Para crear un ejecutable se necesita completar el enlace con los objetos y bibliotecas adecuados. Un fallo de sintaxis y una referencia no resuelta son problemas de etapas distintas, aunque ambos impidan ejecutar el programa. [5]

![Ilustración conceptual de un archivo fuente, un compilador, código transformado y ejecución; se reutiliza la figura original del portal para acompañar las etapas descritas en el texto](../assets/img/explicacion-compiladores.webp)

*La figura resume el recorrido del código. En una compilación local de C conviene distinguir las cuatro etapas del texto; no todos los destinos producen el mismo formato ejecutable. Ilustración original reutilizada del portal. [5]*

Este primer programa escribe una línea y devuelve éxito:

```c
/* archivo: hola.c */
#include <stdio.h>

int main(void)
{
    puts("Hola, computo.org");
    return 0;
}
```

En un entorno alojado, `main` es el punto de entrada definido para estas formas de programa. `int main(void)` declara una función que no recibe argumentos y devuelve un entero. `puts` está declarada en `<stdio.h>` y añade un salto de línea. Devolver cero desde `main` comunica terminación satisfactoria al entorno. [3]

Guarda el bloque como `hola.c` y utiliza un compilador instalado localmente:

```bash
gcc -std=c17 -Wall -Wextra -Wpedantic hola.c -o hola
./hola
```

La salida es `Hola, computo.org`. En Windows, el nombre y la forma de invocar el ejecutable pueden variar según las herramientas instaladas. Estos comandos son para una terminal compatible con los ejemplos de GCC; no implican que el Linux público tenga un compilador disponible.

Para observar etapas por separado:

```bash
gcc -std=c17 -E hola.c -o hola.i
gcc -std=c17 -S hola.c -o hola.s
gcc -std=c17 -c hola.c -o hola.o
gcc hola.o -o hola
```

`-E`, `-S` y `-c` detienen el recorrido en etapas diferentes. Los archivos `.i`, `.s` y `.o` permiten estudiar el proceso sin confundir su propósito. El ensamblador generado depende del destino y de las opciones de optimización. [5]

## 5. Tipos, objetos y tamaños

En C, un objeto es una región de almacenamiento cuyos contenidos representan un valor. Una declaración como `int contador = 3;` introduce un objeto con un tipo y una inicialización. El tipo determina qué valores y operaciones corresponden, además de influir en su representación. [3]

`char`, `int`, `double` y los tipos de puntero resuelven necesidades distintas. Un entero no tiene por qué ocupar cuatro bytes en todas las implementaciones. `sizeof` informa del tamaño en bytes de C. El byte de C tiene `CHAR_BIT` bits; tampoco se debe fijar ese número universalmente en ocho. [3]

```c
/* archivo: tipos.c */
#include <limits.h>
#include <stdio.h>

int main(void)
{
    int contador = 3;
    double promedio = 2.5;
    printf("contador=%d promedio=%.1f\n", contador, promedio);
    printf("char=%zu int=%zu bits_por_byte=%d\n",
           sizeof(char), sizeof(int), CHAR_BIT);
    return 0;
}
```

La primera línea es `contador=3 promedio=2.5` en la configuración inicial de locale de estos ejemplos. La segunda informa de propiedades de la implementación. `sizeof(char)` vale uno; el tamaño de `int` y `CHAR_BIT` se consultan en lugar de adivinarlos. `%zu` corresponde al tipo `size_t` que produce `sizeof`. [3]

Las conversiones requieren atención. Asignar un valor de coma flotante a un entero puede perder su parte fraccionaria. Mezclar enteros con signo y sin signo puede cambiar la comparación por las conversiones aplicadas. Un formato de `printf` incompatible con el argumento también es un error; no basta con que el número se vea plausible. [3]

Los tipos sin signo tienen aritmética modular definida. El desbordamiento de una operación con enteros con signo puede producir comportamiento indefinido. Para cálculos con tamaños, el objetivo no es aprovechar el ajuste modular: es comprobar que el resultado representará la cantidad requerida antes de reservar memoria. [3] [9]

El modelo abstracto de C describe efectos observables y reglas del lenguaje. Un compilador puede mantener un valor en un registro o eliminar un cálculo sin efecto observable. Dibujar cada variable como una celda física de DRAM sería una simplificación excesiva. [3]

## 6. Decisiones y repetición

`if` selecciona una rama según una condición. En una condición, cero se interpreta como falso y un valor distinto de cero como verdadero. Los bucles repiten operaciones mientras se cumpla su condición. Las llaves hacen visible qué instrucciones pertenecen al mismo bloque. [3]

```c
/* archivo: bucles.c */
#include <stdio.h>

int main(void)
{
    int total = 0;
    for (int i = 1; i <= 4; ++i) {
        total += i;
    }
    if (total == 10) {
        printf("total=%d\n", total);
    } else {
        puts("Resultado inesperado");
        return 1;
    }
    return 0;
}
```

La salida es `total=10`. `i` toma los valores del uno al cuatro. En cada iteración se suma su valor al acumulador. La condición se evalúa antes de entrar de nuevo en el cuerpo; al llegar a cinco, el bucle termina.

`=` asigna y `==` compara. Esa diferencia merece una revisión deliberada. Una asignación accidental dentro de una condición puede seguir siendo un programa aceptado por el compilador. Las advertencias ayudan a detectarla, pero no sustituyen la lectura del algoritmo. [6]

`while` es útil cuando el número de repeticiones depende de una condición. `do`–`while` ejecuta el cuerpo al menos una vez. `break` sale del bucle y `continue` pasa a la siguiente iteración. Es preferible empezar con una condición sencilla y visible antes de acumular salidas especiales. [3]

## 7. Funciones y paso de argumentos

Una función tiene un contrato: tipos de entrada, resultado y condiciones que espera de quien la invoca. C pasa los argumentos por valor. La función recibe valores propios; cambiar un parámetro entero no cambia automáticamente el objeto del llamador. [3]

Para modificar un objeto del llamador puede pasarse un puntero a ese objeto. El puntero también se pasa por valor. Lo compartido es el objeto al que permite acceder, siempre que ese objeto siga existiendo y el acceso sea válido. [3]

```c
/* archivo: funciones.c */
#include <stdio.h>

static int sumar(int a, int b)
{
    return a + b;
}

static void incrementar(int *valor)
{
    if (valor != NULL) {
        ++*valor;
    }
}

int main(void)
{
    int puntos = sumar(2, 3);
    incrementar(&puntos);
    printf("puntos=%d\n", puntos);
    return 0;
}
```

La salida es `puntos=6`. `&puntos` obtiene un puntero al objeto. `*valor` accede al objeto designado por el puntero. `static` aplicado a estas funciones limita su enlace al archivo fuente correspondiente; no describe el tiempo de vida del objeto `puntos`. [3]

La comprobación de `NULL` evita desreferenciar un puntero nulo. No demuestra que cualquier otro puntero sea válido. Puede apuntar a un objeto cuyo tiempo de vida terminó o a una zona que no permite la operación requerida. La validez necesita un contrato, no sólo una comparación. [3]

El ejemplo usa valores pequeños y representables. Una función de suma general que acepte cualquier par de enteros tendría que especificar cómo trata los límites. El nombre de la función no concede a su operación una protección contra el desbordamiento.

## 8. Arreglos, índices y punteros

Un arreglo reúne elementos del mismo tipo. Para un arreglo de tres elementos, los índices válidos son cero, uno y dos. El nombre puede convertirse en un puntero al primer elemento en muchas expresiones. El arreglo y el puntero siguen siendo conceptos distintos. [3] [8]

```c
/* archivo: arreglos.c */
#include <stddef.h>
#include <stdio.h>

static int sumar_elementos(const int *datos, size_t cantidad)
{
    int total = 0;
    for (size_t i = 0; i < cantidad; ++i) {
        total += datos[i];
    }
    return total;
}

int main(void)
{
    int datos[3] = {2, 4, 6};
    size_t cantidad = sizeof(datos) / sizeof(datos[0]);
    printf("cantidad=%zu suma=%d\n",
           cantidad, sumar_elementos(datos, cantidad));
    return 0;
}
```

La salida es `cantidad=3 suma=12`. Dentro de `main`, `sizeof(datos)` mide el arreglo completo. `sizeof(datos[0])` mide un elemento. El cociente da el número de elementos en ese contexto. Dentro de una función que recibe un puntero, medir el parámetro mediría el puntero, no el arreglo original. [3] [9]

La función recibe la cantidad de forma explícita. Su contrato exige que existan al menos tantos elementos accesibles y que la suma quepa en un `int`. `const int *` expresa que la función no modificará esos elementos por medio de ese puntero. [3]

La aritmética de punteros está definida dentro de un mismo arreglo y permite formar el puntero inmediatamente posterior. Ese puntero final sirve como límite de recorrido; no permite leer un elemento adicional. Los índices fuera de rango y la desreferenciación de ese límite violan las reglas. [3] [8]

Una dirección impresa no revela por sí sola una dirección física de RAM. En un sistema con memoria virtual intervienen traducciones y permisos del entorno. Para aprender C conviene empezar con objetos, límites y tiempos de vida; la traducción al hardware se estudia en el capítulo de memoria.

## 9. Tiempo de vida y propiedad de la memoria

Un objeto automático local vive durante la ejecución de su bloque en las condiciones definidas por el lenguaje. Un objeto de duración estática existe durante la ejecución del programa. C11 también contempla duración de hilo. La memoria asignada tiene una duración vinculada a las operaciones de reserva y liberación. [3]

Ámbito y tiempo de vida responden a preguntas diferentes. El ámbito determina dónde puede usarse un nombre. El tiempo de vida determina cuándo existe el objeto. Un puntero puede seguir almacenado después de que el objeto al que designaba deje de existir. Ese puntero no permite recuperar legítimamente el objeto desaparecido. [3]

Una función no debe devolver un puntero a un objeto automático local que termina al salir de ella. Si necesita entregar datos duraderos, puede recibir almacenamiento del llamador, devolver un valor o establecer un contrato de asignación dinámica. La elección afecta a quién controla y libera los datos. [3]

Es útil documentar la propiedad de cada reserva: quién la crea, quién puede usarla y quién la libera. C no incorpora un recolector general de basura en su biblioteca estándar. Que un puntero se pierda no ejecuta `free`. La disciplina de propiedad hace visibles las fugas y las liberaciones duplicadas. [3]

`volatile` tiene un propósito relacionado con accesos observables en el modelo del lenguaje y con requisitos del entorno. No es un sustituto general de operaciones atómicas ni de sincronización entre hilos. La concurrencia requiere su propio diseño; los ejercicios de esta lectura son de un solo hilo. [3]

## 10. Cadenas y capacidad de un búfer

Una cadena de C es una secuencia de caracteres terminada por el carácter nulo. Su longitud lógica y la capacidad del arreglo que la contiene son cantidades diferentes. El terminador también ocupa espacio. `strlen` cuenta caracteres anteriores al terminador; no conoce la capacidad total del destino. [3]

```c
/* archivo: cadenas.c */
#include <stdio.h>
#include <string.h>

int main(void)
{
    char nombre[16] = "RAM";
    int escritos = snprintf(nombre, sizeof(nombre), "%s", "HDD");
    if (escritos < 0 || (size_t)escritos >= sizeof(nombre)) {
        fputs("No cabe el texto\n", stderr);
        return 1;
    }
    printf("nombre=%s longitud=%zu\n", nombre, strlen(nombre));
    return 0;
}
```

La salida es `nombre=HDD longitud=3`. La capacidad es dieciséis bytes de C. Se comprueba el retorno de `snprintf` para distinguir éxito, error y truncamiento. Su límite de escritura no elimina la necesidad de verificar si el texto previsto cabía. [3]

Un literal como `"RAM"` tiene duración estática y no debe modificarse. En `char nombre[16] = "RAM"`, el arreglo recibe una copia inicial que sí puede modificarse. En un puntero al literal, usar `const char *` deja explícita la intención de sólo leer. [3]

Un carácter de C y una letra visible no siempre coinciden. Un texto codificado en UTF-8 puede emplear varios bytes por carácter. `strlen` mide bytes anteriores al terminador en esa representación, no caracteres visuales. Estos ejercicios usan cadenas ASCII breves para concentrarse en la capacidad y los límites.

## 11. Entrada validada: texto, conversión y errores

La entrada de un usuario es texto que hay que interpretar. Una conversión debe distinguir falta de número, caracteres sobrantes y desbordamiento. `atoi` no proporciona el conjunto de comprobaciones que necesita este caso. La regla ERR34-C de SEI CERT recomienda detectar los errores de conversión. [10]

Este programa lee una línea, acepta un entero entre cero y cien y rechaza el resto. Utiliza `fgets` para limitar la lectura y `strtol` para observar dónde termina la conversión. También comprueba el rango y el estado de error. [3] [10]

```c
/* archivo: entrada.c */
#include <ctype.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void)
{
    char linea[80];
    if (fgets(linea, sizeof(linea), stdin) == NULL) {
        fputs("No se recibio una linea\n", stderr);
        return 1;
    }
    if (strchr(linea, '\n') == NULL && !feof(stdin)) {
        fputs("Linea demasiado larga\n", stderr);
        return 1;
    }
    errno = 0;
    char *fin = NULL;
    long valor = strtol(linea, &fin, 10);
    if (fin == linea || errno == ERANGE) {
        fputs("Conversion invalida\n", stderr);
        return 1;
    }
    while (isspace((unsigned char)*fin)) {
        ++fin;
    }
    if (*fin != '\0' || valor < 0 || valor > 100) {
        fputs("Se requiere un entero entre 0 y 100\n", stderr);
        return 1;
    }
    printf("valor=%ld\n", valor);
    return 0;
}
```

Con `42` y un salto de línea, produce `valor=42`. Acepta espacios antes o después del número. Rechaza `42x`, `-1`, `101`, una línea vacía y números fuera del rango de `long`. También rechaza una línea que no se recibió completa dentro del búfer.

El puntero `fin` permite comprobar si se consumió algún carácter y si quedaron caracteres ajenos al formato. `errno` se pone a cero antes de convertir para observar un error nuevo. El resultado de `strtol` es `long`; no se lo estrecha a un tipo menor antes de validar. [3] [10]

El argumento de `isspace` se convierte a `unsigned char`. Esa familia de funciones exige un valor representable como `unsigned char` o el valor especial `EOF`. La conversión evita pasar un `char` negativo fuera de ese dominio. [3]

Una aplicación que solicite más datos tendría que consumir el resto de una línea demasiado larga y volver a preguntar. Este programa termina ante ese error. La decisión mantiene pequeño y verificable el contrato del ejemplo.

## 12. Reserva dinámica con malloc y free

`malloc` solicita una cantidad de almacenamiento. Si tiene éxito, devuelve un puntero a una región adecuada para los usos definidos por el lenguaje; si falla, devuelve un puntero nulo. El contenido inicial de la región no está inicializado para usarlo como datos del programa. [3]

Calcular la reserva correctamente exige conocer cuántos objetos se necesitan y cuánto ocupa cada uno. La expresión `cantidad * sizeof(*datos)` vincula el cálculo al tipo del objeto. Medir el propio puntero daría otra cantidad. SEI CERT señala esa diferencia en MEM35-C. [9]

```c
/* archivo: dinamica.c */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    size_t cantidad = 3;
    int *datos = NULL;
    if (cantidad > SIZE_MAX / sizeof(*datos)) {
        fputs("Tamano no representable\n", stderr);
        return 1;
    }
    datos = malloc(cantidad * sizeof(*datos));
    if (datos == NULL) {
        fputs("No se pudo reservar memoria\n", stderr);
        return 1;
    }
    int total = 0;
    for (size_t i = 0; i < cantidad; ++i) {
        datos[i] = (int)i + 1;
        total += datos[i];
    }
    printf("total=%d\n", total);
    free(datos);
    datos = NULL;
    return 0;
}
```

La salida normal es `total=6`. Se comprueba la multiplicación antes de realizarla. Los tres elementos se inicializan antes de leerlos y la reserva se libera una vez. La conversión del índice es segura para esta cantidad fija; un ejemplo con tamaños arbitrarios tendría que comprobar también ese rango. [3] [9]

Después de `free`, la región ya no pertenece al programa para acceder a esos objetos. Asignar `NULL` al puntero local puede evitar un uso accidental a través de esa variable. Otros alias que conservaran la dirección también quedarían inválidos; no cambian por esa asignación. [3]

`calloc` reserva y pone a cero los bits del almacenamiento solicitado. Esa operación no sustituye todos los contratos de inicialización posibles. `realloc` puede mover una reserva; si falla para un tamaño no nulo, la reserva anterior sigue disponible. En código que la utiliza conviene conservar el puntero anterior hasta confirmar éxito. [3]

Una reserva dinámica es almacenamiento de trabajo del proceso. No es un archivo guardado en HDD o SSD. El recorrido entre RAM, cachés y almacenamiento se desarrolla en [Memoria y almacenamiento](../historia/articulos/memoria-almacenamiento-jerarquias.html).

## 13. Estructuras: datos relacionados sin confundir sus representaciones

Una `struct` agrupa miembros con nombres y tipos. Es útil cuando un registro tiene datos relacionados: por ejemplo, un año y una descripción. Los miembros se acceden con `.` desde el objeto y con `->` desde un puntero al objeto. [3]

```c
/* archivo: estructuras.c */
#include <stdio.h>

struct Hito {
    int anio;
    const char *descripcion;
};

int main(void)
{
    struct Hito hito = {1973, "Unix reescrito en C"};
    const struct Hito *vista = &hito;
    printf("%d: %s\n", vista->anio, vista->descripcion);
    return 0;
}
```

La salida es `1973: Unix reescrito en C`. El puntero `descripcion` designa un literal que sólo se lee. La estructura no incorpora una copia dinámica de toda la cadena; guarda el puntero indicado. Copiar la estructura copiaría ese valor de puntero. [3]

Una estructura puede incluir relleno para satisfacer requisitos de alineación. Su tamaño no se obtiene universalmente sumando los tamaños visibles de sus miembros. Guardar su representación cruda en un archivo produciría un formato dependiente de la implementación. [3]

Para intercambiar registros conviene definir un formato: campos, codificación, orden y validación. Un formato textual simple facilita inspección. Un formato binario exige especificar tamaños y representación de manera deliberada, además de comprobar lo leído.

## 14. Cabeceras, archivos fuente y enlace

Separar un programa en archivos permite mantener interfaces pequeñas. La cabecera declara lo que otros archivos pueden utilizar. El archivo fuente contiene la implementación. El compilador comprueba cada unidad de traducción y el enlazador conecta las referencias externas. [3] [5]

Los tres bloques siguientes forman un único programa. No son tres ejecutables independientes.

```c
/* archivo: medida.h */
#ifndef MEDIDA_H
#define MEDIDA_H

int doble(int valor);

#endif
```

```c
/* archivo: medida.c */
#include "medida.h"

int doble(int valor)
{
    return valor * 2;
}
```

```c
/* archivo: modulo.c */
#include <stdio.h>
#include "medida.h"

int main(void)
{
    printf("doble=%d\n", doble(7));
    return 0;
}
```

La salida es `doble=14`. El contrato de `doble` exige un argumento cuyo doble pueda representarse en `int`. La guarda de inclusión evita repetir las declaraciones de esta cabecera dentro de una unidad de traducción. [3]

```bash
gcc -std=c17 -Wall -Wextra -Wpedantic -c medida.c -o medida.o
gcc -std=c17 -Wall -Wextra -Wpedantic -c modulo.c -o modulo.o
gcc medida.o modulo.o -o modulo
./modulo
```

Compilar sólo `modulo.c` no proporciona por sí mismo la definición de `doble`. El objeto puede generarse con una referencia pendiente; el ejecutable necesita enlazar la implementación. Esta separación ayuda a reconocer un error de enlace sin atribuirlo a la función `main`. [5]

Las macros no son funciones normales. Su expansión textual puede evaluar un argumento varias veces si el diseño lo repite. Para operaciones sencillas como la de este ejemplo, una función con tipos y contrato visibles suele ser una opción más clara.

## 15. Archivos, flujos y persistencia

La biblioteca estándar ofrece flujos mediante `FILE *` y funciones como `fopen`, `fgets`, `fputs` y `fclose`. Un flujo puede incorporar almacenamiento intermedio. Comprobar el resultado de una escritura y el cierre ayuda a detectar errores que no aparecen en la primera llamada. [3]

Este ejemplo usa un archivo temporal creado por `tmpfile`. Es una práctica de escritura y lectura sin sobrescribir archivos elegidos por el usuario. El archivo se elimina automáticamente al cerrarlo o en la terminación normal del programa según su contrato. [3]

```c
/* archivo: archivos.c */
#include <stdio.h>

int main(void)
{
    FILE *archivo = tmpfile();
    if (archivo == NULL) {
        perror("tmpfile");
        return 1;
    }
    if (fputs("RAM y HDD\n", archivo) == EOF) {
        perror("escritura");
        fclose(archivo);
        return 1;
    }
    if (fseek(archivo, 0L, SEEK_SET) != 0) {
        perror("posicion");
        fclose(archivo);
        return 1;
    }
    char linea[32];
    if (fgets(linea, sizeof(linea), archivo) == NULL) {
        fputs("No se pudo leer la linea\n", stderr);
        fclose(archivo);
        return 1;
    }
    fputs(linea, stdout);
    if (fclose(archivo) == EOF) {
        perror("cierre");
        return 1;
    }
    return 0;
}
```

La salida normal es `RAM y HDD`. `fseek` reposiciona el flujo y permite pasar de la escritura a la lectura en este archivo de actualización. La comprobación del cierre forma parte del ejemplo; el resultado no depende de provocar un fallo físico del equipo. [3]

`fflush` entrega datos pendientes del búfer de la biblioteca al entorno correspondiente. ISO C no define una garantía universal de supervivencia a un corte de energía. El sistema operativo, el sistema de archivos, las cachés del dispositivo y el medio forman parte del recorrido de persistencia. [3] [11]

POSIX ofrece `fsync` para solicitar sincronización de un archivo mediante un descriptor. No es una función de ISO C y su alcance depende de la implementación y de las opciones de entrada y salida sincronizada. Los requisitos de datos y metadatos deben ajustarse a la plataforma concreta. [11]

Guardar en una aplicación, aceptar una solicitud y completar una escritura en el medio son estados distintos. Esa separación guía el [guion técnico de la animación RAM/HDD](animacion-memoria/guion-tecnico.md). El diseño es un recurso descargable; todavía no ejecuta una animación.

## 16. Diagnósticos, errores y comportamiento indefinido

Un compilador puede detectar una declaración incompatible o una violación de restricciones. C distingue también comportamiento definido por la implementación, comportamiento no especificado y comportamiento indefinido. Esas categorías afectan a lo que un programa puede esperar de una ejecución. [3]

Un tamaño de tipo documentado por una implementación puede ser una decisión válida de ese entorno. Un orden permitido de evaluación puede variar sin que el programa esté necesariamente mal. El comportamiento indefinido, en cambio, deja fuera del contrato del lenguaje la operación realizada. [3]

Acceder fuera de un arreglo, usar un objeto después de liberarlo o desbordar ciertas operaciones con signo son errores que pueden conducir a comportamiento indefinido. No producen siempre un mensaje inmediato. Que una ejecución parezca funcionar no concede validez a la operación. [3] [8]

Los ejemplos usan `-Wall -Wextra -Wpedantic`. `-Wall` no activa literalmente todas las advertencias de GCC. `-Wextra` añade otras y `-Wpedantic` diagnostica determinadas desviaciones respecto del dialecto ISO elegido. Algunas advertencias dependen del análisis y de las opciones de optimización. [6]

Una ejecución de diagnóstico para un programa local puede incorporar instrumentación:

```bash
gcc -std=c17 -Wall -Wextra -Wpedantic -g -Og \
  -fsanitize=address,undefined -fno-omit-frame-pointer \
  arreglos.c -o arreglos-diagnostico
./arreglos-diagnostico
```

AddressSanitizer instrumenta accesos para detectar ciertas clases de errores de memoria. UndefinedBehaviorSanitizer comprueba varias operaciones que pueden violar reglas del lenguaje. Su disponibilidad y cobertura dependen del destino y de la herramienta. Ninguno prueba por sí solo la corrección de todos los caminos del programa. [7]

La práctica adecuada combina compilación con advertencias, contratos claros y casos de prueba. Para entrada numérica deben probarse valores válidos, bordes y texto inválido. Para memoria dinámica deben revisarse tamaños, inicialización y todas las salidas que necesiten liberar recursos.

## 17. GCC, implementaciones y entornos alojados

C es el lenguaje; GCC es una colección de compiladores y herramientas que lo implementa para distintos destinos. El historial oficial registra una beta 0.9 el 22 de marzo de 1987. GCC 1.0 apareció el 23 de mayo del mismo año. Son dos hitos distintos. [14]

La misma fuente registra GCC 13.3 el 21 de mayo de 2024 y GCC 16.1 el 30 de abril de 2026. La versión utilizada para comprobar esta edición es GCC 13.3.0 en Ubuntu, no la más reciente de esa cronología. Especificar herramienta y dialecto permite reproducir el alcance de la prueba. [14]

Un entorno alojado ofrece las condiciones habituales para `main` y la biblioteca de estos programas. Un entorno independiente o *freestanding* puede tener otra forma de arranque y un conjunto de biblioteca más limitado. Firmware y núcleos requieren comprobar las características concretas del destino. [2] [3]

Compilar para otra arquitectura exige herramientas y bibliotecas compatibles con ella. También hace falta saber cómo se invocará el resultado. El compilador no proporciona automáticamente todas las funciones del sistema de destino.

## 18. C y WebAssembly: el futuro laboratorio educativo

Es viable compilar C a WebAssembly y ejecutarlo con un entorno de navegador adecuado. El proyecto público `wasm-clang` demuestra una combinación de Clang, LLD y componentes de ejecución para ese propósito. Es una prueba técnica de viabilidad, no una función incorporada al portal. [13]

El compilador transforma el código fuente en un módulo. El ejecutor proporciona las operaciones de entrada, salida y archivos que se autoricen. La interfaz educativa puede separar editor, diagnósticos y terminal. Cada panel tendría que mostrar resultados reales de compilación y ejecución, no respuestas simuladas según el texto escrito.

WebAssembly impone controles sobre la memoria lineal y las funciones importadas del anfitrión. Esos límites no equivalen a comprobar cada arreglo u objeto de un programa C. Un acceso incorrecto puede permanecer dentro de la región lineal y seguir violando las reglas de C. [12]

El diseño recomendado para un futuro laboratorio mantendría una sesión temporal, ejecución separada del hilo principal y límites de tiempo, salida y memoria. El acceso a archivos y red dependería sólo de las capacidades que se expusieran. Una interfaz de detener debe poder terminar una ejecución que no acaba.

El Linux emulado de [lab.computo.org/linux/](https://lab.computo.org/linux/) sigue siendo un laboratorio distinto. No se lo modifica para alojar el compilador. La publicación de un laboratorio nuevo requeriría implementar y probar esos componentes; esta entrega añade el capítulo y los documentos de diseño.

## 19. Cronología de C y sus herramientas

| Fecha | Acontecimiento | Contexto y referencia |
|---|---|---|
| 1969 | Unix y los antecedentes de C | Comienza el intervalo en que Ritchie sitúa la formación del lenguaje, ligado al trabajo en Unix. [1] |
| 1971 | NB y desarrollo de tipos | Ritchie describe la etapa de New B y la transformación que atiende tipos y necesidades del PDP-11. [1] |
| 1972 | Desarrollo activo de C | Año central del trabajo creativo, dentro de un proceso que se extiende varios años. [1] |
| 1973 | Unix reescrito en C | La reescritura se realiza durante el verano y amplía el papel de C en software de sistemas. [1] |
| 1978 | Libro de Kernighan y Ritchie | La exposición y la descripción de referencia ayudan a difundir una base compartida del lenguaje. [1] |
| 22 de marzo de 1987 | Primera beta de GCC | El historial oficial identifica la versión 0.9, no la versión 1.0. [14] |
| 23 de mayo de 1987 | GCC 1.0 | Se registra el primer lanzamiento con esa numeración. [14] |
| 1989 | Ratificación de C89 | ANSI ratifica la primera norma; su publicación se produce en 1990. [2] |
| 1990 | C90 de ISO | La normalización internacional comparte la base técnica de C89. [2] |
| 1999 | C99 | Nueva revisión del lenguaje y de la biblioteca. [2] |
| 2011 | C11 | Revisión con modelo de memoria y elementos de concurrencia; N1570 es un borrador público de ese año. [2] [3] |
| 2018 | Publicación de C17 | ISO/IEC 9899:2018 publica la revisión preparada en 2017. [2] |
| 21 de mayo de 2024 | GCC 13.3 | Versión de la serie utilizada para las comprobaciones locales de los ejemplos de esta edición. [14] |
| 31 de octubre de 2024 | Publicación de C23 como ISO 2024 | La quinta edición se publica con número ISO/IEC 9899:2024. [2] [4] |
| 30 de abril de 2026 | GCC 16.1 | Hito reciente del historial oficial; no cambia la herramienta de las pruebas documentadas aquí. [14] |

## 20. Glosario de lectura

| Término | Significado en este capítulo |
|---|---|
| Dialecto | Versión y conjunto de extensiones que selecciona el compilador. |
| Unidad de traducción | Archivo fuente con el contenido incorporado después del preprocesamiento. |
| Archivo objeto | Resultado intermedio con código y referencias que pueden necesitar enlace. |
| Enlace | Combinación de objetos y resolución de referencias para formar el resultado final. |
| Objeto | Almacenamiento que representa un valor según las reglas de C. |
| Ámbito | Parte del programa en la que puede usarse un nombre. |
| Tiempo de vida | Intervalo durante el cual existe un objeto. |
| Puntero | Valor que puede designar un objeto o función conforme a las reglas del lenguaje. |
| Arreglo | Conjunto de elementos de un mismo tipo con límites definidos. |
| Búfer | Almacenamiento utilizado para contener datos temporalmente. |
| Comportamiento indefinido | Operación para la que el lenguaje no impone requisitos de comportamiento. |
| Entorno alojado | Entorno de ejecución que ofrece las condiciones y bibliotecas de los ejemplos de esta lectura. |
| Memoria lineal | Región de memoria del modelo de WebAssembly, distinta de los límites de cada objeto C. |

Los términos del lenguaje se apoyan en el borrador WG14; las etapas de herramientas se describen en GCC y la memoria lineal en la documentación de WebAssembly. [3] [5] [12]

## 21. Actividades con resultados observables

**Reconstruir una historia.** Ordena NB, la reescritura de Unix, el libro K&R y C89. Explica qué aporta cada hito: diseño del lenguaje, uso en sistemas, documentación o normalización. Consulta las fuentes del cuadro antes de asignar una prioridad absoluta. [1] [2]

**Observar tamaños.** Compila `tipos.c` y registra el compilador, el dialecto y la segunda línea de salida. Repite en otra implementación si dispones de ella. La respuesta correcta es identificar lo observado y distinguirlo de una propiedad universal, no obtener obligatoriamente cuatro bytes para `int`.

**Seguir un arreglo.** Traza el valor de `i` y de `total` en `arreglos.c`. Para los tres elementos, el acumulador pasa por dos, seis y doce. Explica por qué el índice tres es el límite de finalización y no un elemento adicional. No ejecutes una lectura fuera de rango. [8]

**Validar entrada.** Prueba `entrada.c` con `0`, `100`, `101`, `42x` y una línea vacía. Los dos primeros casos son válidos; los demás deben terminar con error. Agrega un número de muchas cifras para observar el rechazo de conversión o de longitud.

**Explicar propiedad.** En `dinamica.c`, identifica dónde se reserva, dónde se inicializa y dónde se libera. Si añadieras una salida anticipada después de reservar, indica qué recurso tendría que liberarse. Responde sin provocar una fuga deliberada.

**Separar enlace de compilación.** Genera `medida.o` y `modulo.o`. Describe por qué se necesita enlazar ambos. La declaración en la cabecera permite compilar la llamada; la definición aporta el código requerido.

**Distinguir memoria y archivo.** Compara modificar un elemento de `datos` con escribir en un flujo. Usa el guion RAM/HDD para nombrar versión de trabajo, solicitud pendiente y versión durable. No desconectes físicamente el equipo para probar persistencia. [3] [11]

## Referencias

Las fuentes se consultaron y sintetizaron con redacción propia. Los ejemplos no reproducen código de los documentos. Las normas y los demás materiales conservan sus derechos. Las referencias de este capítulo también están disponibles en el índice central del portal.

[1]: https://www.nokia.com/bell-labs/about/dennis-m-ritchie/chist.pdf "Dennis M. Ritchie — The Development of the C Language"
[2]: https://gcc.gnu.org/onlinedocs/gcc/Standards.html "GCC — Language Standards Supported by GCC"
[3]: https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf "ISO/IEC JTC 1/SC 22/WG 14 — N1570, borrador de C11 del 12 de abril de 2011"
[4]: https://www.iso.org/standard/82075.html "ISO — ISO/IEC 9899:2024, Information technology — Programming languages — C"
[5]: https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html "GCC — Options Controlling the Kind of Output"
[6]: https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html "GCC — Options to Request or Suppress Warnings"
[7]: https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html "GCC — Program Instrumentation Options"
[8]: https://wiki.sei.cmu.edu/confluence/display/c/ARR30-C.+Do+not+form+or+use+out-of-bounds+pointers+or+array+subscripts "SEI CERT C — ARR30-C, Do not form or use out-of-bounds pointers or array subscripts"
[9]: https://wiki.sei.cmu.edu/confluence/display/c/MEM35-C.+Allocate+sufficient+memory+for+an+object "SEI CERT C — MEM35-C, Allocate sufficient memory for an object"
[10]: https://wiki.sei.cmu.edu/confluence/display/c/ERR34-C.+Detect+errors+when+converting+a+string+to+a+number "SEI CERT C — ERR34-C, Detect errors when converting a string to a number"
[11]: https://pubs.opengroup.org/onlinepubs/9799919799/functions/fsync.html "The Open Group y IEEE — POSIX 2024, fsync"
[12]: https://webassembly.org/docs/security/ "WebAssembly — Security"
[13]: https://github.com/binji/wasm-clang "Ben Smith — wasm-clang, Clang and LLD in the browser"
[14]: https://gcc.gnu.org/releases.html "GCC — GCC Releases"
