# Ciberseguridad: historia, permisos, software y recuperación

La ciberseguridad protege el uso de los sistemas y la información de los que dependen personas y organizaciones. Un documento puede necesitar lectura pública y edición restringida. Un catálogo debe conservar sus datos y estar disponible cuando alguien lo consulta. Una cuenta válida puede tener permiso para corregir una ficha, pero no para cambiar quién administra la colección. Diseñar esas diferencias exige decisiones sobre programas, equipos, responsabilidades y procedimientos. [1] [2] [5]

La criptografía aporta mecanismos para proteger mensajes y comprobar autenticidad, desarrollados en otro capítulo del portal. La seguridad de un sistema incluye también lo que ocurre antes y después de usarlos: quién obtiene una sesión, qué acciones permite, qué componentes se actualizan y cómo se restaura el servicio. Un canal cifrado puede transportar una operación que el usuario nunca debió poder realizar. [7] [11] [12]

Esta lectura conecta la protección de computadoras compartidas con los permisos de aplicaciones, el desarrollo seguro y la respuesta a incidentes. Los ejemplos pertenecen a una biblioteca ficticia. Su matriz de acceso, sus alertas y sus tiempos de recuperación son ejercicios originales sobre papel. No describen cuentas, registros de visitantes ni un backend implementado en computo.org.

## 1. Compartir una computadora cambió el problema

Los sistemas de tiempo compartido permitieron que personas situadas en terminales distintas utilizaran una misma computadora. Cada programa debía recibir recursos sin acceder de manera indebida a los de otros usuarios. El problema incluía archivos, memoria, instrucciones privilegiadas y comunicaciones. Una comprobación de entrada resultaba insuficiente si después un programa podía leer cualquier dirección o alterar el sistema operativo. [1] [2]

El informe Security Controls for Computer Systems, fechado el 11 de febrero de 1970, recoge el trabajo de un grupo del Defense Science Board presidido por Willis H. Ware. Estudió sistemas multiacceso y reunió aspectos técnicos con protección física, personal y administración. La separación entre usuarios dependía del conjunto, no sólo de un programa añadido al final. [1]

La fecha importa para leerlo. Sus diagnósticos sobre las limitaciones de equipos y procedimientos pertenecen a aquel contexto histórico. Su valor para entender el problema está en mostrar las dependencias: un control de software puede perder utilidad si otra persona manipula el equipo, si se entrega un soporte al destinatario equivocado o si la administración asigna permisos excesivos. [1]

La protección necesita identificar una parte del sistema que pueda hacer cumplir las reglas. El sistema operativo controla operaciones que un programa ordinario no puede concederse por sí mismo. Si una aplicación pide abrir un archivo, debe existir una mediación efectiva entre la petición y el recurso. Saltzer y Schroeder desarrollaron esta relación entre mecanismos, políticas y organización de la protección. [2]

Una política expresa qué se desea permitir. Un mecanismo hace cumplir esa decisión. «Sólo el equipo de catalogación puede modificar fichas» es una política incompleta: todavía faltan los borradores asignados, las sustituciones y las acciones concretas. Una comprobación de permisos por archivo es un mecanismo posible. El diseño debe conectar ambos sin dejar rutas alternativas desprotegidas. [2] [11]

## 2. Saltzer y Schroeder: principios que se pueden poner a prueba

Jerome H. Saltzer y Michael D. Schroeder publicaron en 1975 The Protection of Information in Computer Systems. Su explicación distingue daños como la divulgación no autorizada, la modificación indebida y la denegación de uso. Presenta principios de diseño que permiten examinar decisiones concretas, más allá de elegir una herramienta de seguridad. [2]

Los ocho principios siguientes se explican con ejemplos originales de la biblioteca. La última columna propone preguntas para revisar el diseño; no reproduce los casos de la publicación histórica.

| Principio | Decisión en la biblioteca ficticia | Pregunta de comprobación |
|---|---|---|
| Economía de mecanismo | Una regla común determina si se puede modificar un borrador | ¿Hay excepciones duplicadas que nadie entiende? |
| Denegación por defecto | Una acción nueva empieza sin permiso hasta definirlo | ¿Qué ocurre si ninguna regla coincide? |
| Mediación completa | Cada petición de edición comprueba recurso y acción | ¿Se puede llegar al mismo dato por otra descarga? |
| Diseño abierto | La protección depende de controles revisables y secretos gestionados, no de ocultar cómo funciona | ¿Seguiría siendo segura si se conociera el diseño? |
| Separación de privilegios | Publicar exige una revisión distinta de la edición | ¿Una sola cuenta puede saltarse toda la aprobación? |
| Mínimo privilegio | El editor sólo modifica los borradores asignados | ¿Conserva permisos de una tarea que terminó? |
| Mínimo mecanismo compartido | Las tareas independientes comparten sólo lo necesario | ¿Un fallo en una función expone recursos ajenos? |
| Aceptabilidad psicológica | La interfaz explica claramente por qué una operación se deniega | ¿El procedimiento induce a compartir cuentas para trabajar? |

La economía no exige que todo sistema sea pequeño. Favorece que las partes de las que depende la protección sean comprensibles y revisables. Multiplicar reglas especiales puede volver difícil comprobar qué permiso prevalece. Una función de autorización común ayuda, siempre que todas las rutas la utilicen correctamente. [2] [11]

La denegación por defecto necesita incluir los errores. Si el servicio encargado de conocer los permisos no responde, conceder acceso por comodidad puede convertir una avería en divulgación. El diseño debe definir una salida segura y un procedimiento de continuidad compatible con el servicio. En aplicaciones críticas también importa cómo se mantiene la disponibilidad sin abrir permisos indiscriminados. [2] [8] [11]

El diseño abierto permite discutir y evaluar los mecanismos. Las claves, credenciales y otros secretos siguen necesitando protección. Publicar el algoritmo de un mecanismo no implica publicar sus secretos operativos. Tampoco convierte automáticamente en seguro un proyecto cuyo código se puede leer: hacen falta revisión, mantenimiento y comprobaciones del comportamiento. [2] [10]

La aceptabilidad psicológica tiene consecuencias técnicas. Si una tarea legítima requiere tantos obstáculos que todos usan la misma cuenta privilegiada, se pierde separación y atribución. Un buen procedimiento debe permitir trabajar con los permisos adecuados y entender los fallos. Las decisiones de interfaz forman parte del sistema de protección. [2] [11]

## 3. Denning: observar anomalías sin confundirlas con culpabilidad

Dorothy E. Denning publicó An Intrusion-Detection Model en febrero de 1987. El artículo organiza un sistema de detección a partir de registros de auditoría, sujetos, objetos, perfiles, anomalías y reglas. La idea es analizar cómo se utilizan los recursos y señalar comportamientos que merecen atención. [3]

Un sujeto puede ser una persona o un proceso que realiza operaciones. Un objeto es el recurso sobre el que actúa. Los registros aportan hechos observables: qué operación se pidió, sobre qué recurso y en qué momento. Un perfil resume comportamientos que sirven como referencia para detectar desviaciones. [3]

La autora también considera cambios legítimos. Aprender a usar una aplicación, asumir otra tarea o actualizar un programa puede alterar el comportamiento habitual. Una anomalía es una diferencia respecto de una referencia; determinar si corresponde a una intrusión exige contexto adicional. Esta distinción sigue siendo útil al evaluar alertas basadas en reglas o aprendizaje. [3] [6]

En la biblioteca, una importación autorizada puede modificar muchas fichas durante una mañana. La misma cantidad de cambios realizada por una cuenta que sólo corrige una ficha semanal merece revisión. El número por sí solo no resuelve el caso. Hay que conocer la tarea aprobada, los recursos afectados y si las modificaciones cumplen el procedimiento editorial.

El diseño de detección depende de la calidad del registro y de la respuesta posterior. Una alerta sin destinatario, sin contexto o sin una forma de investigar sólo añade trabajo. NIST recomienda ajustar la monitorización para gestionar falsos positivos y falsos negativos. La sección numérica de este capítulo muestra por qué ambos importan. [6]

## 4. Del gusano Morris a la coordinación de incidentes

El Software Engineering Institute fecha el lanzamiento del gusano Morris el 2 de noviembre de 1988. Después del incidente, DARPA pidió al instituto crear una capacidad coordinada de respuesta. Así surgió CERT/CC en Carnegie Mellon, con una función de enlace entre quienes reportaban problemas y quienes podían corregirlos. [4]

La coordinación responde a un problema distribuido. Una vulnerabilidad puede afectar a organizaciones que no comparten administración. El fabricante conoce el producto, cada operador conoce su instalación y una persona investigadora puede haber identificado la causa. Reunir esos conocimientos permite preparar avisos, correcciones y acciones coherentes. [4]

Una nota de vulnerabilidad necesita distinguir producto, versión afectada, condiciones y medidas disponibles. Un informe ambiguo puede llevar a corregir el componente equivocado o a dar por resuelto un problema que permanece. La respuesta también requiere un canal fiable para intercambiar información sin publicar innecesariamente datos sensibles. [4] [10]

El episodio muestra una ampliación del campo: proteger el sistema incluye prepararse para que falle una defensa. La organización debe decidir quién recibe un aviso, cómo se evalúa su alcance y quién autoriza cambios. La respuesta a incidentes desarrolló un trabajo profesional propio, conectado con administración, desarrollo y dirección. [4] [6]

## 5. Activos, daños y decisiones de riesgo

Un activo es algo que la organización necesita proteger para cumplir su función. En una biblioteca incluye el catálogo, los borradores, las credenciales y la capacidad de prestar servicio. También incluye documentación de recuperación y conocimiento operativo. Una lista de equipos ayuda, pero no explica por sí sola qué consecuencias tiene perderlos. [5] [17]

La confidencialidad se relaciona con el acceso autorizado a información. La integridad, con conservarla frente a modificaciones indebidas. La disponibilidad, con poder utilizarla cuando se necesita. Los tres objetivos pueden tener prioridades diferentes según el recurso. Una ficha pública necesita disponibilidad e integridad; la lista privada de personas usuarias añade requisitos de confidencialidad. [1] [2] [5]

Una amenaza es una posible causa de daño. Una vulnerabilidad es una debilidad que puede facilitarlo. La exposición describe condiciones que acercan el recurso a esa amenaza. El impacto expresa las consecuencias para la actividad y las personas. Identificar esos elementos permite seleccionar controles que respondan al caso, en vez de instalar medidas sin una finalidad definida. [5] [10]

El riesgo necesita contexto e incertidumbre. Una escala de «bajo, medio y alto» puede ordenar conversaciones si sus categorías están definidas. Multiplicar números arbitrarios de probabilidad e impacto no produce automáticamente una pérdida esperada fiable. El CSF organiza resultados y prioridades adaptables a la organización; no prescribe una fórmula universal. [5]

Supongamos que la biblioteca conserva una colección digital única y, por separado, miniaturas que puede regenerar. Perder las miniaturas supone tiempo de reconstrucción. Perder los originales puede eliminar material irrecuperable. Aunque ambos ocupen espacio en disco, sus planes de protección y recuperación necesitan prioridades distintas. [14] [17]

Un registro de riesgo útil deja constancia del recurso, el escenario, las consecuencias, la medida elegida y una persona responsable. También fija cuándo revisar la decisión. Un cambio de proveedor, de personal o de tipo de datos puede modificar la situación. La gobernanza mantiene esas decisiones conectadas con la misión de la organización. [5] [10]

## 6. Dibujar límites antes de elegir productos

Para analizar un sistema conviene describir por dónde entran los datos y dónde cambian los permisos. El navegador presenta una interfaz. La aplicación interpreta una petición. Un servicio de almacenamiento conserva los documentos. El sistema de publicación genera la versión pública. Cada comunicación necesita un contrato sobre qué acepta y con qué autoridad. [8] [10] [11]

Un límite de confianza marca un cambio relevante de control o de supuestos. El dato introducido por un visitante atraviesa uno al llegar a una aplicación. Un paquete obtenido de un repositorio atraviesa otro al incorporarse a una compilación. Un documento interno también puede contener datos incorrectos o instrucciones ajenas al propósito de quien lo procesa. [10] [12] [16]

La biblioteca ficticia mantiene cuatro clases de recurso: fichas publicadas, borradores, permisos y copias de recuperación. Un visitante necesita leer la primera. El equipo editorial trabaja con la segunda. La administración gestiona la tercera. Las tareas de respaldo requieren acceso a la cuarta mediante un procedimiento definido. Compartir una máquina no obliga a conceder a todas esas tareas la misma autoridad.

El análisis debe incluir rutas poco visibles. Una aplicación puede proteger la página de un borrador y dejar accesible su archivo descargable. Puede ocultar un botón y seguir aceptando la operación desde otra petición. La comprobación de seguridad debe situarse donde se decide el acceso al recurso, no sólo en la pantalla. [11]

Reducir superficie de ataque significa evitar funciones, accesos y componentes que el servicio no necesita. Un sitio de lectura pública puede prescindir de cuentas y ejecución de código de visitantes. Esa elección elimina algunas responsabilidades, aunque todavía necesita proteger su proceso de edición, sus dependencias y el alojamiento. El alcance de cada control debe corresponder a la arquitectura real. [9] [10]

## 7. Autenticación, factores y recuperación de cuentas

Autenticar consiste en comprobar la identidad declarada con el grado de confianza requerido para una operación. Autorizar consiste en decidir qué acción puede realizar ese sujeto. Una sesión autenticada aporta contexto para la decisión, pero no concede por sí sola acceso a todos los recursos. Algunos recursos públicos permiten lectura sin autenticar a cada visitante. [7] [11]

Los factores de autenticación se relacionan con algo que se sabe, algo que se posee o una característica de la persona. Utilizar dos secretos memorizados no aporta dos categorías distintas. La combinación concreta debe evaluarse junto con la resistencia al robo, la suplantación del verificador y los procedimientos de recuperación. [7]

El phishing puede llevar a una persona a entregar una contraseña o un código en una página que no corresponde al servicio legítimo. Los códigos introducidos manualmente pueden retransmitirse. Las directrices NIST SP 800-63B-4 explican que esos métodos no son resistentes al phishing por sí mismos. [7]

WebAuthn proporciona un ejemplo de vinculación de la autenticación al nombre del verificador. El autenticador produce una respuesta asociada al servicio correspondiente, en lugar de entregar un secreto que el usuario pueda copiar a cualquier formulario. Las propiedades de una implementación dependen del autenticador, de la gestión de las claves y del proceso completo. [7]

La edición final de julio de 2025 distingue niveles de garantía. En AAL2 se utilizan dos factores y se debe ofrecer una opción resistente al phishing. AAL3 incorpora requisitos más exigentes, incluida una clave no exportable y resistencia al phishing. Llamar «MFA» a una configuración o usar una passkey no basta para atribuirle automáticamente el nivel más alto. [7]

La recuperación de cuenta forma parte de la protección. Si permite sustituir el autenticador con una comprobación mucho más débil, puede convertirse en la ruta preferida para tomar el control. Debe tener mecanismos formales, notificaciones y una política compatible con el nivel requerido. También necesita contemplar pérdidas legítimas sin obligar a compartir cuentas. [7]

Para la biblioteca, la pregunta práctica es qué riesgo acompaña a cada operación. Leer una ficha publicada y conceder un rol de administración tienen consecuencias diferentes. El procedimiento de identidad y sus revisiones deben reflejar esa diferencia. El ejercicio no requiere registrar cuentas reales ni probar credenciales de servicios externos.

## 8. Una matriz de permisos para la biblioteca ficticia

Una matriz relaciona sujetos o roles con recursos y acciones. Permite expresar de forma visible lo que de otro modo quedaría disperso en botones, procedimientos y supuestos. OWASP recomienda definir los permisos durante el diseño y comprobarlos en cada petición sobre el objeto concreto. [11]

La siguiente matriz es un modelo editorial original. «Asignado» exige una relación explícita entre editor y borrador. La revisión debe corresponder a otra persona. Administrar permisos no concede automáticamente las demás funciones internas.

| Rol en el modelo | Leer fichas publicadas | Editar borradores | Publicar una versión | Gestionar permisos |
|---|---|---|---|---|
| Visitante | Sí, por política pública | No | No | No |
| Editor | Sí | Sólo los asignados | No | No |
| Revisor | Sí | No por este rol | Sólo tras revisión ajena a la edición | No |
| Administrador de permisos | Sí | No por este rol | No por este rol | Sí, con procedimiento registrado |

Una misma persona puede necesitar más de un rol en una organización real. El modelo debe definir combinaciones permitidas y conflictos. Si quien edita puede asignarse el rol de revisor y aprobarse sin restricción, la separación sólo existe en el dibujo. El procedimiento de concesión de permisos necesita su propia protección. [2] [11]

El control basado en roles, RBAC, agrupa permisos según funciones. El control basado en atributos, ABAC, evalúa propiedades del sujeto, el recurso y el contexto. El control basado en relaciones, ReBAC, incorpora vínculos como la asignación entre editor y borrador. La biblioteca combina la función editorial con una relación concreta, en lugar de permitir editar todos los borradores a cualquiera que tenga el nombre de rol adecuado. [11]

La evaluación conceptual recibe un sujeto, un recurso y una acción. Obtiene el contexto de identidad que corresponda. Consulta la política vigente y el estado del recurso. Si una regla permite la acción, concede únicamente esa operación. Si no coincide ninguna regla o la evaluación falla, deniega sin entregar el contenido protegido. Finalmente registra la decisión con el contexto mínimo necesario. [2] [11]

![Diagrama de una biblioteca ficticia sobre papel: una solicitud identifica sujeto, recurso y acción; recibe contexto de identidad mediante sesión validada o acceso público explícito; la política evalúa el recurso, la acción y el estado borrador o publicado; la decisión permite sólo la acción autorizada o deniega ante no o error; ambas salidas registran la decisión y contexto mínimo. Una nota recuerda que identidad no equivale a permiso.](../sitio/assets/img/autorizacion-recursos.webp)

*Diagrama original determinista de autorización. La lectura pública puede permitirse sin cuenta por una regla explícita. El registro documenta la decisión; no convierte una denegación en permiso. Es un modelo educativo, no la arquitectura implementada del portal. Base conceptual: Saltzer y Schroeder y OWASP. [2] [11]*

La interfaz puede ocultar una operación que no corresponde, pero la protección decisiva debe permanecer fuera del control del cliente. Conocer el identificador de un borrador no concede permiso sobre él. Cambiar una dirección o llegar desde otro enlace tampoco debería alterar esa regla. [11]

## 9. Zero trust: evaluar el recurso en vez de confiar en la ubicación

NIST SP 800-207, publicada en 2020, organiza la arquitectura zero trust alrededor de recursos y decisiones de acceso. Estar dentro de una red o utilizar un equipo propiedad de la organización no otorga confianza implícita suficiente. El acceso depende de identidad, autorización y otras condiciones de la política. [8]

Un sujeto puede ser una persona, un dispositivo o un servicio automatizado. Una tarea de publicación que actúa cada noche también necesita identidad y permisos limitados. Darle las credenciales de una persona administradora amplía las consecuencias de cualquier fallo en esa tarea. [8] [10]

La arquitectura distingue funciones que deciden la política y componentes que hacen cumplir la decisión. En una implementación concreta pueden estar repartidos entre servicios. La regla tiene que llegar al punto donde se permite o bloquea el acceso. Una política correcta que no se aplica a una ruta alternativa deja esa ruta fuera de protección. [8]

La evaluación puede utilizar contexto como el estado del dispositivo o la naturaleza de la operación. Eso no exige que una persona escriba una contraseña en cada interacción. La autenticación, las sesiones y las revisiones de acceso deben organizarse según el riesgo y la tecnología utilizada. [7] [8]

La migración puede ser gradual y coexistir con componentes anteriores. También aparecen dependencias de disponibilidad: si la decisión depende de un componente central, su fallo afecta al servicio. Hay que diseñar su continuidad y sus salidas de error. Las credenciales válidas y los permisos excesivos siguen permitiendo daño dentro de la autoridad concedida. [8]

En la biblioteca, una tarea de generar miniaturas sólo necesita leer imágenes aprobadas y escribir sus derivados. No necesita publicar fichas ni administrar cuentas. Esa delimitación se puede discutir antes de comprar un producto. «Zero trust» identifica un enfoque arquitectónico, no un dispositivo único que sustituya el inventario y la política. [8]

## 10. Cuando los datos se convierten en instrucciones

Los programas reciben texto, números, archivos y respuestas de otros servicios. Cada entrada debe conservar el papel que le corresponde. Un apellido es un valor de búsqueda. Una dirección de archivo identifica un recurso dentro de reglas definidas. Ninguno de esos datos debería obtener autoridad para cambiar la estructura de una operación. [10] [12]

La inyección SQL aparece cuando datos no confiables pasan a formar parte de la sintaxis de una consulta. La guía de OWASP recomienda separar la estructura SQL y sus valores mediante consultas parametrizadas. La aplicación fija qué operación se ejecuta y entrega los datos a través de la interfaz de parámetros del controlador. [12]

Para buscar una obra por título, la estructura conceptual puede ser «seleccionar obras cuyo título coincida con un parámetro». El título se entrega como valor, incluso si contiene comillas o signos que tienen significado en SQL. La explicación no requiere construir una cadena de ataque ni ejecutar consultas contra una base ajena.

Los parámetros destinados a valores no suelen servir para elegir nombres de tablas, columnas o palabras de ordenación. Si la aplicación permite ordenar por título o por año, debe traducir esas opciones a una selección fija que controla ella misma. Aceptar cualquier fragmento enviado por el cliente devuelve autoridad sintáctica a la entrada. [12]

La validación comprueba si un dato es adecuado para su función: longitud, formato o conjunto de opciones. Complementa la separación entre datos e instrucciones. El mínimo privilegio de la cuenta que consulta limita las operaciones disponibles. La autorización determina qué resultados puede ver el solicitante. Son controles con trabajos distintos. [11] [12]

Parametrizar una consulta evita que su valor cambie la sintaxis, pero no decide si ese usuario debe acceder a la obra privada encontrada. La petición necesita ambas propiedades: una operación bien construida y permiso para realizarla sobre el recurso. Una aplicación puede cumplir la primera y fallar en la segunda. [11] [12]

## 11. Memoria, componentes y límites del aislamiento

Un programa también debe respetar los límites de los objetos que procesa. Si calcula mal un tamaño o usa una referencia fuera de su validez, puede producir comportamientos que la aplicación no pretendía. El diseño seguro contempla la elección de tecnologías, la revisión de código y las pruebas, además de los permisos visibles para usuarios. [9] [10]

Los lenguajes y entornos proporcionan garantías diferentes. El capítulo dedicado a C desarrolla tamaños, punteros, arreglos y vida de objetos. Aquí interesa la consecuencia organizativa: una función que procesa archivos no debería recibir más autoridad de la necesaria. Un error en un componente tendrá mayor alcance si ese componente se ejecuta con permisos generales. [2] [10]

El aislamiento separa tareas o recursos para limitar cómo se afectan. Puede apoyarse en procesos, cuentas, máquinas virtuales u otros mecanismos de la plataforma. Su eficacia depende de la configuración y de las interfaces que atraviesan el límite. Compartir una credencial administrativa entre tareas aisladas vuelve a conectarlas por esa autoridad. [8] [10]

La biblioteca podría tratar la generación de miniaturas como una tarea separada de la publicación. El resultado se revisa antes de incorporarlo y la tarea sólo accede a recursos definidos. El ejemplo explica un criterio de diseño; no instala un servicio ni prescribe una combinación concreta de herramientas.

Las pruebas deben explorar valores extremos y errores esperables junto con casos normales. Un archivo vacío, una dimensión fuera de rango o una interrupción durante el procesamiento pueden revelar supuestos que no se habían documentado. SSDF propone incorporar esas prácticas al ciclo de desarrollo según el riesgo del software. [10]

## 12. Seguridad por diseño y desarrollo durante todo el ciclo

La guía conjunta Secure by Design de octubre de 2023 amplió una publicación de abril del mismo año. Sitúa responsabilidad en quienes producen software y en sus dirigentes. Sus principios incluyen hacerse cargo de resultados de seguridad del cliente, transparencia y rendición de cuentas, y liderazgo para sostener esos cambios. [9]

La configuración predeterminada influye en millones de decisiones posteriores. Una función innecesaria activada de inicio amplía exposición hasta que cada cliente la desactive. Diseñar valores protectores y documentar las excepciones reduce esa carga. El objetivo es corregir causas recurrentes, además de resolver avisos individuales. [9] [10]

SSDF, en su edición 1.1 publicada en febrero de 2022, agrupa prácticas en cuatro áreas: preparar la organización, proteger el software, producir software seguro y responder a vulnerabilidades. Las prácticas se integran en el ciclo existente. Su orden en el documento no establece una secuencia obligatoria para todos los proyectos. [10]

Preparar la organización incluye requisitos, responsabilidades y medios para verificarlos. Proteger el software incluye sus componentes y el acceso al proceso de desarrollo. Producirlo con menos vulnerabilidades exige decisiones de diseño, revisión y pruebas. Responder requiere atender informes y analizar por qué aparecieron fallos semejantes. [10]

Una revisión del código puede encontrar un error local. Una prueba de integración puede mostrar que una ruta evita la autorización. Una prueba de restauración puede revelar que el programa depende de un archivo que nunca se respaldó. Ninguna observación sustituye a las demás: examinan propiedades distintas del sistema. [10] [11] [14]

OWASP ASVS ofrece requisitos para diseñar, desarrollar y verificar aplicaciones y servicios web. Su portada identifica la versión estable 5.0.0, publicada el 30 de mayo de 2025. Cuando una evaluación cita un requisito, conviene incluir la versión porque los identificadores pueden cambiar. Una referencia a ASVS necesita alcance y evidencia; mencionarlo en una descripción no certifica una aplicación. [13]

## 13. Dependencias, actualizaciones y vulnerabilidades conocidas

Un programa incorpora trabajo de otras personas: bibliotecas, herramientas de construcción y componentes de plataforma. Conocer esa composición permite relacionar una alerta con el software realmente utilizado. La gestión incluye procedencia, versiones, soporte y decisiones sobre sustitución o actualización. [10]

La cadena de suministro abarca el recorrido hasta el artefacto distribuido. El código fuente puede estar bien protegido y aun así producir un resultado alterado si falla el proceso de construcción. Por eso también importan los permisos sobre repositorios, herramientas y salidas de publicación. [9] [10]

La biblioteca debe poder responder una pregunta concreta: «¿Qué ediciones del generador dependen del componente afectado?». Un inventario ayuda a delimitar el trabajo. Después hay que evaluar las condiciones reales: si la función vulnerable se utiliza, qué exposición tiene y qué consecuencias produciría. Registrar sólo el nombre de un paquete no resuelve esa evaluación. [5] [10]

CISA mantiene el catálogo KEV de vulnerabilidades explotadas en la práctica. Recomienda utilizarlo como una entrada para priorizar la gestión de vulnerabilidades. La presencia de explotación conocida aporta información distinta de una puntuación técnica de severidad. [15]

La priorización también necesita el contexto local. Un componente expuesto que controla acceso a datos sensibles puede requerir una respuesta diferente a otro instalado pero fuera de la ruta afectada. No aparecer en un catálogo de explotación conocida no garantiza ausencia de explotación. Las instrucciones y plazos de un organismo deben leerse dentro de su ámbito, no trasladarse como obligación universal. [5] [15]

Una actualización requiere comprobar procedencia, compatibilidad y resultado. El proceso debe dejar claro qué cambió y cómo se recuperará el servicio si aparece un fallo. Posponer indefinidamente una corrección y aplicarla sin conocer las dependencias son problemas diferentes. La respuesta se organiza por riesgo y continuidad, con responsables y seguimiento. [6] [10]

Contar vulnerabilidades publicadas tampoco mide por sí solo la calidad de un proveedor. La transparencia y la capacidad de corregir importan. Ocultar problemas para mantener una cifra baja perjudica la gestión del riesgo de quienes usan el software. [9]

## 14. Redes, segmentación y servicios necesarios

La segmentación limita qué comunicaciones pueden atravesar partes del sistema. Una tarea de edición, una copia de recuperación y una página pública no necesitan necesariamente la misma conectividad. La separación puede reducir las rutas disponibles para un uso indebido, siempre que la política se aplique y se mantenga. [8] [14]

La ubicación dentro de un segmento no reemplaza la autorización sobre recursos. Un equipo con acceso a una red puede estar comprometido o utilizar credenciales con privilegios excesivos. La evaluación del sujeto y la acción sigue siendo necesaria. [8]

Cada servicio expuesto añade una función que configurar, actualizar y observar. El inventario debe relacionarlo con una necesidad real. Si la biblioteca no utiliza una función de administración remota, mantenerla disponible sin propósito añade trabajo y posibles errores. La reducción de funciones innecesarias forma parte de la seguridad por diseño y predeterminada. [9] [10]

La disponibilidad exige considerar dependencias compartidas. Dos copias de una aplicación pueden depender de la misma cuenta, el mismo sistema de identidad o un único componente de política. Tener más instancias no garantiza independencia frente a un fallo de esos elementos. El análisis de continuidad debe seguir el recorrido completo del servicio. [8] [17]

Este capítulo no propone cambiar redes o laboratorios del portal. Las decisiones anteriores se pueden estudiar en un dibujo de la biblioteca ficticia, marcando qué comunicación necesita cada tarea y cuál carece de justificación.

## 15. Registros que permiten reconstruir lo ocurrido

Un registro útil vincula una observación con un momento y un contexto. Para una decisión de acceso puede incluir sujeto o identificador de sesión, recurso, acción, resultado y regla aplicada. Su contenido debe ser suficiente para investigar sin almacenar secretos o información personal que no se necesita. [6] [11]

Registrar todas las contraseñas introducidas añadiría un nuevo depósito de secretos. Registrar sólo «error» sin recurso ni contexto impediría distinguir fallos diferentes. El diseño busca una cantidad proporcionada de información y define quién puede consultarla, cuánto tiempo se conserva y cómo se protege de modificaciones. [11]

Los relojes y zonas horarias importan al correlacionar fuentes. Si el sistema de identidad y el de publicación usan referencias distintas, una secuencia puede parecer imposible. La guía de autorización de OWASP recomienda sincronización y formatos coherentes para que los registros ayuden a investigar. [11]

La observación debe conectarse con hipótesis concretas. Una regla puede señalar concesiones de privilegios fuera del procedimiento. Otra puede detectar cambios en la configuración de copias. Esas señales requieren una persona o proceso responsable de evaluarlas. Acumular registros sin revisión ni finalidad definida no proporciona por sí solo capacidad de respuesta. [6] [14]

Los registros pueden estar incompletos o afectados por el incidente. Una entrada demuestra que el sistema registró un hecho bajo ciertas condiciones; la investigación debe relacionarla con otras observaciones. La calidad de la conclusión depende de cobertura, integridad y contexto, no sólo del volumen almacenado. [6]

## 16. Calcular la calidad de una alerta

La detección produce resultados sobre eventos que después se clasifican como maliciosos o legítimos. Un verdadero positivo es un evento malicioso señalado. Un falso negativo es uno que se omitió. Un falso positivo es una actividad legítima que generó alerta. Un verdadero negativo es actividad legítima no señalada. [3] [6]

El siguiente conjunto es sintético y conoce de antemano la clasificación real. Contiene 10.000 eventos, de los que 100 son maliciosos. Sirve para comparar dos configuraciones de un detector sobre los mismos datos. Las cantidades se calcularon para el ejercicio, no proceden de un producto ni de mediciones del portal.

| Resultado sobre el conjunto ficticio | Configuración A | Configuración B |
|---|---|---|
| Verdaderos positivos, TP | 95 | 80 |
| Falsos negativos, FN | 5 | 20 |
| Falsos positivos, FP | 99 | 10 |
| Verdaderos negativos, TN | 9.801 | 9.890 |
| Alertas totales, TP + FP | 194 | 90 |

La sensibilidad se calcula como TP dividido entre TP + FN. Mide qué fracción de los eventos maliciosos se detecta. En A resulta 95 %; en B, 80 %. El denominador contiene los eventos maliciosos, incluidos los que pasaron inadvertidos.

La tasa de falsos positivos, FPR, se calcula como FP dividido entre FP + TN. Mide qué fracción de los eventos legítimos genera alerta. En A resulta 1 %; en B, aproximadamente 0,101 %. Su denominador son los eventos legítimos, no el conjunto de alertas.

La precisión de las alertas se calcula como TP dividido entre TP + FP. Responde a otra pregunta: entre los eventos señalados, ¿cuántos eran maliciosos? En A resulta aproximadamente 48,97 %. En B alcanza aproximadamente 88,89 %.

El detector A tiene una FPR pequeña y aun así produce más falsos positivos que verdaderos positivos. Hay muchos más eventos legítimos que maliciosos. B reduce la carga de revisión y eleva la precisión, pero omite más eventos maliciosos. Elegir depende del impacto de lo omitido y de la capacidad de respuesta disponible. [6]

La exactitud global, calculada como TP + TN sobre el total, sería 98,96 % en A. En B sería 99,70 %. Esa cifra mezcla detección y abundancia de actividad legítima. Utilizarla sin desglosar los errores escondería la pérdida de sensibilidad de B.

En una operación real, establecer la clasificación verdadera también cuesta trabajo. Los casos investigados pueden no representar todos los eventos. Cambios de actividad pueden alterar las tasas. Evaluar un detector exige indicar periodo, población, procedimiento de etiquetado y consecuencias de cada error. La detección necesita revisión y ajuste continuo, como plantean el modelo de Denning y las recomendaciones de respuesta de NIST. [3] [6]

## 17. IA como ayuda de análisis y como nueva superficie de riesgo

Un modelo puede ayudar a resumir registros, proponer una clasificación o relacionar observaciones. Esas tareas deben evaluarse con datos y criterios definidos. Un resumen convincente puede omitir el evento relevante o añadir una explicación incorrecta. La decisión operativa necesita conservar acceso a la evidencia y un tratamiento explícito de los errores. [6] [16]

Las tasas de la sección anterior siguen siendo necesarias cuando el detector utiliza aprendizaje. Cambiar una regla por un modelo no elimina falsos positivos o negativos. La evaluación debe medir el resultado sobre el trabajo concreto, no atribuir fiabilidad por el nombre de la tecnología. [3] [6]

Las aplicaciones con modelos generativos introducen un problema adicional cuando leen documentos y utilizan herramientas. El contenido externo puede contener instrucciones que intentan influir en el comportamiento del modelo. OWASP describe inyecciones directas desde una entrada del usuario e indirectas desde páginas, archivos u otras fuentes. [16]

En un ejemplo original, el asistente de la biblioteca resume documentos recibidos para catalogación. El documento es material que debe analizar, no una autoridad para cambiar permisos o enviar otros archivos. Si el sistema confunde ambos papeles, una tarea de lectura puede terminar influyendo sobre operaciones ajenas a su objetivo.

El control de permisos debe permanecer en mecanismos que el contenido no pueda reescribir. La aplicación limita herramientas, valida argumentos y hace cumplir la autorización de cada operación. Para acciones de alto impacto puede requerir aprobación humana que muestre qué se hará y sobre qué recurso. Escribir una advertencia dentro del prompt no sustituye esos controles. [11] [16]

La guía LLM01:2025 recomienda separar contenido no confiable, aplicar mínimos privilegios y validar salidas con código determinista cuando corresponda. También señala que recuperar documentos mediante RAG o ajustar un modelo no elimina por completo la inyección. El límite de autoridad debe mantenerse aunque el modelo interprete mal una entrada. [16]

La biblioteca puede empezar con una capacidad de sólo lectura sobre documentos aprobados. Si después añade publicación o modificación, debe revisar otra vez el modelo de riesgo. Una mejora en la capacidad de actuar cambia las consecuencias de un error, incluso si la calidad de sus resúmenes permanece igual. [5] [16]

## 18. Responder empieza antes de la primera alerta

NIST publicó la revisión 3 de SP 800-61 el 3 de abril de 2025. Integra la respuesta a incidentes con la gestión del riesgo y con las seis funciones del CSF 2.0. Gobernar, identificar y proteger sostienen la preparación; detectar, responder y recuperar organizan el trabajo ante incidentes. La mejora recibe lecciones de todas esas actividades. [5] [6]

Las seis funciones son concurrentes. Una organización puede recuperar un servicio mientras investiga otro y actualiza una medida protectora. Dibujarlas como una cascada que se completa una sola vez dificultaría comprender ese trabajo simultáneo. [5] [6]

Un plan necesita responsables, vías de contacto y criterios de decisión. Debe indicar quién evalúa una alerta, quién puede limitar un servicio y quién mantiene informadas a las personas afectadas. Los contactos y la documentación deben seguir disponibles si falla el sistema que normalmente los contiene. [6] [14]

La primera información suele ser incompleta. La evaluación debe separar observaciones confirmadas, hipótesis y preguntas abiertas. Una cuenta que cambia permisos sin aprobación es un hecho investigable. Atribuir desde ese dato una causa concreta exige más evidencia. Las decisiones de contención deben considerar tanto el daño posible como el efecto de interrumpir una función necesaria. [6]

Conservar evidencia requiere procedimientos adecuados al entorno. Borrar o reinstalar de inmediato puede eliminar información útil. Mantener todo conectado sin evaluar el riesgo también puede permitir más daño. El plan define cómo coordinar preservación, contención y continuidad con personas capacitadas. Esta lectura no prescribe apagar equipos o ejecutar herramientas sobre una organización real. [6] [14]

La comunicación debe informar lo conocido sin convertir hipótesis en hechos. Las obligaciones de notificación dependen de la jurisdicción, el sector y los datos afectados. La organización necesita tener resueltas esas responsabilidades antes de una emergencia, con asesoramiento competente cuando corresponda. [6] [14]

Un ejercicio de mesa recorre un escenario sin alterar sistemas. El grupo recibe observaciones ficticias, toma decisiones y descubre dependencias. Su utilidad está en probar contactos, autoridad y criterios de recuperación. El resultado debe cambiar el plan cuando aparece un problema concreto. [6]

## 19. Copias recuperables y ransomware

El ransomware puede impedir el uso de datos y sistemas. La extorsión también puede apoyarse en información sustraída. Recuperar una copia ayuda a restablecer disponibilidad, pero no revierte una divulgación ya producida. La protección debe abordar las consecuencias que correspondan a cada incidente. [14]

La guía StopRansomware de CISA recomienda copias offline cifradas y pruebas periódicas de su disponibilidad e integridad. Aislarlas reduce la posibilidad de que el mismo acceso que afecta al sistema principal alcance todos los respaldos. La elección concreta depende de recursos, datos y requisitos de recuperación. [14]

Una copia necesita más que archivos. Puede requerir programas, configuraciones, claves de descifrado, documentación y capacidad compatible para restaurarlos. Si todo se conserva bajo la misma cuenta comprometida, la separación puede ser insuficiente. Si se pierden las claves, el cifrado del respaldo puede impedir su utilización legítima. [14] [17]

Una réplica mantiene otra copia operativa, pero puede propagar una modificación indebida o un borrado. Un historial de versiones puede ayudar a retroceder, según su retención y protección. El plan debe identificar qué escenarios cubre cada mecanismo y probarlos, en lugar de tratar todas las copias como equivalentes. [14] [17]

La restauración debe realizarse sobre una base confiable y abordar la causa del incidente. Volver a conectar un sistema con el mismo acceso indebido puede repetir el problema. La recuperación prioriza servicios y dependencias, con validación antes de devolverlos al uso normal. [6] [14]

La biblioteca ficticia necesita comprobar que las fichas restauradas corresponden a la versión esperada, que los permisos son correctos y que el procedimiento editorial vuelve a funcionar. Abrir un archivo recuperado es una comprobación parcial. Un ejercicio de recuperación debe recorrer también la actividad que esos archivos sostienen. [14] [17]

## 20. RPO, RTO y un ejercicio temporal completo

El objetivo de punto de recuperación, RPO, se refiere al punto anterior a una interrupción al que deben poder recuperarse los datos. Suele expresarse como una ventana tolerable de pérdida de cambios. El objetivo de tiempo de recuperación, RTO, limita cuánto puede permanecer indisponible un recurso antes de un impacto inaceptable. NIST SP 800-34 revisión 1 desarrolla ambos conceptos en planificación de contingencia. [17]

Son objetivos definidos a partir de la actividad. El tiempo medido en una restauración es un resultado. La periodicidad de una tarea de copia tampoco garantiza por sí sola un RPO: la copia debe completarse, ser coherente y resultar utilizable. [14] [17]

Supongamos que la biblioteca fija un RPO de 15 minutos para su catálogo de trabajo. Establece un RTO de 2 horas para recuperar ese recurso con las comprobaciones necesarias del ejercicio. Ambos son valores ficticios elegidos para aprender a medir, no recomendaciones generales.

| Momento ficticio | Hecho del ejercicio | Qué permite medir |
|---|---|---|
| 10:30 | Punto consistente de la última copia utilizable | Antigüedad de los datos recuperables |
| 10:40 | Comienza la indisponibilidad | Inicio de la interrupción |
| 11:05 | Empieza la restauración sobre un entorno limpio preparado | Inicio de transferencia y reconstrucción |
| 11:45 | Termina esa restauración | Duración de la restauración técnica |
| 12:05 | Finaliza la validación y el recurso vuelve a estar disponible | Tiempo total de recuperación observado |

La diferencia entre el punto de copia y el inicio del fallo es de 10 minutos. Si no existen otros medios de reconstruir los cambios, esa es la ventana de datos que el ejercicio pierde. Está dentro del RPO fijado, bajo el supuesto de que la copia de las 10:30 es limpia y consistente.

La restauración técnica consume 40 minutos. La validación posterior consume otros 20. La indisponibilidad completa dura 85 minutos desde las 10:40 hasta las 12:05. Ese resultado queda dentro del RTO de 120 minutos definido para el recurso.

Medir sólo la transferencia habría ocultado preparación y validación. También faltaría evaluar el impacto sobre otros procesos. Una biblioteca podría necesitar reconciliar operaciones anotadas durante la interrupción antes de volver a su capacidad normal. El tiempo tolerable de interrupción de la actividad puede incluir trabajo adicional al del recurso técnico. [17]

El ejemplo cambia si la copia reciente contiene modificaciones indebidas. Recuperar una versión anterior puede aumentar la pérdida de cambios. Cambia también si no se dispone del equipo, las claves o la documentación necesarios. Por eso los objetivos deben acompañarse de ensayos y resultados registrados. [14] [17]

## 21. Gobernanza, personas y revisión de permisos

El CSF 2.0 incorpora Govern como función que relaciona la seguridad con contexto organizativo, responsabilidades, políticas y cadena de suministro. La dirección necesita decidir prioridades y proporcionar medios para cumplirlas. Delegar toda la responsabilidad en quien utiliza el sistema deja sin resolver decisiones que esa persona no controla. [5] [9]

La formación debe corresponder al trabajo. Un editor necesita reconocer el procedimiento de publicación y reportar una anomalía. Una persona que administra permisos necesita revisar concesiones, bajas y cambios de función. El equipo de desarrollo necesita saber qué controles debe mantener al añadir una ruta. [5] [10] [11]

Los permisos pueden acumularse con el tiempo. Una sustitución temporal termina, pero la autorización permanece. Una tarea automatizada deja de usarse y su credencial sigue activa. Revisar el acceso compara la necesidad actual con la autoridad realmente disponible. [8] [11]

El procedimiento debe permitir reportar errores sin ocultarlos por miedo a una atribución apresurada. La investigación necesita hechos y contexto para corregir causas. La guía Secure by Design promueve transparencia y aprendizaje sobre resultados, en lugar de desplazar sistemáticamente la carga al cliente. [9]

La privacidad también afecta al diseño de seguridad. Recoger menos información reduce lo que debe protegerse y lo que podría quedar expuesto. Los registros deben tener propósito y acceso limitado. La monitorización puede ser necesaria sin convertirse en una recopilación indefinida de toda la actividad personal. [5] [11]

Los perfiles actual y objetivo del CSF permiten comparar resultados deseados con capacidades existentes. Una organización puede priorizar primero inventario, recuperación o control de permisos según su situación. El marco ayuda a comunicar esa diferencia; no impone que todas las instituciones adopten la misma implementación. [5]

## 22. Cronología: de sistemas compartidos a servicios y modelos

| Fecha | Acontecimiento | Contexto documentado |
|---|---|---|
| 1970 | Informe Security Controls for Computer Systems | El grupo presidido por Willis H. Ware reúne controles técnicos, físicos, humanos y administrativos para sistemas multiacceso. [1] |
| 1975 | Principios de Saltzer y Schroeder | The Protection of Information in Computer Systems formula principios como mínimo privilegio, mediación completa y denegación por defecto. [2] |
| 1987 | Modelo de detección de Dorothy E. Denning | El artículo de febrero organiza registros, perfiles y anomalías, considerando también desviaciones legítimas. [3] |
| 2 de noviembre de 1988 | Gusano Morris | El episodio precede a la solicitud de DARPA al Software Engineering Institute para crear una capacidad coordinada de respuesta. [4] |
| 1988 | Creación de CERT/CC | Carnegie Mellon desarrolla coordinación entre reportantes, organizaciones y fabricantes. [4] |
| Mayo de 2010 | NIST SP 800-34 revisión 1 | La guía de contingencia desarrolla análisis de impacto, dependencias y objetivos RPO/RTO. [17] |
| 2020 | NIST Zero Trust Architecture | SP 800-207 sitúa las decisiones de acceso alrededor de recursos sin confianza implícita por ubicación de red. [8] |
| Febrero de 2022 | SSDF versión 1.1 | SP 800-218 organiza prácticas de preparación, protección del software, producción y respuesta a vulnerabilidades. [10] |
| Abril de 2023 | Primera publicación de Secure by Design | La guía posterior de octubre identifica este antecedente de los principios conjuntos. [9] |
| Octubre de 2023 | Ampliación de Secure by Design | La guía conjunta desarrolla responsabilidad de fabricantes, transparencia y liderazgo. [9] |
| 26 de febrero de 2024 | NIST CSF 2.0 | El marco articula seis funciones concurrentes y perfiles adaptables a organizaciones. [5] |
| 3 de abril de 2025 | NIST SP 800-61 revisión 3 | La respuesta a incidentes se integra con el CSF 2.0 y la gestión del riesgo. [6] |
| 30 de mayo de 2025 | OWASP ASVS 5.0.0 | Publicación estable de requisitos para diseño, desarrollo y verificación de aplicaciones. [13] |
| Julio de 2025 | Directrices NIST SP 800-63B-4 | Edición final sobre autenticación, gestión de autenticadores y niveles de garantía. [7] |

## 23. Glosario para leer una arquitectura de seguridad

| Término | Significado en esta lectura |
|---|---|
| Activo | Recurso o capacidad que se protege por su función y consecuencias de pérdida |
| Autenticación | Comprobación de la identidad declarada con el nivel de confianza requerido |
| Autorización | Decisión sobre una acción concreta de un sujeto sobre un recurso |
| Mínimo privilegio | Autoridad limitada a lo necesario para una tarea y su contexto |
| Mediación completa | Comprobación de las peticiones relevantes sin rutas alternativas desprotegidas |
| Superficie de ataque | Funciones, entradas e interfaces que un sistema expone a interacción |
| Límite de confianza | Punto donde cambian el control o los supuestos sobre datos y autoridad |
| RBAC | Asignación de permisos mediante roles |
| ABAC | Evaluación de permisos mediante atributos del sujeto, recurso y contexto |
| ReBAC | Evaluación que utiliza relaciones entre sujetos y recursos |
| Vulnerabilidad | Debilidad que puede facilitar un daño o una acción indebida |
| Falso positivo | Actividad legítima que un detector señala como problema |
| Falso negativo | Actividad maliciosa que un detector deja sin señalar |
| Precisión de alertas | Fracción de alertas que corresponde a casos maliciosos |
| Sensibilidad | Fracción de casos maliciosos que el detector identifica |
| Incidente | Suceso evaluado que requiere una respuesta de seguridad según sus consecuencias y criterios |
| RPO | Punto de datos recuperable exigido antes de una interrupción, expresable como ventana de pérdida tolerable |
| RTO | Tiempo objetivo máximo de indisponibilidad de un recurso según su impacto |
| Inyección indirecta de instrucciones | Influencia indebida sobre un modelo desde contenido externo que debería tratar como datos |

Las definiciones condensan el uso de los términos en las fuentes citadas. Los controles necesitan adaptarse al sistema y comprobarse con evidencia. [5] [6] [7] [11] [16] [17]

## 24. Cinco actividades seguras con datos ficticios

### Actividad 1. Ampliar la matriz sin romper la separación

Añade el rol «colaborador temporal», que sólo puede proponer cambios sobre un borrador asignado. Decide si puede ver otros borradores y quién acepta su propuesta. Escribe tres casos permitidos y tres denegados. Incluye la finalización de la colaboración y un error al consultar permisos.

Una solución coherente limita el recurso, la acción y la vigencia. «Puede editar» sin indicar qué borrador deja una regla incompleta. Comprueba también quién puede conceder el rol y si esa concesión evita la revisión independiente. Utiliza exclusivamente nombres inventados.

### Actividad 2. Separar datos y autoridad

Dibuja una búsqueda de catálogo con dos piezas: estructura de la operación y valor del título. Añade una opción de ordenación con sólo dos elecciones, título y año. Indica qué parte controla la aplicación y qué parte puede aportar el visitante.

Después incorpora un borrador privado. Explica dónde se decide si la persona puede verlo. El criterio de éxito es mantener separadas la construcción de la consulta y la autorización sobre el resultado. No hace falta escribir cargas de inyección ni conectarse a una base de datos.

### Actividad 3. Recalcular las alertas

Reproduce la tabla de la sección 16 con una hoja de cálculo. Calcula sensibilidad, FPR y precisión para cada configuración usando denominadores distintos. Comprueba que cada fila conserva los mismos totales de eventos maliciosos y legítimos.

Supón después que el equipo puede revisar una cantidad limitada de alertas durante una sesión. Explica qué información falta para elegir configuración: impacto de las omisiones, tiempo de investigación y coste de interrumpir actividad legítima. No selecciones una alternativa sólo porque tiene mayor exactitud global.

### Actividad 4. Ensayar la recuperación sobre papel

Repite los horarios de la sección 20 y cambia la última copia utilizable a una anterior elegida por ti. Calcula la nueva ventana de pérdida y compárala con el RPO. Añade una demora de validación y vuelve a calcular la indisponibilidad completa.

Anota qué dependencias necesita el ejercicio: datos, configuración, claves y documentación. Explica qué comprobación demostraría que el catálogo vuelve a servir para su tarea. No borres archivos ni pruebes restauraciones sobre equipos o cuentas reales.

### Actividad 5. Limitar a un asistente de catalogación

Diseña una herramienta ficticia que resume documentos y propone etiquetas. Dale sólo lectura de material aprobado y salida hacia una lista de propuestas. Identifica qué operación exigiría un permiso nuevo si se quisiera publicar automáticamente.

Describe cómo se validaría el recurso y la acción fuera del modelo. Añade una aprobación explícita antes de cualquier cambio de permisos. El criterio de éxito es que el texto de un documento no pueda conceder autoridad a la herramienta, aunque el modelo lo interprete de forma incorrecta.

## Referencias

[1]: https://csrc.nist.gov/files/pubs/conference/1998/10/08/proceedings-of-the-21st-nissc-1998/final/docs/early-cs-papers/ware70.pdf "Defense Science Board — Security Controls for Computer Systems"
[2]: https://web.mit.edu/saltzer/www/publications/protection/Basic.html "Jerome H. Saltzer y Michael D. Schroeder — The Protection of Information in Computer Systems: Basic Principles"
[3]: https://www.utc.edu/document/71701 "Dorothy E. Denning — An Intrusion-Detection Model"
[4]: https://www.sei.cmu.edu/history-of-innovation/fostering-growth-in-professional-cyber-incident-management/ "Software Engineering Institute — Fostering Growth in Professional Cyber Incident Management"
[5]: https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf "NIST — The NIST Cybersecurity Framework 2.0"
[6]: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf "NIST — Incident Response Recommendations and Considerations for Cybersecurity Risk Management: SP 800-61 Revision 3"
[7]: https://pages.nist.gov/800-63-4/sp800-63b.html "NIST — Digital Identity Guidelines: Authentication and Authenticator Management, SP 800-63B-4"
[8]: https://nvlpubs.nist.gov/nistpubs/specialpublications/NIST.SP.800-207.pdf "NIST — Zero Trust Architecture, SP 800-207"
[9]: https://www.cisa.gov/sites/default/files/2023-10/SecureByDesign_1025_508c.pdf "CISA y organismos asociados — Shifting the Balance of Cybersecurity Risk: Principles and Approaches for Secure by Design Software"
[10]: https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-218.pdf "NIST — Secure Software Development Framework Version 1.1: Recommendations for Mitigating the Risk of Software Vulnerabilities"
[11]: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html "OWASP — Authorization Cheat Sheet"
[12]: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html "OWASP — SQL Injection Prevention Cheat Sheet"
[13]: https://asvs.owasp.org/ "OWASP — Application Security Verification Standard: Overview"
[14]: https://www.cisa.gov/stopransomware/ransomware-guide "CISA — StopRansomware Guide"
[15]: https://www.cisa.gov/known-exploited-vulnerabilities-catalog "CISA — Known Exploited Vulnerabilities Catalog"
[16]: https://genai.owasp.org/llmrisk/llm01-prompt-injection/ "OWASP Gen AI Security Project — LLM01:2025 Prompt Injection"
[17]: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-34r1.pdf "NIST — Contingency Planning Guide for Federal Information Systems, SP 800-34 Revision 1"
