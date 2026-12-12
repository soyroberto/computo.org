# Criptografía: del análisis de letras a la IA y la transición poscuántica

La inteligencia artificial puede ayudar a resolver cifrados clásicos, proponer contraseñas probables y analizar fugas de una implementación. Esas capacidades tienen condiciones concretas. Los trabajos experimentales que veremos no proporcionan una máquina universal para descifrar AES-256, RSA-2048 o criptografía de curvas elípticas bien utilizados. La amenaza cuántica es distinta: los algoritmos de Shor y Grover cambian determinados costes de cálculo, pero requieren una computadora cuántica adecuada. Una red neuronal que funciona en una GPU sigue siendo computación clásica. [9] [10] [11] [12] [13]

La historia de la criptografía permite entender esas diferencias. Ocultar un texto, comprobar que un archivo no cambió, autenticar un servidor y acordar una clave son problemas relacionados, pero diferentes. Su solución combina matemáticas, protocolos, programas y personas. Un algoritmo puede conservar su seguridad matemática mientras una aplicación revela la clave. Por eso conviene preguntar siempre qué se obtuvo, con qué información y contra qué sistema.

## Cronología de las ideas, los estándares y los experimentos

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1949 | Claude Shannon publica su teoría de los sistemas de secreto. | Formaliza el secreto perfecto y diferencia incertidumbre teórica de dificultad práctica. [1] |
| 1976 | Whitfield Diffie y Martin Hellman publican New Directions in Cryptography. | La distribución pública de claves y las firmas se convierten en problemas explícitos; el artículo reconoce también el trabajo de Ralph Merkle. [2] |
| 1978 | Se publica el artículo de Ronald Rivest, Adi Shamir y Leonard Adleman sobre RSA. | Presenta una construcción de clave pública basada en aritmética modular y relacionada con la dificultad de factorizar. [3] |
| 1994 | Peter Shor presenta algoritmos cuánticos de factorización y logaritmo discreto. | La versión ampliada abierta de 1995 desarrolla el resultado; su ejecución supone un modelo cuántico, no una computadora convencional más rápida. [9] [10] |
| 1996 | Lov Grover presenta su algoritmo de búsqueda cuántica. | La mejora cuadrática para búsqueda no estructurada tiene consecuencias distintas de las de Shor. [10] |
| 2000 | NIST selecciona Rijndael para AES. | El diseño de Joan Daemen y Vincent Rijmen pasa por un proceso público de evaluación. [4] |
| 2001 | Se publica FIPS 197. | AES normaliza tres longitudes de clave con bloques de 128 bits. [4] |
| 2007 | NIST publica SP 800-38D sobre GCM y GMAC. | El cifrado autenticado incorpora una condición decisiva: evitar repetir el vector de inicialización con una misma clave. [7] |
| 2015 | Se publica la revisión citada de Secure Hash Standard. | FIPS 180-4 especifica funciones para obtener resúmenes; el capítulo utiliza SHA-256. [5] |
| 2016 | NIST inicia su proceso público de estandarización poscuántica. | La evaluación busca alternativas para funciones de clave pública amenazadas por computadoras cuánticas futuras. [14] |
| 2017 | Aparece la primera versión de PassGAN. | Una red generativa aprende regularidades de contraseñas humanas para producir candidatos. [12] |
| 2018 | Se presenta el trabajo de ASCAD. | Equipos de ANSSI y CEA estudian aprendizaje profundo sobre mediciones electromagnéticas de una implementación de AES. [13] |
| 2018 | Se publica RFC 8446, TLS 1.3. | El protocolo combina establecimiento de secretos, autenticación y cifrado autenticado. [6] |
| 2019 | Aron Gohr publica su estudio de Speck32/64 reducido. | Combina distinguidores neuronales y criptoanálisis convencional; uno de sus resultados aborda once de las veintidós rondas. [11] |
| 2023 | NIST actualiza editorialmente FIPS 197. | La revisión mejora la exposición sin cambiar técnicamente AES. [4] |
| 2024-08-13 | Se publican FIPS 203, FIPS 204 y FIPS 205. | ML-KEM establece secretos; ML-DSA y SLH-DSA permiten firmas digitales. [14] [15] [16] |
| 2025-07-31 | Se publica SP 800-63B-4. | La guía de autenticación exige almacenamiento de contraseñas resistente a pruebas fuera de línea. [8] |
| 2026-10-27 | NIST publica la versión final de IR 8547. | La transición poscuántica deja de describirse sólo mediante el borrador de 2024. [17] |

## Sustituir letras: por qué el idioma deja pistas

Un cifrado transforma un mensaje legible, llamado texto claro, en un texto cifrado. La clave selecciona la transformación. Para empezar utilizaremos el llamado cifrado César como modelo escolar de desplazamiento, sin atribuirle seguridad actual. Nuestro alfabeto contiene únicamente A–Z. No incluye Ñ ni vocales acentuadas; los espacios se conservan. Son convenciones del ejemplo, no una propuesta para representar correctamente todo el español.

Asignamos A = 0, B = 1 y así hasta Z = 25. Con desplazamiento 3, cada valor x se transforma mediante `c = (x + 3) mod 26`. La operación módulo devuelve el resto de la división. Al alcanzar el final del alfabeto se vuelve al principio: Z pasa a C porque `(25 + 3) mod 26 = 2`. Para recuperar el mensaje usamos `x = (c − 3) mod 26`.

Nuestro mensaje no sensible es `LA LUNA SALE`. El resultado es `OD OXQD VDOH`. Las dos apariciones de LA producen OD. La letra A siempre produce D. Un lector puede probar todos los desplazamientos: sólo existen veintiséis posibilidades, incluida la transformación que deja el texto intacto. Ni siquiera necesita aprendizaje automático. Un programa elemental puede enumerarlas y una persona reconocer la frase.

En una sustitución monoalfabética más general, cada letra se reemplaza por otra según una permutación. Aumenta el número de claves posibles, pero sobreviven las repeticiones y la distribución de frecuencias. También permanecen las longitudes de las palabras si se guardan los espacios. Shannon estudió cómo la redundancia del idioma reduce la incertidumbre de estos sistemas. La pista no está únicamente en cuántas veces aparece una letra, sino en qué secuencias resultan plausibles. [1]

Un modelo estadístico puede puntuar candidatos por su parecido con el español. Un modelo de lenguaje puede proponer palabras compatibles con un patrón. Ese uso de IA aprovecha estructura que el cifrado conserva. Una frase muy breve puede admitir varias soluciones razonables. El contexto ayuda a elegir, pero una respuesta convincente no garantiza que se haya recuperado el original.

La práctica educativa de César y sustitución permite observar esas pistas, comparar frecuencias y recibir comprobación inmediata. Su finalidad es comprender criptografía clásica. Resolver sus acertijos no equivale a vulnerar el cifrado moderno. Tampoco hace falta atribuir IA real a un ejercicio local que utiliza reglas y comprobaciones de respuesta.

## Shannon: seguridad perfecta y seguridad por coste de cálculo

En 1949, Claude Shannon publicó Communication Theory of Secrecy Systems en el Bell System Technical Journal. El artículo trasladó herramientas probabilísticas al estudio del secreto. Su pregunta era precisa: ¿cómo cambia el conocimiento del observador después de recibir un texto cifrado? En un sistema con secreto perfecto, observarlo no modifica las probabilidades de los posibles mensajes. Es una propiedad matemática bajo un modelo explícito. [1]

La libreta de un solo uso puede alcanzar esa propiedad si el material secreto es uniformemente aleatorio, independiente y tan largo como el mensaje. Debe permanecer secreto y utilizarse una sola vez. Distribuir y custodiar tanto material resulta costoso. Muchos sistemas prácticos utilizan claves mucho más pequeñas que los datos y buscan seguridad computacional: recuperar el secreto debe requerir un esfuerzo inalcanzable para el adversario previsto. Diffie y Hellman explicaban ya esta diferencia. [1] [2]

El secreto del algoritmo no debe sustituir al de la clave. Shannon analiza el caso en que el adversario conoce el sistema. Publicar especificaciones permite que personas independientes intenten encontrar defectos. Ese escrutinio no garantiza ausencia de fallos, pero evita confundir desconocimiento temporal con una base de seguridad. AES, TLS y los estándares poscuánticos que citamos tienen especificaciones abiertas. [1] [4] [6] [14]

### XOR con dos bytes: reversibilidad sin seguridad automática

XOR, representado por `⊕`, opera bit a bit. Produce 1 cuando los bits son diferentes y 0 cuando coinciden. Tiene una propiedad útil: `(P ⊕ K) ⊕ K = P`. Aplicar de nuevo el mismo material devuelve el original. Esa reversibilidad es una operación matemática, no una garantía suficiente para diseñar un cifrado.

Tomemos dos bytes que representan `HI` en ASCII: `48 49` en hexadecimal. Nuestro material de juguete es `A6 3C`. La combinación produce `EE 75`. Al combinar otra vez `EE 75` con `A6 3C` se recupera `48 49`. Todos estos números son públicos y sólo sirven para una demostración.

Ahora reutilizamos `A6 3C` con `HO`, representado por `48 4F`. Obtenemos `EE 73`. Si combinamos ambos resultados, la clave desaparece:

```text
EE 75 ⊕ EE 73 = 00 06
48 49 ⊕ 48 4F = 00 06
```

La igualdad general es `C1 ⊕ C2 = P1 ⊕ P2` cuando se reutiliza la misma secuencia XOR. El observador obtiene una relación entre los mensajes. Si conoce uno, puede deducir el otro en esas posiciones. No necesita IA para cancelar el material repetido. El error está en las condiciones de uso, no en una supuesta capacidad de entender cualquier secuencia cifrada.

Este ejemplo no implementa AES ni una libreta segura. Tampoco debe convertirse en una herramienta para proteger archivos. Enseña por qué la generación, el uso y la separación de las claves forman parte del problema. La operación XOR aparece dentro de construcciones seguras; su presencia aislada no hace segura una construcción inventada. [1] [4]

## Clave pública: acordar secretos y verificar firmas

La criptografía simétrica necesita que ambas partes dispongan del mismo secreto. En una red con muchos participantes, distribuir una clave diferente para cada relación resulta difícil. El artículo de Diffie y Hellman de 1976 responde a ese problema y al de las firmas digitales. Reconoce una propuesta relacionada de Ralph Merkle. La historia no se reduce a una persona que descubre de golpe toda la criptografía de clave pública. [2]

Un acuerdo de claves permite que dos participantes calculen un secreto común intercambiando valores públicos. La seguridad depende de que calcular ese secreto desde lo observado sea difícil. La autenticación añade otra exigencia: comprobar con quién se ha realizado el acuerdo. Sin ella, un intermediario activo puede establecer una relación separada con cada participante y hacerse pasar por el otro. [2] [6]

### Un acuerdo modular de juguete

Ana y Bruno acuerdan públicamente `p = 29` y `g = 2`. Ana elige el exponente privado `a = 5`; Bruno elige `b = 9`. Publican respectivamente:

```text
A = 2^5 mod 29 = 3
B = 2^9 mod 29 = 19
```

Ana calcula `19^5 mod 29 = 21`. Bruno calcula `3^9 mod 29 = 21`. Coinciden porque ambas operaciones corresponden a `2^(5 × 9) mod 29`. El ejemplo muestra un acuerdo sin enviar directamente el resultado compartido.

Estos parámetros son deliberadamente pequeños y completamente inseguros. Los exponentes pueden examinarse sin dificultad. El resultado 21 no es una clave utilizable. En protocolos reales se requieren grupos y parámetros adecuados, valores secretos impredecibles, validación y funciones de derivación de claves. También hace falta autenticar el intercambio. Ocultar las cuentas en una interfaz no corregiría ninguna de estas carencias. [2] [6]

RSA apareció en el artículo de Rivest, Shamir y Adleman publicado en 1978. Su construcción utiliza un módulo que es producto de números primos y operaciones de exponenciación modular. Conocer los factores permite obtener información privada necesaria para invertir la operación. Factorizar enteros grandes es, por tanto, una vía para atacar RSA. Eso no convierte todos los ataques a un esquema RSA en problemas equivalentes a factorizar. El formato, el relleno y el protocolo también importan. [3]

El artículo original es una fuente histórica, no una receta actual de implementación. Una aplicación moderna no debe cifrar números directamente con la fórmula escolar y asumir seguridad. También conviene distinguir la longitud del módulo de una medida de seguridad: «RSA-2048» no significa dos mil cuarenta y ocho bits de resistencia a búsqueda exhaustiva. Del mismo modo, los números que acompañan a AES y a una curva no se comparan directamente. [3] [17]

La criptografía de curvas elípticas utiliza operaciones en grupos de puntos. Sus versiones de acuerdo de claves y firma dependen de problemas de logaritmo discreto en esos grupos. TLS 1.3 incluye mecanismos de curvas elípticas, pero separa la elección del grupo, el cifrado simétrico y el algoritmo de firma. Hablar de «la clave del sitio» puede esconder varias claves con funciones y duraciones diferentes. [6] [17]

## AES, integridad, firmas y contraseñas

AES es un cifrador simétrico de bloques. Siempre transforma bloques de 128 bits. Sus variantes usan claves de 128, 192 o 256 bits. El sufijo de AES-256 indica la longitud de clave, no un bloque mayor. El diseño combina sustituciones no lineales, movimientos de bytes, mezclas y adiciones de material derivado de la clave. La repetición de rondas dificulta explotar las relaciones simples que sobrevivían en César. [4]

Rijndael fue diseñado por Joan Daemen y Vincent Rijmen. La selección de NIST incorporó evaluación pública y trabajo institucional. FIPS 197 remite al informe de desarrollo firmado por James Nechvatal, Elaine Barker y otros integrantes del equipo. La normalización también tiene autoría: redactar, comparar, revisar y mantener estándares hace posible que implementaciones distintas puedan interoperar. La actualización de 2023 no cambió técnicamente el algoritmo. [4]

### Cifrado autenticado y el nonce de AES-GCM

Aplicar AES a bloques no define por sí solo cómo proteger un documento completo. Un modo de operación determina cómo tratar los datos y otros valores. AES-GCM es una construcción de cifrado autenticado con datos asociados, abreviada AEAD. Produce texto cifrado y una etiqueta de autenticación. Los datos asociados pueden mantenerse visibles, pero quedan incluidos en la comprobación de integridad; por ejemplo, una cabecera de protocolo. [7]

El receptor debe verificar la etiqueta y rechazar el mensaje si la comprobación falla. No debe presentar como válido el contenido recuperado antes de esa verificación. La etiqueta aporta una garantía relacionada con la posesión de la clave compartida; no es una firma pública atribuible de forma exclusiva a una de las partes. Ambas conocen esa clave. [6] [7]

En GCM hay que evitar repetir el nonce o vector de inicialización bajo una misma clave. El nonce no necesita ser secreto. Su unicidad debe asegurarse en todo el sistema, incluidos varios procesos, reinicios y restauraciones. Repetirlo puede comprometer tanto la confidencialidad como la autenticación. NIST dedica una sección y un apéndice a esta condición. «Usamos AES-256» no responde a la pregunta de si el programa la cumple. [7]

La gestión de claves comprende generación aleatoria adecuada, almacenamiento protegido, permisos y límites de uso. Incluye retirar claves comprometidas y actualizar las claves de tráfico según el protocolo. Rotar una clave no deshace una filtración pasada ni convierte un nonce repetido en aceptable. TLS 1.3 especifica mensajes de actualización y derivación para que los extremos mantengan el mismo estado. Inventar una rotación independiente puede romper el protocolo. [6] [7] [17]

### Un hash detecta diferencias; no identifica por sí solo al autor

Una función hash criptográfica transforma datos de longitud variable en un resumen de longitud fija. SHA-256 produce 256 bits. Para los ejemplos siguientes se calculó el resumen de los bytes ASCII exactos, sin comillas ni salto de línea. La puntuación forma parte de los datos. [5]

```text
LUNA
66f7c3f38607d52236f747252c8feba4866900d6c174ecfd2e0dffbc608b1623

LUNA.
8249d05680f7aeb85aabf2986e1c661fd07293b14585d46f983c2b728283fe45
```

El punto final cambia el resumen. Conservar un valor de referencia obtenido de manera fiable permite detectar que el archivo recibido es distinto. Pero si una persona maliciosa reemplaza tanto el archivo como el resumen publicado al lado, la comparación no autentica su procedencia. Para ese objetivo hace falta proteger el valor de referencia mediante otro mecanismo, como una firma o un canal autenticado. [5] [6]

Un hash no se «descifra»: no es un cifrado reversible. Puede comprobarse si una entrada candidata produce un resumen determinado. La resistencia a preimagen consiste en dificultar encontrar una entrada para un resumen dado. La resistencia a colisiones dificulta encontrar dos entradas distintas con el mismo resumen. Son objetivos diferentes; las colisiones existen porque el espacio de entradas es mayor, pero encontrarlas debe resultar difícil. [14] [17]

Una firma digital utiliza una clave privada para firmar y una pública para verificar. Vincula una comprobación al mensaje y a esa clave. Su valor depende también de saber a quién pertenece la clave pública y de cómo se custodia la privada. **Firmar no oculta el contenido.** Un documento firmado puede ser enteramente público. Los estándares de firma poscuántica conservan esta función; no son sustitutos de AES para cifrar archivos. [15] [16]

### Sal y coste para proteger contraseñas

Una contraseña humana no equivale a una clave elegida uniformemente al azar. Las personas reutilizan palabras, fechas y transformaciones previsibles. Si un sistema guarda verificadores de contraseñas, debe emplear un esquema específico de hash de contraseñas con sal y coste de cálculo. Aplicar una sola vez SHA-256 a una contraseña no cumple esa función de encarecimiento. [8]

La sal es un valor no secreto asociado a cada contraseña. Reduce la reutilización de cálculos entre cuentas y evita que contraseñas iguales tengan necesariamente el mismo verificador. No transforma una elección previsible en un secreto aleatorio. Una función de derivación adecuada para contraseñas añade un coste por intento. El esquema y sus parámetros deben conservarse para poder actualizar la protección. [8]

NIST distingue las pruebas contra un servicio conectado de las pruebas fuera de línea tras obtener una base de verificadores. En el primer caso se pueden limitar los intentos. En el segundo, el servicio ya no controla directamente el ritmo de cálculo. La longitud, la imprevisibilidad, el almacenamiento y la autenticación multifactor atienden partes diferentes de ese riesgo. [8]

### TLS: una conexión necesita autenticar a la otra parte

TLS 1.3 muestra cómo encajan estas funciones en una comunicación real. En una conexión basada en certificados, el servidor presenta información que vincula su identidad con una clave pública. El cliente debe validar la confianza y la identidad del destino conforme al protocolo de aplicación. El servidor también demuestra posesión de la clave privada mediante una firma sobre el intercambio. Aceptar cualquier certificado sin comprobarlo elimina una parte necesaria de la protección. [6]

El acuerdo de secretos proporciona material que se transforma mediante derivación en claves de tráfico. Cliente y servidor utilizan claves separadas para cada dirección. Los mensajes Finished comprueban el intercambio y vinculan la negociación a los secretos establecidos. Después, el protocolo de registros protege los datos con AEAD y construye nonces a partir del estado y de números de secuencia. La autenticación y el cifrado cumplen funciones coordinadas. [6]

TLS 1.3 también contempla autenticación mediante secretos previamente compartidos. La elección entre modalidades afecta a las propiedades obtenidas. Una firma RSA en la autenticación no significa que todos los datos de la sesión se cifren con RSA. La especificación separa algoritmos de firma, mecanismos de establecimiento y parejas de AEAD con función de derivación. Es necesario identificar cada componente antes de evaluar un riesgo. [6]

Una conexión cifrada tampoco garantiza que la aplicación sea honesta, que su código carezca de errores o que el equipo del usuario esté libre de programas maliciosos. El canal protege datos entre sus extremos; cada extremo puede leer lo que recibe legítimamente. La autenticación del servidor y la autenticación de una persona que inicia sesión son problemas relacionados, pero no intercambiables. [6] [8]

## Cómo puede la IA «romper» la criptografía actual

«Romper» puede significar recuperar un mensaje, encontrar una contraseña, identificar una clave de un dispositivo o demostrar un ataque matemático contra un algoritmo. Mezclar esos resultados produce titulares engañosos. La IA es una familia de técnicas para ajustar modelos a datos y utilizarlos en tareas posteriores. Su utilidad depende de que haya una regularidad aprovechable y de que las condiciones del experimento correspondan al sistema atacado.

![Tres escenas separadas muestran secretos humanos previsibles junto a un cifrado clásico, una clave protegida que mantiene cerrado un candado y una persona que compara redes neuronales con un equipo cuántico distinto.](../sitio/assets/img/explicacion-criptografia.webp)

*Figura. La clave y el sistema también importan: una contraseña previsible o una fuga de implementación ofrece información adicional al adversario. La IA puede analizar patrones; la computación cuántica utiliza otro modelo de cálculo. Ilustración conceptual original. [8] [11] [13] [17]*

La comparación útil no es «humano frente a máquina inteligente», sino qué información recibe cada método. Un texto con frecuencias visibles ofrece pistas lingüísticas. Una clave filtrada ofrece el secreto directamente. Una medición electromagnética puede revelar operaciones internas. Un texto cifrado por un esquema moderno bien utilizado plantea otro problema. [1] [4] [11] [13]

| Situación | Aporte posible del aprendizaje | Qué permite afirmar |
| --- | --- | --- |
| César o sustitución | Clasificar candidatos según el idioma y sus patrones. | Se aprovecha estructura que el cifrado clásico conserva. [1] |
| Contraseñas humanas | Generar candidatos probables a partir de distribuciones aprendidas. | Se mejora una estrategia de adivinación bajo un presupuesto de intentos. [8] [12] |
| Implementación con fugas físicas | Relacionar trazas medidas con valores sensibles. | Se ataca una implementación y un modelo de acceso determinados. [13] |
| Cifrador de rondas reducidas | Aprender distinguidores y orientar búsqueda de claves. | El resultado depende del algoritmo, las rondas y los datos elegidos. [11] |
| Clave expuesta o programa defectuoso | Ayudar a analizar el sistema que utiliza la criptografía. | Obtener el secreto por el entorno no demuestra invertir el algoritmo. [4] [14] |
| AES, RSA o ECC bien utilizados | La investigación puede proponer y evaluar ataques nuevos. | Los experimentos anteriores no establecen una ruptura matemática genérica. [11] [12] [13] |

### Aprender contraseñas: el resultado real de PassGAN

Briland Hitaj, Paolo Gasti, Giuseppe Ateniese y Fernando Perez-Cruz presentaron PassGAN inicialmente en 2017. El sistema utiliza una red generativa adversaria para aprender propiedades de contraseñas procedentes de conjuntos filtrados. Después genera cadenas candidatas. La versión ampliada abierta describe cambios de implementación y comparaciones con otras estrategias. No conviene mezclar los resultados numéricos de versiones diferentes. [12]

El modelo no recibe un archivo AES y deduce su clave aleatoria por comprender el lenguaje. Aprende preferencias humanas. Si muchas personas construyen secretos siguiendo patrones parecidos, los candidatos basados en esos patrones pueden superar una búsqueda que examine combinaciones sin orden útil. Comprobar un candidato requiere el verificador correspondiente o una forma de validar el resultado. [8] [12]

El éxito depende del conjunto de entrenamiento, del conjunto de prueba y del número de candidatos generados. También depende del coste del esquema que procesa la contraseña. Un porcentaje medido en un conjunto concreto no es la probabilidad universal de recuperar cualquier contraseña. Una clave realmente aleatoria no comparte automáticamente la distribución de las elecciones humanas que aprendió el modelo. [8] [12]

Esta distinción afecta a los archivos protegidos mediante contraseña. Si la aplicación deriva una clave desde una contraseña previsible, acertarla puede dar acceso al archivo aunque el cifrado simétrico funcione correctamente. La debilidad relevante puede estar en la entropía inicial y en el coste de derivación. Llamar a ese resultado «la IA descifró AES» oculta dónde se ganó la ventaja.

### Aprender fugas: AES dentro de un dispositivo físico

Los dispositivos consumen energía y emiten señales mientras calculan. El tiempo de ejecución, la actividad de memoria o las emisiones electromagnéticas pueden depender de valores secretos. Un canal lateral utiliza esas dependencias como información adicional. FIPS 197 advierte que implementar correctamente la transformación de AES no basta para evitar ataques contra su realización física o informática. [4]

El estudio que introdujo ASCAD reúne trabajo de Ryad Benadjila, Emmanuel Prouff y Rémi Strullu, de ANSSI, con Eleonora Cagli y Cécile Dumas, de CEA. Estas investigadoras son coautoras de un trabajo concreto y reproducible, no nombres añadidos sin relación con el mecanismo. El equipo estudió redes y publicó una base de mediciones para comparar métodos sobre una implementación enmascarada de AES. [13]

En el modelo perfilado, el evaluador dispone de un dispositivo o entorno de entrenamiento que permite asociar señales a valores conocidos. Aprende una relación y la aplica a observaciones de interés. ASCAD utiliza trazas electromagnéticas de un microcontrolador y analiza variables sensibles de la primera ronda. Sus experimentos principales se centran en una posición determinada del estado. Clasificar esa información no equivale por sí solo a recuperar cualquier clave completa desde cualquier dispositivo. [13]

La cantidad y calidad de las mediciones, la sincronización, el ruido y las diferencias entre dispositivos cambian el resultado. Las contramedidas también modifican el problema. Un experimento exitoso sobre una implementación concreta obliga a mejorarla y evaluarla; no prueba que AES, considerado como transformación ideal sin fugas, haya perdido su seguridad general. [4] [13]

### Aprender un distinguidor: Gohr y las rondas reducidas

El autor del trabajo de 2019 es **Aron Gohr**. Su estudio utiliza Speck32/64, un cifrador distinto de AES. Una red aprende a distinguir ciertas distribuciones producidas por versiones reducidas del cifrador frente a datos aleatorios. Un distinguidor produce una ventaja estadística en una tarea definida; no es automáticamente un descifrador. [11]

Gohr combina esos modelos con técnicas de criptoanálisis diferencial y búsqueda de claves. Uno de los resultados estudia once de las veintidós rondas de Speck32/64 y requiere textos claros elegidos. El adversario dispone, por tanto, de acceso a resultados de cifrar entradas construidas con condiciones específicas. No se trata de observar una única comunicación desconocida y pedir a una red que la traduzca. [11]

Reducir rondas permite estudiar cuánto margen de seguridad aporta el diseño completo. Es una práctica legítima de investigación. El número de rondas forma parte del resultado, igual que el presupuesto de datos y de cálculo. Trasladar una mejora en Speck reducido a una afirmación sobre AES completo elimina precisamente las condiciones que hacen interpretable el experimento. [4] [11]

### Claves filtradas, errores y respuestas plausibles

Los sistemas pueden fallar antes de que alguien necesite criptoanálisis: una clave puede quedar expuesta, una implementación puede filtrar información o un protocolo puede omitir una comprobación necesaria. Una herramienta de IA puede ayudar a revisar información, pero la categoría del fallo sigue siendo la del mecanismo utilizado. Los estándares AES y ML-KEM distinguen conformidad con el algoritmo de seguridad de la implementación y del sistema completo. [4] [14]

Para evaluar una noticia conviene identificar el algoritmo exacto, sus parámetros y las condiciones de acceso. Después se pregunta si el resultado recupera texto, clasifica muestras, reduce el rango de una clave o obtiene un secreto completo. También importa comparar con métodos convencionales y separar los datos de entrenamiento de las pruebas. Los trabajos de Gohr y ASCAD permiten discutir estos puntos porque describen sus experimentos. [11] [13]

Atribuir a la IA una capacidad demostrada de descifrado general de AES-256, RSA-2048 o ECC correctamente empleados excede los resultados aquí documentados. Tampoco esos experimentos prueban que futuros avances sean imposibles. La seguridad computacional exige investigación continua, revisión de supuestos y sistemas capaces de actualizarse. Un texto producido con confianza por un modelo conversacional no sustituye una demostración verificable.

## Shor y Grover: dos amenazas cuánticas diferentes

Shor presentó en 1994 algoritmos cuánticos para factorizar enteros y calcular logaritmos discretos de manera eficiente en el modelo correspondiente. Su versión ampliada desarrolla esos mecanismos. El efecto sobre RSA es directo: obtener los factores del módulo permite comprometer la base matemática que protege la clave. El logaritmo discreto amenaza acuerdos de tipo Diffie–Hellman y sistemas de curvas elípticas. [9] [17]

La condición es disponer de una computadora cuántica suficientemente grande y tolerante a fallos para ejecutar el cálculo relevante. El número bruto de cúbits anunciado por un dispositivo no demuestra esa capacidad. Hay que sostener operaciones fiables y controlar errores durante una computación extensa. El informe de transición de NIST de 2026 distingue expresamente una computadora cuántica relevante para el criptoanálisis de los dispositivos existentes. [9] [17]

Una red neuronal puede ejecutarse en procesadores convencionales o aceleradores. Más parámetros, más entrenamiento o más GPU no la convierten en una ejecución del algoritmo cuántico de Shor. Una simulación clásica de un pequeño circuito cuántico tampoco entrega automáticamente la ventaja de una máquina cuántica a escala criptográfica.

Grover, en 1996, propuso una aceleración cuadrática para búsqueda no estructurada. Si se examina idealmente un espacio de N posibilidades con un verificador adecuado, el orden de consultas pasa de N a la raíz de N. Aplicado como referencia a búsqueda de claves de k bits, se habla de un orden de `2^(k/2)` consultas cuánticas. Es una simplificación del modelo de búsqueda, no una estimación de segundos de ataque. [10]

Cada consulta requiere implementar el verificador mediante un circuito cuántico. También cuentan la profundidad, la corrección de errores y las limitaciones de paralelización. Por eso «Grover divide por dos los bits» no debe traducirse en que AES-128 ya está roto ni en una fecha de caducidad universal. NIST mantiene AES dentro de las primitivas simétricas de su planificación poscuántica; el cambio de clave pública y la evaluación simétrica no siguen el mismo razonamiento. [10] [17]

### Capturar ahora para descifrar después

El riesgo conocido como harvest now, decrypt later consiste en conservar comunicaciones cifradas con la esperanza de recuperar sus secretos cuando exista capacidad cuántica suficiente. Un historial médico o un secreto industrial puede necesitar confidencialidad mucho después de la vida del equipo que lo transmitió. La migración tarda tiempo; esperar a una demostración práctica podría dejar expuestos datos ya capturados. [17]

El secreto hacia adelante de protocolos clásicos protege frente a determinados compromisos posteriores de claves de larga duración cuando se eliminan los secretos efímeros. Pero un futuro ataque cuántico contra el intercambio público capturado plantea otra amenaza. Proteger los datos con AES no basta si el atacante puede reconstruir la clave de sesión atacando su establecimiento. [6] [17]

Las firmas requieren otra planificación. Su función no es ocultar mensajes capturados: una falsificación futura puede comprometer confianza en actualizaciones, documentos o identidades. Dispositivos que verifican software durante muchos años pueden necesitar renovar su mecanismo de confianza antes de que aparezca una computadora cuántica relevante. [17]

## Poscuántica: estándares disponibles y transición verificada

La criptografía poscuántica busca algoritmos ejecutables en computadoras convencionales que resistan también los ataques cuánticos conocidos. PQC no es distribución cuántica de claves, o QKD. Esta última utiliza comunicación cuántica y requisitos físicos específicos; los estándares aquí descritos son algoritmos informáticos de clave pública. El término «poscuántico» tampoco significa esperar a después de construir una computadora cuántica. [14] [17]

El 13 de agosto de 2024 NIST publicó tres estándares finales. **ML-KEM**, especificado en FIPS 203 y derivado de CRYSTALS-Kyber, establece un secreto compartido mediante encapsulación y desencapsulación. Su seguridad se relaciona con el problema de aprendizaje con errores sobre módulos. El secreto resultante se utiliza dentro de construcciones y protocolos que pueden cifrar y autenticar datos con criptografía simétrica. El KEM no sustituye por sí solo todas esas funciones. [14]

**ML-DSA**, de FIPS 204, deriva de CRYSTALS-Dilithium y permite generar y verificar firmas basadas en retículas. **SLH-DSA**, de FIPS 205, deriva de SPHINCS+ y utiliza una construcción de firmas basada en hashes sin estado persistente de uso entre firmas. Esa descripción no significa que se pueda firmar publicando simplemente el SHA-256 de un documento: el estándar define un esquema completo con claves y verificaciones. [15] [16]

La consulta del **12 de diciembre de 2026** confirma que las fichas siguen identificando esos documentos como estándares finales. FIPS 203 muestra un aviso sobre futuras correcciones fechado en noviembre de 2025. FIPS 204 incorpora un aviso de cuestiones menores actualizado en julio de 2026. Una implementación debe seguir las aclaraciones y versiones pertinentes; un aviso editorial no debe transformarse sin evidencia en una noticia de ruptura criptográfica. [14] [15]

La página del proyecto de NIST, actualizada el 10 de diciembre de 2026, mantiene a los tres como base de los despliegues. Describe Falcon y HQC como seleccionados para estandarización todavía en desarrollo. Ser seleccionado y tener un estándar final publicado son estados distintos. Esta fotografía documental corresponde a la fecha de consulta, no a una promesa sobre futuras publicaciones. [18]

IR 8547 merece una precisión temporal. La versión consultada es **final y fue publicada el 27 de octubre de 2026**. El borrador inicial de noviembre de 2024 es un antecedente, no su estado actual. Entre sus autores figura Angela Robinson junto con Dustin Moody, Ray Perlner, Andrew Regenscheid y David Cooper. El documento aborda algoritmos, protocolos, bibliotecas e infraestructura de confianza; migrar no consiste únicamente en cambiar una cadena en una configuración. [17]

El informe prevé deprecar criptografía de clave pública vulnerable a ataques cuánticos después de 2030 y desautorizar su uso bajo estándares y guías de NIST después de 2035. Contempla plazos anteriores para sistemas federales estadounidenses de mayor sensibilidad. Son criterios de transición con un ámbito institucional determinado, no una predicción de que en una fecha exacta aparecerá una máquina capaz de romper todas las claves. [17]

Un inventario debe distinguir qué datos necesitan secreto prolongado, cómo se establecen sus claves y quién verifica sus firmas. También debe identificar equipos difíciles de actualizar. Los protocolos híbridos pueden combinar componentes clásicos y poscuánticos, pero la combinación necesita un diseño analizado. Concatenar algoritmos de manera improvisada no hereda automáticamente sus garantías. La nueva matemática seguirá necesitando aleatoriedad, autenticación, implementaciones sin fugas y mantenimiento. [14] [17]

## Glosario para leer resultados de criptoanálisis

**AEAD.** Cifrado autenticado con datos asociados: protege contenido y comprueba integridad, incluyendo datos visibles designados por el protocolo. [7]

**Canal lateral.** Información observada en la realización de un cálculo, como tiempo, consumo o emisiones, que puede depender de secretos. [13]

**Clave.** Valor que selecciona o controla operaciones criptográficas; sus requisitos dependen de su función. Una clave pública puede difundirse; una privada debe custodiarse. [14]

**Distinguidor.** Procedimiento que identifica con ventaja estadística cuál de dos distribuciones produjo unas muestras en un experimento definido. [11]

**Entropía.** Medida de incertidumbre de una distribución. Contar caracteres no basta para medir lo imprevisible que es una elección humana. [1] [8]

**Hash.** Función que obtiene un resumen de longitud fija; no es un cifrado reversible ni una firma por sí sola. [5]

**KDF.** Función de derivación de claves. Las construcciones para contraseñas deben añadir un coste adecuado; otras KDF se emplean para derivar claves de secretos ya establecidos. [6] [8]

**KEM.** Mecanismo de encapsulación de claves con generación, encapsulación y desencapsulación para establecer un secreto compartido. [14]

**Nonce.** Valor cuya repetición debe evitarse dentro del ámbito que exige el esquema; en GCM ese ámbito incluye una misma clave. [7]

**Secreto perfecto.** Propiedad según la cual observar el texto cifrado no cambia las probabilidades de los posibles textos claros bajo el modelo del sistema. [1]

## Actividades: observar condiciones, no perseguir cuentas ajenas

### Desplazar y reconocer patrones

Escribe `LA LUNA SALE` y aplica el desplazamiento 3 usando únicamente A–Z. Comprueba que obtienes `OD OXQD VDOH`. Explica por qué las repeticiones del original permanecen visibles en el patrón. Después considera una frase de dos letras: ¿bastaría que un candidato parezca una palabra para asegurar que era el original?

La respuesta debe separar dos criterios: que el candidato sea compatible con el cifrado y que exista evidencia suficiente para elegirlo entre otros. Una clasificación lingüística puede ayudar con el segundo criterio, pero no convierte automáticamente una conjetura en certeza.

### Cancelar el material repetido

Con los dos pares de bytes del ejemplo XOR, comprueba `EE 75 ⊕ EE 73`. Explica por qué aparece el mismo resultado que con `48 49 ⊕ 48 4F`. Identifica la condición que permitió cancelar la clave. No introduzcas mensajes privados ni utilices esta construcción para guardar archivos.

### Autenticar el acuerdo

Ana y Bruno obtuvieron 21 con el acuerdo modular de juguete. Señala qué parte de las cuentas demuestra que coinciden y qué parte verifica la identidad de la otra persona. La segunda no está incluida: el ejercicio carece de autenticación. Describe por qué un protocolo necesita añadirla aunque ambos extremos puedan realizar correctamente sus operaciones.

### Leer un titular sobre IA

Compara estas afirmaciones: «el modelo genera contraseñas candidatas», «el modelo clasifica trazas de una implementación» y «el modelo descifra cualquier archivo AES». Para cada una indica qué datos de entrada harían falta y qué resultado habría que medir. Utiliza PassGAN, ASCAD y Gohr como casos documentados, sin descargar bases de contraseñas ni ejecutar ataques. [11] [12] [13]

### Elegir la función correcta

Un archivo público requiere comprobar su autoría; una conversación requiere confidencialidad; una base de cuentas necesita verificar contraseñas. Asocia cada necesidad con firmas, AEAD o un esquema de hash de contraseñas con sal y coste. Explica por qué publicar un hash junto al archivo no resuelve por sí solo la autoría. Después identifica qué parte de una conexión TLS podría necesitar una transición poscuántica aunque el cifrado simétrico siga siendo AES. [6] [8] [17]

## Referencias

Fuentes abiertas consultadas el 12 de diciembre de 2026. Los ejemplos y la exposición son originales. Las publicaciones históricas describen propuestas de su época; las recomendaciones operativas se apoyan en los estándares y guías indicados.

[1]: https://pages.cs.wisc.edu/~rist/642-spring-2014/shannon-secrecy.pdf "Communication Theory of Secrecy Systems"
[2]: https://ee.stanford.edu/~hellman/publications/24.pdf "New Directions in Cryptography"
[3]: https://people.csail.mit.edu/rivest/Rsapaper.pdf "A Method for Obtaining Digital Signatures and Public-Key Cryptosystems"
[4]: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf "Advanced Encryption Standard"
[5]: https://csrc.nist.gov/pubs/fips/180-4/upd1/final "Secure Hash Standard"
[6]: https://www.rfc-editor.org/rfc/rfc8446 "The Transport Layer Security Protocol Version 1.3"
[7]: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf "Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode and GMAC"
[8]: https://pages.nist.gov/800-63-4/sp800-63b.html "Digital Identity Guidelines: Authentication and Authenticator Management"
[9]: https://arxiv.org/abs/quant-ph/9508027 "Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer"
[10]: https://arxiv.org/abs/quant-ph/9605043 "A fast quantum mechanical algorithm for database search"
[11]: https://eprint.iacr.org/2019/037 "Improving Attacks on Round-Reduced Speck32/64 using Deep Learning"
[12]: https://arxiv.org/abs/1709.00440 "PassGAN: A Deep Learning Approach for Password Guessing"
[13]: https://eprint.iacr.org/2018/053 "Study of Deep Learning Techniques for Side-Channel Analysis and Introduction to ASCAD Database"
[14]: https://csrc.nist.gov/pubs/fips/203/final "Module-Lattice-Based Key-Encapsulation Mechanism Standard"
[15]: https://csrc.nist.gov/pubs/fips/204/final "Module-Lattice-Based Digital Signature Standard"
[16]: https://csrc.nist.gov/pubs/fips/205/final "Stateless Hash-Based Digital Signature Standard"
[17]: https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf "Transition to Post-Quantum Cryptography Standards"
[18]: https://csrc.nist.gov/projects/post-quantum-cryptography "Post-Quantum Cryptography PQC"
