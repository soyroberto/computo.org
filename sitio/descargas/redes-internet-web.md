# Redes, Internet y la Web

Autor: Manus AI.  
Edición: 12 de diciembre de 2026.  
Redacción original en español basada en las fuentes citadas.

Una red permite que distintos equipos intercambien datos. Internet conecta redes que pueden pertenecer a organizaciones diferentes y utilizar tecnologías distintas. La Web es uno de los sistemas de información que funcionan sobre esa infraestructura: relaciona recursos mediante enlaces y permite acceder a ellos con programas como los navegadores. Estas tres ideas están vinculadas, pero describen cosas diferentes. [1] [10] [14]

Su historia, desde las investigaciones de los años sesenta hasta el recorrido que aquí se cierra en 2025, ayuda a entender su funcionamiento. El problema inicial era compartir comunicaciones y recursos informáticos. Después hubo que interconectar redes, encontrar equipos por su nombre y publicar información enlazada. La seguridad de las comunicaciones y la coordinación de estándares añadieron nuevas exigencias. [1] [7] [10] [15]

## Una red, una Internet y una Web

En una red local, los equipos pueden comunicarse dentro de un espacio limitado, como un edificio. Una red de mayor alcance conecta lugares distantes. La extensión geográfica importa, pero no determina por sí sola los servicios disponibles. Una red privada puede ofrecer páginas web internas sin estar abierta a toda Internet. [1] [6]

Internet permite que redes independientes intercambien datagramas IP, unidades de datos con información de origen y destino. Cada red conserva buena parte de sus decisiones internas. Para conectarlas se necesitan reglas compartidas y equipos capaces de reenviar esos datos entre redes. La familia TCP/IP reúne protocolos que cumplen distintas funciones; no es un único programa ni una única conexión física. [1] [6]

Un **protocolo** establece convenciones sobre mensajes y comportamientos: qué campos contiene una unidad de datos, cómo se interpreta y qué debe hacer quien la recibe. Usar protocolos compatibles permite que implementaciones distintas se comuniquen. No exige que todos los equipos tengan el mismo fabricante o sistema operativo. [4]

La Web utiliza identificadores de recursos, documentos enlazados y protocolos de aplicación como HTTP. El correo electrónico y la transferencia de archivos ya tenían usos importantes antes de su aparición. Incluso cuando abrimos el correo en una página web, conviene distinguir la interfaz que vemos de los mecanismos que gestionan los mensajes. [1] [14]

| Concepto | Qué describe | Ejemplo | Distinción importante |
| --- | --- | --- | --- |
| Red | Equipos y enlaces que permiten comunicarse | Red de una universidad | Puede ser privada y no formar parte de Internet. [1] |
| Internet | Interconexión de redes mediante protocolos compatibles | Comunicación entre redes de universidades y proveedores | Transporta servicios diferentes, no sólo páginas. [1] [6] |
| Web | Sistema de recursos identificados y enlazados | Consulta de una página mediante HTTP | Puede utilizar Internet o una red interna. [10] [14] |
| Navegador | Programa cliente que permite consultar recursos web | Programa que muestra una página y sigue sus enlaces | No es la red ni el conjunto de páginas. [10] |

## La conmutación de paquetes: aportes que convergieron

### Compartir enlaces en lugar de reservar un circuito

La conmutación de circuitos establece un canal de comunicación para una sesión. Es una solución adecuada para determinados servicios, pero el intercambio entre computadoras suele alternar actividad y pausas. Reservar capacidad durante esas pausas puede desaprovecharla. [1] [2]

La **conmutación de paquetes** divide los datos en unidades que contienen información de control. Los nodos reciben esas unidades y las reenvían. Un mismo enlace puede transportar sucesivamente paquetes de usuarios diferentes. Esto permite compartir capacidad, aunque introduce problemas de espera, congestión y pérdida. [2] [6]

Los paquetes no tienen que ser todos del mismo tamaño. Tampoco cada paquete debe contener una parte equivalente de lo que vemos en pantalla. Los protocolos imponen sus propios formatos y límites. Una página, un archivo o un mensaje de aplicación pueden requerir muchas unidades de transporte y red. [4] [9]

### Kleinrock, Baran y Davies

Leonard Kleinrock estudió matemáticamente el flujo de mensajes y las esperas en redes de comunicación. Publicó un trabajo en 1961 y un libro en 1964. Su aportación al análisis, diseño y medición de redes influyó en ARPANET. Más tarde, su equipo de UCLA preparó un sistema para medir el comportamiento de esa red. [1]

Paul Baran trabajó en RAND sobre comunicaciones distribuidas. Su serie de informes de 1964 examinó una red digital basada en bloques de mensajes y reglas locales de encaminamiento. Le interesaba mantener comunicaciones cuando parte de la infraestructura sufría daños. El diseño estudiaba la redundancia y la elección de caminos supervivientes sin depender de un único centro crítico. [2]

Donald Davies y su equipo del National Physical Laboratory británico desarrollaron otra línea de conmutación de paquetes. NPL fecha ese desarrollo en 1965. El término inglés *packet* se incorporó al diseño de ARPANET desde el trabajo británico. Davies y sus colegas también llevaron sus ideas a una red experimental del laboratorio. [1] [3]

Estos aportes respondían a preguntas relacionadas, pero diferentes: cómo analizar el tráfico, cómo diseñar una red distribuida y cómo compartir comunicaciones digitales mediante paquetes. La historia de Internet Society describe investigaciones paralelas en MIT, RAND y NPL. En una conferencia de 1967, Roger Scantlebury explicó a Lawrence Roberts el trabajo del NPL y le informó sobre el de RAND. [1]

Por eso, atribuir toda la conmutación de paquetes a una sola persona confunde teoría, arquitectura y realización experimental. También borra los equipos que construyeron y probaron los sistemas. Las exigencias militares de supervivencia del estudio de Baran y el objetivo de compartir recursos de ARPANET deben conservar su contexto propio. [1] [2]

## ARPANET y el problema de conectar redes distintas

### Los primeros nodos

ARPANET fue un proyecto financiado por la agencia estadounidense ARPA para investigar comunicaciones y compartir recursos informáticos. Lawrence Roberts coordinó su desarrollo. La empresa Bolt Beranek and Newman, BBN, construyó los conmutadores de paquetes llamados **IMP**, siglas de Interface Message Processor. El equipo responsable estaba dirigido por Frank Heart. [1]

Un IMP conectaba un equipo anfitrión con la infraestructura de comunicaciones. Separar esa función del trabajo del anfitrión facilitaba organizar la red. En septiembre de 1969 se instaló el primer IMP en UCLA. Al terminar el año estaban conectados UCLA, Stanford Research Institute, la Universidad de California en Santa Bárbara y la Universidad de Utah. [1]

SRI aportó más que un punto de conexión. Allí, el Network Information Center dirigido por Elizabeth Feinler mantenía información sobre nombres de equipos y documentación de protocolos. Compartir una red requería también coordinar sus directorios y especificaciones. [1]

Durante los primeros años se desarrolló el protocolo anfitrión a anfitrión NCP. La demostración pública organizada por Robert Kahn en 1972 mostró el funcionamiento de ARPANET. El correo y otras aplicaciones hicieron visible la utilidad de comunicar personas y compartir recursos. [1]

### Cerf y Kahn: una arquitectura de interconexión

ARPANET no podía convertirse en una infraestructura general simplemente añadiendo más equipos. Las redes de radio, satélite y otras tecnologías tenían características distintas. Había que permitir su interconexión sin exigir que todas se reconstruyeran según un diseño único. [1] [5]

Robert Kahn desarrolló el enfoque de redes con arquitectura abierta. En 1973 comenzó a trabajar con Vinton Cerf en un protocolo común. Su artículo de mayo de 1974, *A Protocol for Packet Network Intercommunication*, expuso cómo comunicar procesos situados en redes diferentes mediante pasarelas, direcciones comunes y mecanismos de control en los extremos. [1] [4]

Las **pasarelas**, llamadas *gateways* en aquel diseño, adaptaban el transporte entre redes. El artículo proponía que conservaran la operación interna de cada red y participaran lo menos posible en las funciones de los anfitriones. Las pruebas e implementaciones posteriores involucraron equipos de Stanford, BBN y University College London, con Peter Kirstein entre los participantes. [1] [4]

El TCP inicial reunía funciones que después se separaron. IP quedó encargado del tratamiento de datagramas y su tránsito entre redes. TCP se ocupó del flujo fiable de datos entre extremos. La separación permitió utilizar también transportes distintos de TCP cuando una aplicación lo necesitaba. [1] [9]

### Qué cambió el 1 de enero de 1983

El RFC 801, escrito por Jon Postel en noviembre de 1981, fijó como objetivo completar la transición de NCP a IP/TCP el 1 de enero de 1983. No bastaba con instalar protocolos: había que adaptar servicios como acceso remoto, transferencia de archivos y correo. El plan incluyó coexistencia temporal y equipos de retransmisión entre ambos entornos. [5]

La historia retrospectiva de Internet Society documenta la transición de ARPANET en esa fecha. Fue un cambio coordinado tras años de desarrollo, no la invención instantánea de Internet. Su importancia reside en adoptar una base común para comunicar anfitriones de redes diferentes. La Web todavía no existía. [1]

## Cómo viajan los datos: capas, paquetes y encaminamiento

### Una pila de funciones

La organización por **capas** divide el trabajo de comunicación. Una función utiliza el servicio de otra sin tener que resolver todos sus detalles internos. El esquema siguiente es una forma didáctica de representar la pila TCP/IP, no una lista rígida de componentes físicos. [6] [9]

| Capa | Función principal | Ejemplos | Qué no resuelve por sí sola |
| --- | --- | --- | --- |
| Aplicación | Define el intercambio que necesita un servicio | HTTP y DNS | No transmite directamente por cada enlace físico. [7] [14] |
| Transporte | Comunica extremos y distingue flujos o servicios | TCP; QUIC para HTTP/3 | No elige por sí solo todos los caminos entre redes. [9] [16] |
| Internet | Permite el tránsito de datagramas entre redes | IP | No garantiza entrega ni orden. [6] |
| Acceso a la red | Lleva los datos por la tecnología de un enlace | Una conexión Ethernet o inalámbrica | Su alcance no equivale a toda Internet. [1] [6] |

Al enviar datos, cada nivel añade información necesaria para su tarea. Este proceso se llama **encapsulación**. En un intercambio que utiliza TCP, los bytes de aplicación se distribuyen en segmentos TCP. Cada segmento se transporta dentro de un datagrama IP. El enlace añade su propia información para comunicar nodos vecinos. [6] [9]

Al recibirlos, el equipo interpreta esas estructuras y entrega el contenido a la función correspondiente. Las unidades de diferentes capas no son sinónimos: un segmento TCP y un datagrama IP contienen cabeceras distintas. La fragmentación IP, cuando se produce, es otro mecanismo y no debe confundirse con la división inicial del flujo en segmentos. [6] [9]

### Qué hace un encaminador

Un **encaminador** o *router* recibe un paquete, examina información como su dirección IP de destino y decide el siguiente salto. Repite este trabajo para encaminar datos hacia otras redes. No necesita conocer la página que el usuario quiere leer para tomar esa decisión básica. [6]

La información de encaminamiento relaciona destinos con salidas o próximos nodos. El crecimiento de Internet exigió organizar esas decisiones en ámbitos diferentes y permitir que distintas regiones utilizaran sus propios mecanismos internos. La conectividad depende de infraestructura y acuerdos entre redes, además de protocolos. [1]

Un paquete no lleva necesariamente el itinerario completo decidido por el emisor. Las decisiones pueden cambiar cuando cambian las rutas o las condiciones. Puede haber varios caminos posibles; la elección no debe interpretarse siempre como el trayecto geográfico más corto. [1] [6]

IP trata cada datagrama como una entidad independiente. Puede perderse, llegar duplicado o hacerlo fuera de orden. Su campo TTL limita la vida del datagrama y permite descartar los que agotan ese límite, evitando una circulación indefinida. [6]

### Qué añade TCP

TCP ofrece a la aplicación un flujo de bytes fiable y ordenado. Utiliza números de secuencia, reconocimientos de recepción y retransmisiones para recuperar pérdidas. También detecta errores mediante una suma de comprobación. Esa comprobación no sustituye la protección criptográfica frente a un atacante. [9] [15]

Si llegan primero los datos iniciales y después otros posteriores, TCP puede retener estos últimos mientras recupera la parte que falta. La aplicación recibe el flujo en orden, aunque los datagramas no hayan seguido ese orden durante el viaje. [9]

El **control de flujo** adapta el envío a lo que puede aceptar el receptor. El **control de congestión** busca evitar que el emisor sobrecargue la red. Son problemas distintos: un receptor puede disponer de memoria suficiente mientras un enlace intermedio está saturado. TCP necesita ambos mecanismos. [9]

La fiabilidad tampoco significa éxito ilimitado. Una interrupción permanente puede terminar la conexión. Un reconocimiento TCP acredita recepción en el extremo de transporte, no que la aplicación haya guardado un archivo o completado una operación. Para conocer ese resultado se necesita la respuesta del servicio. [9] [14]

## DNS: encontrar un servicio por su nombre

Las direcciones IP sirven para encaminar, pero son poco cómodas como nombres de uso cotidiano. En la primera etapa se distribuía un archivo central, HOSTS.TXT, con correspondencias entre nombres y direcciones. Mantenerlo y repartirlo resultó cada vez más difícil a medida que crecían los equipos y las organizaciones participantes. [7]

Paul Mockapetris diseñó el **Domain Name System**, DNS. Sus primeras especificaciones aparecieron en 1983. El RFC 1034 de noviembre de 1987 revisó sus conceptos a partir de la experiencia con implementaciones. Fechar el DNS sólo en 1987 confundiría la revisión con el diseño inicial. [7]

DNS combina una jerarquía de nombres con una base de datos distribuida. En `www.example.org`, las etiquetas separadas por puntos expresan niveles de esa jerarquía. La administración puede delegarse: distintos responsables mantienen información de distintas **zonas**. Un servidor autoritativo responde por los datos de la zona que administra. [7]

El programa o servicio que busca una respuesta se llama **resolutor**. Si no dispone de una respuesta utilizable en caché, puede seguir referencias hacia servidores capaces de proporcionarla. No existe una consulta obligatoria a un único servidor que conozca todas las direcciones de Internet. [7]

Las respuestas pueden guardarse temporalmente. Su TTL indica durante cuánto tiempo se puede conservar un registro en caché antes de volver a consultarlo. Este TTL cumple una función distinta del TTL de IP: uno limita la conservación de información DNS y el otro la vida de un datagrama. [6] [7]

DNS no sirve sólo para encontrar direcciones de servidores web. También contiene información utilizada por otros servicios, como el correo. Un nombre puede tener varias direcciones, y un mismo servidor puede atender varios nombres. El dominio identifica recursos y ámbitos de administración; no es el archivo de una página ni su contenido. [7] [14]

## NSFNET y la expansión más allá de ARPANET

La National Science Foundation estadounidense lanzó NSFNET en 1986 para conectar investigadores con centros de supercomputación. Su papel fue ampliar el acceso académico y enlazar redes regionales, no inventar los protocolos de Internet. TCP/IP proporcionó una base compartida para esa expansión. [1] [8]

Dennis Jennings participó en la decisión de utilizar TCP/IP en el programa. Stephen Wolff desarrolló una estrategia que combinaba expansión de infraestructura con una futura menor dependencia de financiación federal directa. Las políticas de acceso y financiación influyeron en quién podía conectarse y cómo crecían los servicios. [1]

La infraestructura troncal de NSFNET tenía una política orientada a investigación y educación. El desarrollo de redes comerciales y servicios de proveedores abrió otras vías de conectividad. La transición fue gradual: incluyó inversiones privadas, interconexiones y cambios de financiación. [1]

ARPANET se retiró de servicio en 1990. En abril de 1995 terminó la financiación de la troncal NSFNET. Internet continuó funcionando a través de otras redes y proveedores, y la NSF siguió apoyando investigación. El cierre de una red troncal no era el cierre del sistema global de redes. [1] [8]

## La Web: del problema documental del CERN a los navegadores

### Propuesta, implementación y difusión

En el CERN, equipos científicos de instituciones diferentes necesitaban compartir información. Tim Berners-Lee propuso en marzo de 1989 un sistema que combinaba redes e hipertexto. El **hipertexto** permite enlazar documentos o recursos para seguir relaciones entre ellos, en lugar de leer siempre una secuencia fija. [10]

Berners-Lee y Robert Cailliau formalizaron una propuesta en noviembre de 1990. Al terminar ese año ya funcionaban el primer servidor y el navegador de Berners-Lee. Este navegador permitía también editar páginas. La propuesta, el software operativo y la difusión posterior son hitos diferentes. [10]

La Web articuló identificadores de recursos, HTTP para el intercambio y HTML para describir documentos con enlaces. HTML es un lenguaje de marcado: indica estructuras como títulos, párrafos y vínculos. No establece por sí mismo cómo deben circular los paquetes entre redes. [13] [14]

Nicola Pellow desarrolló un navegador de modo línea que facilitó el acceso desde sistemas distintos del utilizado por el navegador inicial. El software se ofreció a colegas del CERN en marzo de 1991. Berners-Lee lo anunció en grupos de noticias de Internet en agosto de ese año. [10]

El 30 de abril de 1993, el CERN puso el software de la Web en dominio público. Esa decisión facilitó su utilización y desarrollo sin exigir regalías por aquel software. No convirtió en dominio público los textos, fotografías o programas que otras personas publicaran mediante la Web. [10] [11]

### Por qué importaron los navegadores

Mosaic, desarrollado en NCSA, Universidad de Illinois, apareció en 1993. Marc Andreessen y Eric Bina participaron en su desarrollo. Su instalación accesible, interacción gráfica y presentación de imágenes junto al texto ayudaron a extender el uso de la Web. [10] [12]

Ya existían navegadores anteriores. Mosaic fue importante por su difusión y facilidad de uso, no por inventar la Web o el concepto de navegador. La disponibilidad de versiones para distintos entornos ayudó a acercar el sistema a usuarios fuera de los equipos iniciales de investigación. [10] [12]

Un navegador solicita recursos, interpreta sus formatos y ofrece una interfaz para consultarlos. Un **buscador** es un servicio que localiza información y devuelve resultados, habitualmente mediante páginas web. Es posible escribir una dirección directamente sin pasar por un buscador. La combinación de ambas funciones en una interfaz no las vuelve equivalentes.

### Estándares y compatibilidad

Berners-Lee fundó W3C en octubre de 1994 en el MIT, con colaboración del CERN y apoyo internacional. El consorcio coordinó el desarrollo de estándares web para permitir una evolución compatible entre herramientas e instituciones. En 2023 pasó a organizarse como una entidad de interés público sin fines de lucro. [13]

La interoperabilidad requiere que productores y lectores de documentos compartan convenciones. Un sitio no debería depender de que su visitante utilice exactamente el programa con que fue creado. El desarrollo de estándares abiertos permite discutir esas convenciones y construir implementaciones diferentes. [13]

La documentación de Internet tiene su propia trayectoria. Steve Crocker inició la serie RFC en 1969. Jon Postel desempeñó un papel duradero en su edición y coordinación. La IETF trabaja sobre protocolos de Internet; W3C coordina estándares de la Web. Estas actividades se complementan, pero las instituciones no son intercambiables. [1] [13]

Tampoco todo RFC es automáticamente un estándar. La serie incluye especificaciones e información de otros tipos. Al consultar un documento hay que atender a su propósito, fecha y relación con revisiones posteriores. El RFC 9293, por ejemplo, reemplazó la especificación anterior de TCP en 2022. [1] [9]

## HTTP y HTTPS: pedir recursos y proteger el intercambio

### Una dirección y una respuesta

Consideremos esta dirección de ejemplo:

`https://www.example.org/redes?idioma=es`

`https` es el esquema que indica un acceso HTTP protegido. `www.example.org` identifica el anfitrión por su nombre. `/redes` es la ruta del recurso y `idioma=es` es una consulta cuyo significado decide el servicio. La URL completa proporciona más información que el dominio. Si no se especifica otro puerto, HTTPS utiliza por defecto el 443. [14]

Un **puerto** ayuda a distinguir servicios o flujos en un extremo de comunicación. No es un conector físico. La dirección IP y el puerto cumplen funciones diferentes, y ambos pueden intervenir para llegar al servicio correcto. [9] [14]

HTTP organiza peticiones y respuestas. Una petición GET solicita una representación de un recurso. La respuesta contiene un código de estado y puede incluir contenido y metadatos. Un estado 200 indica éxito de la petición; 404 informa que el servidor no encontró una representación actual del recurso solicitado. Este último caso puede producirse aunque la conexión a Internet funcione. [14]

Una página puede depender de varios recursos. Por eso, recibir su documento inicial no significa haber terminado todos los intercambios necesarios. Las cachés pueden conservar respuestas permitidas y evitar repetir ciertas transferencias. Son un mecanismo distinto de la caché de DNS, aunque ambas reutilicen información. [14]

### Qué protege TLS

HTTPS protege la comunicación HTTP mediante mecanismos como TLS. Sus objetivos incluyen autenticar al servidor para el origen solicitado, mantener confidenciales los datos intercambiados y detectar alteraciones. TLS 1.3 se especificó en agosto de 2018. [14] [15]

Durante el intercambio inicial se acuerdan parámetros criptográficos y claves. En una conexión web habitual, el servidor presenta un certificado y demuestra que posee la clave privada correspondiente. El cliente verifica que la identidad sea adecuada para el nombre solicitado y que el certificado resulte confiable según su configuración. Cifrar sin comprobar la identidad dejaría abierta la posibilidad de hablar con un impostor. [14] [15]

La autenticación del servidor no equivale a identificar al usuario. TLS puede autenticar también al cliente, pero esa función es opcional. Un inicio de sesión de una aplicación constituye otro procedimiento. [15]

HTTPS protege el intercambio entre sus extremos, no la veracidad de lo publicado. Un sitio engañoso puede ofrecer una conexión correctamente cifrada. Los extremos siguen teniendo acceso al contenido y TLS tampoco oculta toda característica del tráfico, como su longitud. La evaluación de fuentes y el cuidado de los dispositivos siguen siendo necesarios. [14] [15]

### HTTP no utiliza siempre TCP

HTTP/1.1, HTTP/2 y HTTP/3 comparten los significados básicos de peticiones, respuestas y recursos, pero organizan la transmisión de manera diferente. El RFC 9110 reúne esas semánticas comunes. No presenta cada nueva versión como una eliminación automática de la anterior. [14]

HTTP/2 permite intercambios concurrentes sobre una conexión, aunque una pérdida en TCP puede detener temporalmente la entrega de datos de varias transacciones. HTTP/3, especificado en junio de 2022, utiliza QUIC, un transporte seguro sobre UDP que integra TLS 1.3. QUIC ofrece entrega fiable por flujo y reduce ese bloqueo entre flujos diferentes. [14] [16]

Usar UDP como base no significa renunciar a la fiabilidad: QUIC aporta sus propios mecanismos. HTTP/3 tampoco reemplaza IP, DNS o HTML. Cambia la manera de transportar intercambios HTTP. El recorrido hasta 2025 conserva esa distinción entre infraestructura, transporte y aplicación; los hitos normativos más recientes aquí fechados corresponden a 2022. [9] [16]

## Cronología: investigaciones, redes y estándares

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1961 | Kleinrock publica un trabajo sobre flujo de información en redes. | Aporta análisis matemático que influirá en diseño y medición. [1] |
| Agosto de 1964 | RAND publica el volumen V de los informes de Baran. | Examina redes distribuidas, bloques de mensajes y supervivencia. [2] |
| 1965 | Davies y su equipo desarrollan la conmutación de paquetes en NPL. | Es una línea de investigación paralela a las estadounidenses. [1] [3] |
| 1967 | Roberts y Scantlebury intercambian información en una conferencia. | El diseño de ARPANET incorpora ideas y terminología del NPL. [1] |
| Septiembre de 1969 | Primer IMP de ARPANET instalado en UCLA. | BBN construye los conmutadores; UCLA prepara mediciones. [1] |
| Finales de 1969 | ARPANET conecta cuatro centros. | UCLA, SRI, UCSB y Utah forman su red inicial. [1] |
| 1970 | NPL desarrolla su red de comunicaciones. | Lleva la conmutación de paquetes a un sistema experimental. [3] |
| 1972 | Demostración pública de ARPANET organizada por Kahn. | Muestra una red operativa y favorece el conocimiento de sus aplicaciones. [1] |
| Mayo de 1974 | Cerf y Kahn publican su artículo de intercomunicación. | Propone conectar redes heterogéneas mediante un protocolo común. [4] |
| Septiembre de 1981 | Publicación del RFC 791. | Especifica IP y sus funciones de datagramas y direccionamiento. [6] |
| 1 de enero de 1983 | ARPANET pasa de NCP a TCP/IP. | Adopción coordinada, precedida por el plan RFC 801. [1] [5] |
| Noviembre de 1983 | Primeras especificaciones de DNS. | Mockapetris propone nombres y datos administrados de forma distribuida. [7] |
| 1986 | Lanzamiento de NSFNET. | Conecta investigadores con centros de supercomputación. [8] |
| Noviembre de 1987 | Publicación del RFC 1034. | Revisa el diseño del DNS tras experiencia con implementaciones. [7] |
| Marzo de 1989 | Berners-Lee presenta su primera propuesta de la Web. | Busca compartir información científica mediante hipertexto. [10] |
| Finales de 1990 | Primer servidor y navegador web operativos en CERN. | La implementación sigue a la propuesta; Berners-Lee y Cailliau formalizan el proyecto. [10] |
| Agosto de 1991 | Anuncio del software web en grupos de Internet. | Amplía su difusión fuera del entorno inicial del CERN. [10] |
| 1993 | NCSA publica Mosaic. | Facilita la consulta gráfica de la Web, que ya tenía navegadores. [10] [12] |
| 30 de abril de 1993 | CERN pone el software web en dominio público. | Facilita su utilización sin convertir los contenidos ajenos en libres. [11] |
| Octubre de 1994 | Fundación de W3C. | Coordinación internacional de estándares de la Web. [13] |
| Abril de 1995 | Termina la financiación de la troncal NSFNET. | La conectividad continúa mediante otras redes y proveedores. [1] [8] |
| 1997 | HTTP/1.1 se publica en la vía de estándares. | Amplía y precisa funciones del intercambio web. [14] |
| Agosto de 2018 | Publicación de TLS 1.3. | Especifica autenticación y protección del canal. [15] |
| Junio–agosto de 2022 | RFC 9110, RFC 9114 y RFC 9293. | Semántica común de HTTP, HTTP/3 sobre QUIC y revisión de TCP. [9] [14] [16] |
| 2023 | W3C adopta una entidad propia sin fines de lucro. | Continúa su misión de desarrollar estándares abiertos. [13] |

## Glosario breve

- **Anfitrión o host:** equipo que actúa como extremo de una comunicación. [6]
- **Paquete:** unidad de datos acompañada de información de control. Su formato depende del protocolo. [9]
- **Datagrama IP:** unidad independiente utilizada por IP para comunicar redes. [6]
- **Encapsulación:** inclusión de datos de una capa dentro de la unidad utilizada por otra. [6]
- **Encaminamiento:** decisión sobre cómo dirigir datos hacia su destino. [6]
- **Dominio:** ámbito de una jerarquía de nombres; un nombre de dominio expresa una posición en ella. [7]
- **Resolutor:** componente que obtiene respuestas del sistema de nombres. [7]
- **Servidor autoritativo:** servidor que responde por los datos de una zona DNS. [7]
- **URL:** identificador que permite localizar un recurso mediante un esquema y otros componentes. [14]
- **HTTP:** familia de protocolos de petición y respuesta utilizada por la Web. [14]
- **TLS:** protocolo que establece un canal con autenticación y protección criptográfica. [15]
- **Interoperabilidad:** capacidad de implementaciones distintas para trabajar juntas mediante convenciones compatibles. [4] [13]

## Actividades con respuestas

### 1. Separar infraestructura y servicio

**Actividad.** Una persona abre una página guardada en un servidor de su escuela, aunque la salida a Internet está desconectada. ¿Hay red? ¿Está utilizando la Web? ¿La prueba demuestra acceso a Internet?

**Respuesta.** Hay una red si el equipo consulta el servidor a través de una conexión local. Puede utilizar tecnologías de la Web en esa red interna. La consulta no demuestra acceso a Internet: sólo acredita conectividad con ese servidor. [1] [14]

### 2. Seguir un paquete y un flujo

**Actividad.** Los datos de una transferencia TCP llegan fuera de orden. Explica qué función tienen el encaminador, IP y TCP. ¿Debe el encaminador reconstruir el documento completo?

**Respuesta.** El encaminador decide próximos saltos utilizando información de red. IP transporta datagramas independientes y no garantiza su orden. TCP recupera pérdidas y entrega un flujo ordenado al extremo receptor. El encaminador no necesita reconstruir el documento para reenviar los paquetes. [6] [9]

### 3. Leer una dirección

**Actividad.** En `https://www.example.org:8443/curso/redes`, identifica esquema, nombre del anfitrión, puerto y ruta. ¿Es 8443 el puerto predeterminado de HTTPS? ¿La ruta se consulta como nombre DNS?

**Respuesta.** El esquema es `https`, el anfitrión es `www.example.org`, el puerto es `8443` y la ruta es `/curso/redes`. El puerto predeterminado es 443, pero esta dirección especifica otro. DNS puede resolver el nombre del anfitrión; la ruta identifica el recurso dentro del servicio. [7] [14]

### 4. Ordenar y explicar los hitos

**Actividad.** Ordena: propuesta de la Web, transición de ARPANET a TCP/IP, liberación del software web y artículo de Cerf y Kahn. Explica por qué ninguna fecha resume toda la historia.

**Respuesta.** Artículo de 1974; transición de 1983; propuesta de 1989; liberación de 1993. Corresponden a publicación de una arquitectura, adopción de protocolos, propuesta de un sistema de información y decisión sobre disponibilidad del software. Cada hito responde a un problema diferente. [4] [1] [10] [11]

### 5. Diagnosticar sin confundir niveles

**Actividad.** Clasifica estos casos: el nombre de un servidor no se resuelve; una conexión termina con un error de certificado; el servidor responde 404. ¿Cuál demuestra que la página es falsa?

**Respuesta.** El primero afecta a la resolución de nombres. El segundo indica un problema de verificación de identidad o confianza en la conexión segura. El tercero es una respuesta HTTP sobre el recurso solicitado. Ninguno, por sí solo, demuestra falsedad del contenido. Una conexión HTTPS correcta tampoco acredita la verdad de una página: esa evaluación requiere examinar sus afirmaciones y fuentes. [7] [14] [15]

## Referencias

[1]: https://www.internetsociety.org/internet/history-internet/brief-history-internet/ "Internet Society — A Brief History of the Internet"
[2]: https://www.rand.org/content/dam/rand/pubs/research_memoranda/2008/RM3097.pdf "RAND — On Distributed Communications: V. History, Alternative Approaches, and Comparisons"
[3]: https://www.npl.co.uk/about-us/history/timeline "National Physical Laboratory — NPL’s digital story"
[4]: https://www.cs.princeton.edu/courses/archive/fall06/cos561/papers/cerf74.pdf "Cerf y Kahn — A Protocol for Packet Network Intercommunication"
[5]: https://www.rfc-editor.org/rfc/rfc801 "RFC Editor — RFC 801: NCP/TCP transition plan"
[6]: https://www.rfc-editor.org/rfc/rfc791 "RFC Editor — RFC 791: Internet Protocol"
[7]: https://www.rfc-editor.org/rfc/rfc1034 "RFC Editor — RFC 1034: Domain names - concepts and facilities"
[8]: https://www.nsf.gov/impacts/internet "National Science Foundation — Birth of the Commercial Internet"
[9]: https://www.rfc-editor.org/rfc/rfc9293 "RFC Editor e IETF — RFC 9293: Transmission Control Protocol"
[10]: https://home.cern/science/computing/the-birth-of-the-web/short-history-web/ "CERN — A short history of the Web"
[11]: https://cds.cern.ch/record/1164399?ln=en "CERN Document Server — Software release of WWW into public domain"
[12]: https://www.ncsa.illinois.edu/research/project-highlights/ncsa-mosaic/ "NCSA, Universidad de Illinois — NCSA Mosaic"
[13]: https://www.w3.org/about/history/ "W3C — History"
[14]: https://www.rfc-editor.org/rfc/rfc9110 "RFC Editor e IETF — RFC 9110: HTTP Semantics"
[15]: https://www.rfc-editor.org/rfc/rfc8446 "RFC Editor e IETF — RFC 8446: The Transport Layer Security Protocol Version 1.3"
[16]: https://www.rfc-editor.org/rfc/rfc9114 "RFC Editor e IETF — RFC 9114: HTTP/3"
