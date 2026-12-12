# Computación en la nube: historia, arquitectura y decisiones

Autor: Manus AI para computo.org · Edición de trabajo del 12 de diciembre de 2026 · Redacción original en español. Los ejemplos de museo, préstamos y costes son propios. Las fuentes enlazadas conservan sus derechos. Esta lectura no crea servicios, cuentas ni contratos.

La computación en la nube permite obtener capacidad de cálculo, almacenamiento y aplicaciones mediante servicios accesibles por red. Su rasgo distintivo es cómo se solicitan, comparten, miden y liberan esos recursos. Un equipo puede desplegar una aplicación sin comprar los servidores físicos que la ejecutarán. Sigue necesitando decidir quién accede, dónde permanece la información y cómo recuperarse de un fallo. [1] [11]

Una nube utiliza computadoras, redes, edificios y electricidad. La abstracción cambia qué administra el usuario y qué administra el proveedor. Para comprenderla seguiremos dos ejemplos ficticios: un museo que publica una colección digital y una biblioteca que registra préstamos. Tienen necesidades diferentes, aunque ambos se consulten desde un navegador.

## 1. Cronología: del tiempo compartido a los servicios gestionados

| Fecha | Acontecimiento | Contexto |
| --- | --- | --- |
| 1964 | IBM inicia CP-40 como proyecto experimental de tiempo compartido. | CP/CMS investiga la separación de entornos sobre una computadora compartida; es un antecedente de virtualización, no una nube moderna. [3] |
| 1967 | CP-67 amplía esa línea de investigación. | IBM lo ofrece a clientes de tiempo compartido como producto con soporte. [3] |
| 1972-08-02 | IBM anuncia VM/370. | Las máquinas virtuales pasan a una familia comercial del System/370. [3] |
| Década de 1990 | El alojamiento web compartido y CGI permiten ejecutar programas sin administrar una máquina exclusiva. | Comparten algunas ideas con serverless posterior, aunque difieren en aislamiento, escala y medición del uso. [10] |
| 2006-03-14 | Amazon anuncia S3. | Ofrece almacenamiento de objetos mediante una interfaz de servicios web; la marca AWS ya tenía antecedentes anteriores. [4] |
| 2006-08-25 | Amazon anuncia la beta limitada de EC2. | El servicio proporciona entornos virtuales de cálculo e imágenes de máquina; el anuncio distingue expresamente su condición de beta. [5] |
| 2008-04-07 | Google presenta la vista previa de App Engine. | La plataforma integra ejecución web, almacenamiento persistente, balanceo y escalado automático. [6] |
| 2009-02-10 | Berkeley publica Above the Clouds. | El informe relaciona elasticidad, economía de los centros de datos y obstáculos como dependencia y transferencia. [2] |
| 2010-02-01 | Microsoft anuncia la disponibilidad general de Windows Azure y SQL Azure. | El anuncio comercial distingue esta etapa de las vistas previas anteriores. [7] |
| 2011-09 | NIST publica SP 800-145. | Establece cinco características, tres modelos de servicio y cuatro modelos de despliegue como vocabulario de referencia. [1] |
| 2011-12 | NIST publica SP 800-144. | Organiza los problemas de seguridad, privacidad y responsabilidad al utilizar nube pública. [14] |
| 2012-05 | NIST publica SP 800-146. | Examina arquitecturas, costes, oportunidades y riesgos de los servicios de nube. [11] |
| 2013-03 | Solomon Hykes presenta Docker en PyCon. | La herramienta facilita crear y distribuir entornos basados en contenedores Linux. [8] |
| 2014-06 | Comienza la historia pública de Kubernetes. | El primer commit es del día 6; el anuncio público del proyecto llega el día 10. [8] |
| 2015-07-21 | Se publica Kubernetes 1.0. | Su lanzamiento coincide con el anuncio de su donación a la recién formada CNCF. [8] |
| 2019-02-10 | Berkeley publica su estudio sobre serverless. | Examina la separación entre cómputo y estado, la asignación automática y los límites del modelo. [10] |
| 2024-06-06 | La comunidad de Kubernetes documenta diez años del proyecto. | Su retrospectiva muestra la combinación de contenedores, interfaces extensibles y trabajo de muchas organizaciones. [8] |
| 2025 | La Agencia Internacional de la Energía publica Energy and AI. | El informe sitúa los centros de datos dentro del sistema eléctrico y distingue estimaciones históricas de escenarios futuros. [15] |

## 2. Qué hereda la nube y qué reorganiza

El tiempo compartido permitió que varias personas utilizaran una computadora mediante sesiones diferenciadas. La virtualización añadió otra separación: presentar varias máquinas lógicas sobre recursos físicos comunes. La historia de CP/CMS y VM/370 muestra que compartir capacidad y aislar entornos precede en décadas a los servicios comerciales de nube. [3]

La expansión de los servicios web reunió otras condiciones. Los proveedores necesitaban centros de datos extensos, redes y programas capaces de coordinar muchas máquinas. También necesitaban procedimientos para sustituir equipos averiados mientras el servicio continuaba. La infraestructura podía ofrecerse a organizaciones externas mediante interfaces programables. [2]

S3 y EC2 ilustran dos recursos distintos: conservar objetos y ejecutar software en máquinas virtuales. App Engine presentó un nivel de abstracción diferente, con una estructura de aplicación y más operaciones gestionadas. Azure añadió otra trayectoria comercial. Estos hitos ayudan a explicar los modelos técnicos; no establecen una clasificación de proveedores actuales. [4] [5] [6] [7]

El informe de Berkeley de 2009 destacó poder empezar con poca capacidad y liberarla cuando dejara de ser necesaria. Relacionó esa flexibilidad con la multiplexación: reunir cargas de distintos clientes cuyos máximos de uso no siempre coinciden. También examinó disponibilidad, confidencialidad, dependencia y movimiento de datos. Su taxonomía histórica difiere de la de NIST; las categorías de este capítulo siguen a NIST. [2] [1]

La novedad se entiende mejor como una reorganización del acceso y la operación. Virtualizar una computadora es un mecanismo. Ofrecer recursos mediante autoservicio medido y elástico constituye un modelo de servicio. Una organización puede utilizar virtualización sin haber construido una nube. [1] [11]

## 3. Las cinco características de NIST

NIST describe la nube como acceso por red, bajo demanda, a un conjunto compartido de recursos configurables. Estos pueden aprovisionarse y liberarse con poco esfuerzo administrativo o interacción humana con el proveedor. La definición de Peter Mell y Timothy Grance se concreta en cinco características. Las siguientes explicaciones son paráfrasis docentes. [1]

**Autoservicio bajo demanda.** El usuario autorizado puede solicitar capacidad sin que una persona del proveedor tramite cada petición. Una interfaz permite crear un entorno, comprobar su estado o retirarlo. La autorización sigue siendo necesaria: autoservicio no significa acceso sin control.

**Acceso amplio por red.** Las capacidades se ofrecen mediante mecanismos de red que pueden utilizar dispositivos distintos. El acceso puede pasar por Internet o por conexiones restringidas. La definición no obliga a que cualquier persona pueda entrar en la aplicación.

**Agrupación de recursos.** El proveedor reúne capacidad para varios consumidores y reasigna recursos físicos o virtuales según la demanda. El cliente suele seleccionar una ubicación general, no un servidor físico concreto. El aislamiento entre consumidores forma parte del problema técnico.

**Elasticidad rápida.** Los recursos pueden aumentar y disminuir con la necesidad. Esa adaptación puede automatizarse. La impresión de capacidad abundante tiene límites operativos: las solicitudes siguen dependiendo de políticas, disponibilidad y capacidad de la infraestructura. [1] [11]

**Servicio medido.** El sistema registra uso en unidades adecuadas: almacenamiento, procesamiento, transferencia o cuentas activas, entre otras. Medir permite controlar y comunicar consumo. La facturación por uso es habitual, pero la existencia de un contador no explica por sí sola toda la factura. [1]

Guardar archivos en una computadora remota cumple sólo parte de esta descripción. Para reconocer el modelo hay que mirar también aprovisionamiento, agrupación, elasticidad y medición.

## 4. IaaS, PaaS y SaaS: hasta dónde administra cada parte

En **infraestructura como servicio**, IaaS, el usuario obtiene procesamiento, almacenamiento y red para ejecutar software. Normalmente administra el sistema operativo invitado, sus aplicaciones y parte de la configuración de red. El proveedor conserva el control de la infraestructura física subyacente. [1] [11]

En **plataforma como servicio**, PaaS, se despliega una aplicación sobre un entorno que mantiene el proveedor. El equipo elige su código y configura las opciones permitidas. Delega más tareas relacionadas con máquinas, sistemas operativos y ejecución. El App Engine presentado en 2008 ilustra esta búsqueda de un entorno donde concentrarse en desarrollar aplicaciones. [1] [6]

En **software como servicio**, SaaS, se utiliza una aplicación del proveedor, por ejemplo mediante navegador o API. El consumidor administra usuarios, información y opciones disponibles, sin mantener toda la pila que ejecuta el servicio. Una aplicación SaaS puede estar construida sobre servicios de infraestructura de otra empresa. [1] [2]

Hay otra clasificación independiente: el **despliegue**. NIST distingue nube privada para una organización, comunitaria para organizaciones con intereses compartidos, pública para uso abierto por el público e híbrida cuando se conectan infraestructuras de nube diferenciadas. Una nube privada puede estar gestionada por terceros y fuera del edificio de la organización. [1]

«Pública» describe la oferta de infraestructura, no la visibilidad de sus datos. Una biblioteca puede mantener registros privados en nube pública. Tampoco basta utilizar dos marcas comerciales para describir una arquitectura híbrida: hay que explicar qué infraestructuras se conectan y cómo intercambian aplicaciones o información. [1] [14]

## 5. Cómo una petición se convierte en recursos físicos

Una solicitud de capacidad llega primero a los servicios de administración. Allí se comprueba la identidad, se evalúan los permisos y se busca dónde asignar recursos. Después se preparan las conexiones de red, el almacenamiento y el entorno de ejecución. El modelo lógico de NIST distingue gestión general de la nube, gestión de conjuntos de máquinas y ejecución en los equipos anfitriones. [11]

El **hipervisor** permite presentar máquinas virtuales sobre hardware compartido. Cada máquina invitada ve procesadores, memoria y dispositivos virtuales. Su sistema operativo utiliza esa representación mientras el anfitrión coordina los recursos reales. La separación facilita asignar capacidad a clientes diferentes y cambiar su distribución. [11]

![Un portátil de biblioteca, un teléfono y una estación de trabajo utilizan servidores físicos; tres escenas distinguen guardar documentos, ejecutar tareas y controlar quién puede acceder.](../sitio/assets/img/explicacion-nube.webp)

*Figura. La nube tiene máquinas reales: el servicio abstrae infraestructura física y separa capacidades de almacenamiento, ejecución y control de acceso. La ilustración es conceptual y original; no representa la arquitectura de un proveedor concreto. [1] [11] [14]*

Conviene distinguir la administración del servicio y su trabajo cotidiano. La primera crea recursos, cambia permisos o decide dónde ejecutar una tarea. El segundo recorrido atiende una página, lee un objeto o procesa una consulta. Una aplicación necesita comprender qué ocurre si falla cualquiera de esas dependencias. [11] [14]

También hay recursos con ciclos de vida diferentes. Una instancia de cálculo puede retirarse mientras los datos permanecen en almacenamiento separado. Los archivos guardados sólo en un entorno temporal requieren otra estrategia si deben sobrevivir a su sustitución. El diseño debe identificar explícitamente qué componentes son reemplazables y cuáles conservan estado. [10] [17]

La abstracción ofrece una interfaz más sencilla que la infraestructura completa. Debajo siguen existiendo límites de memoria, redes congestionadas, discos y programas que pueden fallar. El contrato técnico del servicio especifica qué parte de ese comportamiento queda a cargo del proveedor. [11]

## 6. Contenedores, Kubernetes y serverless

Una máquina virtual incluye su propio sistema operativo sobre hardware virtualizado. Un contenedor agrupa la aplicación y sus dependencias, y utiliza mecanismos de aislamiento del sistema anfitrión. En el modelo habitual de contenedores Linux comparte el núcleo de ese sistema con otros contenedores. Por eso su frontera de aislamiento difiere de la de una máquina virtual. [9]

La imagen del contenedor ayuda a repetir un entorno. Para mantener muchos entornos hace falta decidir dónde ejecutarlos, cómo encontrarlos y cuándo reemplazarlos. Kubernetes expresa un estado deseado y utiliza controladores para acercar el estado real a esa descripción. Puede distribuir cargas, reiniciar componentes y coordinar cambios de versión. [9]

Kubernetes puede utilizarse fuera de una nube pública. Tampoco proporciona por sí solo todos los componentes de una aplicación: la base de datos, la cola y la estrategia de observación requieren decisiones adicionales. Un sitio estático pequeño no necesita adoptar un clúster de contenedores para ser una publicación bien diseñada. [9]

En **serverless**, el equipo delega la asignación de entornos de ejecución y utiliza servicios medidos a un nivel más cercano al trabajo realizado. Una función puede activarse al recibir un evento. Los servidores físicos continúan existiendo; cambia quién administra su provisión. El estudio de Berkeley de 2019 destaca la separación entre cómputo y almacenamiento. [10]

El alojamiento compartido y CGI de los años noventa ya permitían ejecutar código sin administrar un servidor exclusivo. Serverless retoma esa aspiración con otros mecanismos de aislamiento, escalado y medición. Hay compromisos sobre arranque, duración, comunicación y acceso al estado. Deben estudiarse en el servicio concreto, sin convertir límites históricos del informe en valores actuales. [10]

## 7. Regiones, zonas y ubicación de los datos

Una **región** suele organizar una oferta de servicios en un área geográfica. Una **zona** suele identificar un ámbito de aislamiento dentro de esa organización. Los nombres no son equivalencias universales: las garantías y el alcance pertenecen a cada proveedor y servicio. [11] [12]

La documentación de AWS ofrece un ejemplo concreto. Describe regiones separadas y zonas de disponibilidad dentro de cada región. Una zona puede comprender uno o más centros de datos. Por tanto, no es correcto sustituir automáticamente «zona» por «edificio». La documentación distingue también recursos regionales y zonales. [12]

Para una biblioteca, elegir ubicación afecta al tiempo de respuesta y a la recuperación. También afecta a los requisitos sobre tratamiento de información. Deben identificarse las ubicaciones de los datos principales, las copias y los registros de actividad. La localización elegida para una aplicación no responde por sí sola todas las preguntas de privacidad. [14]

Distribuir réplicas entre zonas reduce ciertas dependencias locales. Utilizar otra región añade separación geográfica, pero exige coordinar transferencias, identidad y recuperación. La documentación de AWS advierte que la replicación entre regiones no es automática para todos los tipos de recursos. [12]

La cercanía tampoco se resume en distancia sobre un mapa. Importan el recorrido de red y el tiempo de respuesta del servicio. Un diseño debe medir las operaciones que utilizarán sus lectores, en lugar de deducir su experiencia sólo del nombre de una ubicación. [11]

## 8. Objetos, bloques y datos con estructura

El **almacenamiento de objetos** conserva unidades identificadas mediante claves y accesibles por una interfaz. Una fotografía digital, una grabación o una exportación de catálogo encajan en ese modelo. El anuncio original de S3 ya describía objetos con claves asignadas por el desarrollador y permisos de acceso. [4]

Un objeto no necesita presentarse a la aplicación como un disco conectado. La aplicación solicita guardar o recuperar una unidad identificada. El diseño debe comprobar qué operaciones y garantías ofrece la interfaz, especialmente al modificar objetos y coordinar referencias a ellos. [4] [11]

El **almacenamiento por bloques** presenta un volumen que una máquina puede utilizar de manera semejante a un disco. Sobre ese volumen se pueden crear sistemas de archivos o guardar datos de aplicaciones. EBS documenta esta relación entre volumen e instancia, además de instantáneas que permiten restaurar nuevos volúmenes. [17]

Una base de datos añade otro nivel: consultas, índices, transacciones y reglas sobre registros. Puede utilizar almacenamiento por bloques debajo o una arquitectura distribuida diferente. Guardar fotografías como objetos no sustituye automáticamente el control transaccional que necesita una biblioteca para prestar un ejemplar una sola vez. [11]

En nuestro ejemplo, las portadas y los comprobantes irán a objetos. Las relaciones entre usuarios, ejemplares y préstamos estarán en la base de datos. La aplicación conservará identificadores que relacionen ambos mundos. También deberá resolver qué hacer si guarda un archivo pero falla al registrar su referencia.

## 9. Redes privadas, balanceo y CDN

Una red virtual permite organizar conexiones y reglas dentro de la infraestructura compartida. El diseño decide qué componentes reciben conexiones externas y cuáles sólo aceptan tráfico de otros servicios autorizados. Un cortafuegos y la segmentación reducen caminos de acceso; las identidades y los permisos siguen siendo necesarios. [11] [14]

Un balanceador reparte solicitudes entre instancias disponibles. Para hacerlo necesita saber cuáles están preparadas para servir. Si una aplicación guarda la sesión únicamente en una instancia, cambiar de destino puede perder ese estado. Separar el estado del procesamiento facilita sustituir y multiplicar las instancias. [9] [10]

Una **red de distribución de contenidos**, CDN, mantiene puntos de entrega distribuidos. Cuando una copia válida está en caché, el borde puede responder sin volver a buscar el archivo en el origen. Ante un fallo de caché, solicita el contenido al origen y puede conservarlo para próximas peticiones. Así describe CloudFront su mecanismo básico. [16]

El origen mantiene la versión de referencia. Las reglas de caché determinan durante cuánto tiempo pueden utilizarse copias. Si el museo corrige un horario, necesita una política que permita renovar esa información. Para una imagen versionada puede elegir una duración distinta. [16]

Un punto de presencia de CDN no equivale a una zona donde ejecutar cualquier aplicación. Tampoco cualquier respuesta debe almacenarse en una caché compartida. Los datos personales y los resultados autenticados requieren una política específica para impedir que una respuesta termine expuesta a otro usuario. [12] [14] [16]

## 10. Escalabilidad y elasticidad no son lo mismo

La **escalabilidad** describe cómo un sistema puede atender más trabajo al cambiar su capacidad. El escalado vertical aumenta recursos de una unidad. El horizontal añade unidades que trabajan en conjunto. La **elasticidad** describe la adaptación de esa capacidad a la demanda, también cuando la demanda disminuye. [1] [2] [9]

Una aplicación puede admitir muchas instancias y mantenerlas encendidas todo el mes. Será escalable, pero no estará aprovechando una adaptación elástica. También puede tener una capa web elástica y una base de datos que limite el conjunto. La capacidad útil depende del recorrido completo de una operación. [2] [10]

Imaginemos una jornada ficticia. Mantener diez instancias durante veinticuatro horas consume 240 horas-instancia. Si bastan dos durante veinte horas y hacen falta diez durante cuatro, se asignan 80 horas-instancia. La diferencia es 160, dos tercios de la asignación inicial. El cálculo se ha verificado con Python.

Este modelo docente omite arranque, transferencias y otros servicios. Por eso expresa capacidad asignada, no una promesa de reducción de factura. Tampoco supone que multiplicar máquinas acelere cualquier tarea en la misma proporción. Las partes secuenciales, la coordinación y el movimiento de datos pueden dominar el tiempo. [2]

Una regla automática necesita una señal adecuada. La CPU puede ayudar para cierta carga; una cola que crece puede revelar mejor la necesidad de trabajadores. Los límites máximos, la reducción gradual y las alertas protegen frente a una demanda que crezca más deprisa que la capacidad o el presupuesto. [9] [10] [14]

## 11. Arquitectura resiliente: qué ocurre cuando algo falla

La **disponibilidad** se refiere a poder utilizar el servicio cuando se necesita. La **durabilidad** se refiere a conservar los datos. Una aplicación puede estar temporalmente inaccesible sin perder información. También puede responder correctamente mientras falta una parte de sus archivos. Evaluar ambas propiedades evita confundir continuidad con conservación. [11] [14]

La resiliencia empieza por identificar dependencias. Dos instancias detrás de un balanceador pueden resistir la pérdida de una instancia. Si ambas dependen de una única base de datos sin recuperación prevista, el punto de fallo permanece. Distribuir componentes entre ubicaciones sólo ayuda frente a los fallos que esa distribución realmente separa. [10] [12]

Los errores de software y de configuración pueden alcanzar varias ubicaciones al mismo tiempo. También pueden compartirse identidad, administración o una versión defectuosa de la aplicación. El informe de Berkeley ya examinaba estas dependencias comunes al discutir continuidad de servicio. [2]

En el ejemplo docente utilizaremos esperas limitadas, reintentos espaciados y operaciones que toleren repetición. Si un cliente no recibe respuesta tras confirmar un préstamo, puede volver a solicitarlo. Una clave de operación permite reconocer la repetición en vez de crear dos préstamos. Es una decisión de nuestra aplicación, no una garantía de cualquier cola o nube.

La observación debe seguir resultados útiles: préstamos confirmados, errores, tiempo de respuesta y antigüedad de mensajes pendientes. Una máquina encendida no demuestra que el usuario haya completado su tarea. Las pruebas de recuperación deben incluir la pérdida de una dependencia y la lectura de los datos restaurados. [11] [14]

## 12. La responsabilidad compartida cambia con el servicio

El proveedor y el cliente administran partes distintas del sistema. En IaaS, el proveedor mantiene infraestructura e hipervisor, mientras el cliente suele mantener el sistema operativo invitado. En servicios más gestionados, el proveedor asume más capas. Los datos, las autorizaciones y el uso de la aplicación siguen exigiendo decisiones del consumidor. [1] [11] [13]

La documentación de AWS lo ejemplifica con EC2 y almacenamiento gestionado. Para una instancia, el cliente mantiene parches del sistema invitado, software y configuración de su cortafuegos. Para ciertos servicios de datos, el proveedor mantiene las capas subyacentes, pero el cliente debe gestionar permisos y opciones de protección. [13]

«Gestionado» debe traducirse en tareas concretas. ¿Quién actualiza el motor? ¿Quién activa una copia? ¿Quién recibe y atiende una alerta? ¿Quién verifica la restauración? El reparto cambia según el servicio elegido y su configuración. NIST relaciona esta delimitación con la supervisión y la responsabilidad de la organización. [14]

En el museo, quien publica debe garantizar que sólo salgan documentos autorizados. En la biblioteca, alguien debe retirar permisos cuando una persona deja su puesto. Delegar el mantenimiento del hardware no resuelve ninguna de esas dos tareas.

## 13. Identidades, permisos y cifrado

La gestión de identidades y accesos, **IAM**, relaciona identidades con acciones autorizadas sobre recursos. Autenticar comprueba una identidad; autorizar decide qué puede hacer. Una cuenta correctamente autenticada puede carecer de permiso para descargar un archivo o modificar una política. [14]

En nuestros ejemplos se separarán tres funciones: publicar contenido, operar la aplicación y consultar información. El proceso que entrega imágenes no necesita poder borrar todas las copias. El trabajador que prepara un comprobante no necesita cambiar permisos de administración. Esa separación limita el alcance de una credencial comprometida. [13] [14]

Las credenciales de servicios no deben incorporarse a páginas descargadas por el navegador. El diseño debe gestionar su entrega, retirada y renovación, y registrar las acciones relevantes. NIST señala la necesidad de proteger los mecanismos de autenticación y autorización, además de observar su funcionamiento. [11] [14]

El cifrado protege información en tránsito y almacenada frente a determinados accesos. Sus garantías dependen también de quién controla las claves y de qué procesos pueden descifrar. Una aplicación autorizada a leer datos puede seguir utilizándolos indebidamente. La gestión de claves, los permisos y el código forman parte de la misma decisión operativa. [14]

La biblioteca debe proteger también sus registros de actividad. Un mensaje de error que copie una ficha personal puede crear otra colección sensible. El diseño docente registrará identificadores de operación y fallos necesarios, evitando duplicar datos personales sin propósito. [14]

## 14. Copias, restauración y continuidad

Una réplica actualizada ayuda a continuar ante ciertos fallos. Puede reproducir también un borrado o una modificación equivocada. Por eso el diseño necesita versiones o copias recuperables de estados anteriores, además de réplicas operativas. Las copias requieren políticas de acceso y conservación propias. [14] [17]

Para concretar la continuidad podemos preguntar cuánto trabajo reciente se acepta perder y cuánto tiempo puede permanecer interrumpida la función. Esas decisiones orientan frecuencia de copia, recursos de recuperación y procedimientos. NIST recomienda ajustar respaldo y recuperación a los requisitos de continuidad de la organización. [14]

En el ejemplo de la biblioteca, recuperar la base sin sus comprobantes deja información incompleta. Recuperar objetos sin sus referencias puede dejar archivos que nadie sabe asociar a una operación. La estrategia necesita un punto de recuperación coherente o un procedimiento para reconciliar diferencias.

Una instantánea de volumen es una herramienta de recuperación. No demuestra por sí sola que todas las partes de una aplicación estén coordinadas. La prueba debe restaurar, abrir los datos y verificar operaciones representativas. También debe comprobar que se dispone de claves y permisos para hacerlo. [14] [17]

Guardar una copia fuera del ámbito administrativo habitual puede reducir algunos riesgos compartidos. Exige resolver acceso, actualización y coste de transferencia. Una copia inaccesible por pérdida de credenciales o claves no cumple la función para la que fue creada. [11] [14]

## 15. Ejemplo propio: museo estático con objetos y CDN

El Museo del Cálculo del Puerto es ficticio. Publica fichas históricas, imágenes autorizadas y transcripciones. El contenido cambia cuando el equipo editorial prepara una edición. La lectura pública no necesita cuentas ni consultas a una base de datos.

El equipo genera HTML, hojas de estilo e imágenes antes de publicar. Un almacenamiento de objetos conserva los archivos de la edición. Una CDN entrega copias a los visitantes y consulta el origen cuando las necesita. Ese recorrido aprovecha el mecanismo origen–caché documentado, sin mantener un proceso de aplicación para producir cada página. [4] [16]

Las imágenes llevan nombres versionados. El HTML puede renovarse con mayor frecuencia para reflejar correcciones. La política de caché diferencia ambos casos. La publicación conserva un manifiesto de archivos y una copia de la edición anterior para poder volver atrás.

La credencial de publicación permite actualizar el contenido. La identidad de entrega sólo necesita leer los objetos autorizados. Los borradores, permisos de reproducción y documentos internos permanecen fuera del conjunto público. La CDN y el almacenamiento requieren configuración coherente para que esa separación se mantenga. [13] [16]

Si llega una clase completa al mismo tiempo, las copias de borde pueden atender numerosas lecturas. Si se solicita una imagen nueva, puede ser necesario recuperar su primera copia desde el origen. Una CDN no elimina toda dependencia del origen ni sustituye la conservación del archivo editorial. [16]

El equipo comprueba enlaces, alternativas textuales y disponibilidad del contenido antes de cada edición. También ensaya restaurar una edición completa. Esas tareas editoriales siguen existiendo aunque la entrega sea un servicio gestionado. No hemos abierto una cuenta ni desplegado este museo: es una arquitectura docente.

## 16. Ejemplo propio: préstamos con cola, base de datos y objetos

La biblioteca ficticia permite prestar ejemplares y generar comprobantes. La aplicación web recibe la solicitud de una persona autenticada. Una base de datos conserva el estado del ejemplar y confirma el préstamo mediante una operación transaccional. Los archivos de comprobantes se conservan en objetos.

Generar el comprobante puede tardar más que confirmar el préstamo. Por eso una cola separa ese trabajo de la respuesta inmediata. El mensaje contiene un identificador de operación. Un trabajador obtiene los datos autorizados, genera el archivo y registra su ubicación. La división entre cálculo y servicios de estado sigue los mecanismos estudiados para aplicaciones de nube. [10] [11]

Elegimos que la transacción registre también un trabajo pendiente. Un proceso publica esos pendientes en la cola y marca su progreso. Así evitamos depender de que una escritura en la base y un envío independiente ocurran siempre juntos. El diseño completo debe resolver reintentos y repeticiones en ambas etapas.

El trabajador comprueba si ya existe un resultado para el identificador recibido. Si recibe de nuevo el mismo mensaje, reutiliza o completa ese resultado. El usuario ve «préstamo confirmado, comprobante pendiente» mientras termina el trabajo. Son reglas explícitas de nuestro ejemplo, no características universales de los servicios de mensajería.

La cola absorbe un aumento temporal, pero no crea capacidad infinita. Si el ritmo de llegada supera durante mucho tiempo al de procesamiento, los mensajes se acumulan. El diseño observa su antigüedad y añade trabajadores dentro de un límite. También reserva un tratamiento separado para mensajes que fallan repetidamente.

Las instancias web pueden sustituirse sin perder los préstamos confirmados porque ese estado reside en la base. La red restringe el acceso directo a los componentes internos. Cada trabajador recibe permisos limitados para sus objetos. La recuperación debe ensayar conjuntamente base, pendientes y comprobantes. [10] [13] [14]

## 17. Costes: un ejercicio con supuestos ficticios

El coste depende de lo que se reserva, de lo que se consume y del trabajo operativo que sigue siendo necesario. Deben considerarse almacenamiento, ejecución, solicitudes, transferencia, observación y recuperación. El análisis de NIST incluye también migración y salida de la nube. Una tarifa de procesador no representa el coste total. [11]

**Todas las cantidades y tarifas de esta tabla son inventadas.** Utilizamos unidades monetarias ficticias, UM, sin asociarlas a proveedor, moneda o precio actual. Suponemos GB decimales y un mes docente. No aplicamos impuestos, tramos, cuotas gratuitas, mínimos ni reglas reales de redondeo.

| Partida del museo ficticio | Supuesto de cálculo | Coste en UM |
| --- | --- | --- |
| Almacenamiento de objetos | 120 GB-mes × 0,02 UM por GB-mes | 2,40 |
| Lecturas en el origen | 800.000 solicitudes ÷ 10.000 × 0,004 UM | 0,32 |
| Transferencia de salida de CDN | 300 GB × 0,06 UM por GB | 18,00 |
| Solicitudes a CDN | 1.500.000 solicitudes ÷ 10.000 × 0,008 UM | 1,20 |
| Cómputo para preparar ediciones | 48 horas × 0,05 UM por hora | 2,40 |
| Partida fija docente de operación | Importe supuesto del mes | 4,00 |
| Total del modelo | Suma de las seis partidas | 28,32 |

Las lecturas al origen y las solicitudes a CDN son contadores separados del supuesto. No deducimos una de otra porque una página puede necesitar varios objetos. El modelo omite otros movimientos de datos; en una factura real habría que comprobar cada recorrido y su regla de cobro. [11] [16]

Una reserva presupuestaria ficticia del veinte por ciento añade 5,664 UM. El total sin redondear es 33,984 UM; mostrado con dos decimales resulta 33,98 UM. La reserva es dinero previsto para variaciones, no consumo ya ocurrido.

Si sólo la salida aumenta a 900 GB, el total base pasa a 64,32 UM. Con la misma reserva resulta 77,184 UM, presentado como 77,18 UM. Triplicar una partida no triplica toda la suma. Los cálculos se verificaron con Python utilizando aritmética decimal:

```python
from decimal import Decimal as D

base = (
    D(120) * D("0.02")
    + D(800000) / D(10000) * D("0.004")
    + D(300) * D("0.06")
    + D(1500000) / D(10000) * D("0.008")
    + D(48) * D("0.05")
    + D("4.00")
)
con_reserva = base * D("1.20")
mas_salida = base + D(600) * D("0.06")
assert base == D("28.32")
assert con_reserva == D("33.984")
assert mas_salida == D("64.32")
assert mas_salida * D("1.20") == D("77.184")
```

La transferencia de salida, o **egress**, merece atención cuando hay muchas descargas o grandes migraciones. La caché puede reducir ciertas consultas al origen sin eliminar la entrega de bytes al visitante. Para controlar consumo hacen falta medición y límites adecuados, no sólo una estimación inicial. [2] [11] [16]

## 18. Dependencia del proveedor y portabilidad

La dependencia, o **vendor lock-in**, aparece cuando cambiar de proveedor requiere transformar datos, reescribir interfaces o reconstruir operaciones. El informe de Berkeley ya la consideraba un obstáculo. El problema incluye semántica y procedimientos, además del formato del archivo exportado. [2] [11]

Un contenedor puede facilitar mover una aplicación. No transporta automáticamente su base de datos, sus identidades ni las garantías de su cola. Un formato de exportación abierto ayuda a conservar información, pero la aplicación nueva debe interpretar los mismos hechos y mantener sus relaciones. [9] [11]

En la biblioteca, una prueba de salida debe recuperar ejemplares, préstamos y comprobantes con sus identificadores. También debe reconstruir permisos y procesos pendientes. En el museo, conservar fuentes, originales y manifiestos permite generar otra entrega sin depender de las copias de caché.

Los servicios especializados pueden ahorrar desarrollo y mantenimiento. A cambio, pueden exigir adaptación al migrar. La decisión razonable identifica ese intercambio y conserva un procedimiento de salida proporcionado al valor de la información. El coste de transferir y verificar datos forma parte de esa decisión. [11] [14]

## 19. Sostenibilidad: edificios, energía y trabajo útil

Los centros de datos consumen electricidad para cálculo, almacenamiento y redes. También necesitan refrigeración y equipos auxiliares. La Agencia Internacional de la Energía estima que los centros de datos consumieron aproximadamente 415 TWh en 2024. Esa estimación equivale a alrededor del 1,5 % del consumo eléctrico mundial de aquel año. [15]

El dato abarca centros de datos en general, no sólo nube pública. Tampoco permite asignar una cantidad uniforme de energía a cada visita a una página. La AIE describe diferencias entre instalaciones y reconoce incertidumbre en las estimaciones y escenarios. [15]

Agrupar cargas puede mejorar el aprovechamiento del hardware. La elasticidad permite liberar capacidad que un consumidor deja de necesitar. El resultado ambiental depende de cómo se opere la infraestructura y de cuánto trabajo total se solicite. La eficiencia por tarea y el consumo agregado son medidas diferentes. [2] [10] [15]

En el museo podemos reducir imágenes innecesariamente grandes y evitar regenerar archivos que no cambiaron. En la biblioteca podemos limitar registros redundantes y revisar cuánto tiempo conservar resultados temporales. Son decisiones de diseño para disminuir trabajo y almacenamiento evitables; no les atribuimos una reducción de emisiones inventada.

Una evaluación ambiental debe indicar qué incluye: operación eléctrica, infraestructura, equipos y periodo considerado. También debe explicar qué actividad útil compara. Elegir una arquitectura por su etiqueta «nube» no sustituye esa medición. [15]

## 20. Glosario de mecanismos y decisiones

**API:** interfaz mediante la que un programa solicita operaciones a otro servicio. [11]

**CDN:** red de entrega que puede conservar copias de contenidos cerca de los puntos desde los que se consultan. [16]

**Contenedor:** entorno de aplicación aislado que, en el modelo habitual descrito, comparte el núcleo del sistema anfitrión. [9]

**Elasticidad:** adaptación de recursos a cambios de demanda, incluyendo su liberación. [1]

**Escalado horizontal:** aumento o disminución del número de unidades de ejecución. [9]

**Hipervisor:** capa que presenta y administra máquinas virtuales sobre recursos físicos. [11]

**IAM:** gestión de identidades, autenticación y autorizaciones para recursos y acciones. [14]

**IaaS, PaaS y SaaS:** modelos de infraestructura, plataforma y software como servicio, con distintos ámbitos de administración. [1]

**Instantánea:** representación recuperable del estado de un recurso en un momento; su alcance depende del recurso y de cómo se haya obtenido. [17]

**Objeto:** unidad de almacenamiento identificada mediante una clave y manipulada a través de una interfaz. [4]

**Origen:** fuente de referencia desde la que la CDN recupera contenidos. [16]

**Región y zona:** ámbitos de ubicación y aislamiento definidos por una infraestructura; sus garantías deben comprobarse en su documentación. [12]

**Serverless:** modelo que delega la asignación de entornos y ofrece ejecución o servicios de estado mediante abstracciones gestionadas y medidas. [10]

**Transferencia de salida:** movimiento de datos fuera de un ámbito de servicio; sus posibles cargos dependen del recorrido y del modelo de facturación. [11] [16]

## 21. Actividades sin cuentas ni servicios reales

**Reconocer el modelo.** Describe un servidor remoto contratado por un año y configurado manualmente. Después describe capacidad solicitada y liberada mediante autoservicio. Señala qué características de NIST aparecen explícitamente en cada caso y cuáles necesitarías comprobar. La distancia del servidor no basta para responder. [1]

**Seguir una visita al museo.** Dibuja navegador, CDN y origen. Representa una imagen presente en caché y otra ausente. Después añade una corrección urgente del horario. Explica qué contenido debe renovarse y qué versión antigua conviene conservar. [16]

**Encontrar una dependencia común.** Dibuja dos instancias web conectadas a una base de datos. Decide qué ocurre si falla una instancia y qué ocurre si se pierde el acceso a la base. Añade una recuperación y explica qué datos podrían faltar cuando se reanude el servicio. [12] [14]

**Repetir una solicitud.** En la biblioteca, el préstamo queda confirmado, pero la respuesta no llega al navegador. Diseña un identificador que permita reconocer el segundo intento. Repite el razonamiento para un mensaje duplicado en la cola y para un comprobante creado antes de un fallo.

**Modificar el presupuesto.** Con las tarifas ficticias, cambia únicamente la salida a 600 GB. El resultado base esperado es 46,32 UM. Con reserva del veinte por ciento y redondeo final resulta 55,58 UM. Identifica qué partidas permanecen iguales y por qué. Verifica con el código, sin consultar precios comerciales.

**Ensayar una salida.** Prepara en papel un inventario de lo que debe exportar el museo o la biblioteca. Incluye contenido, estructura, permisos y material necesario para comprobar la recuperación. Distingue conservar los datos de reconstruir una aplicación que pueda utilizarlos. [11] [14]

## Referencias

Fuentes consultadas el 12 de diciembre de 2026. Los documentos en inglés se han sintetizado en español con redacción propia. Los anuncios históricos se utilizan para fechar hechos, no para recomendar servicios ni trasladar sus precios y límites a la actualidad.

[1]: https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-145.pdf "The NIST Definition of Cloud Computing"
[2]: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2009/Archive/EECS-2009-28.pdf "Above the Clouds: A Berkeley View of Cloud Computing"
[3]: https://www.ibm.com/support/pages/zvm/history/timeline.html "z/VM History: Timeline"
[4]: https://press.aboutamazon.com/2006/3/amazon-web-services-launches "Amazon Web Services Launches"
[5]: https://aws.amazon.com/blogs/aws/amazon_ec2_beta/ "Amazon EC2 Beta"
[6]: https://cloudplatform.googleblog.com/2008/04/introducing-google-app-engine-our-new.html "Introducing Google App Engine + our new blog"
[7]: https://blogs.microsoft.com/blog/2010/02/01/windows-azure-general-availability/ "Windows Azure General Availability"
[8]: https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/ "10 Years of Kubernetes"
[9]: https://kubernetes.io/docs/concepts/overview/ "Overview"
[10]: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2019/Archive/EECS-2019-3.pdf "Cloud Programming Simplified: A Berkeley View on Serverless Computing"
[11]: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-146.pdf "Cloud Computing Synopsis and Recommendations"
[12]: https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html "AWS Regions and Availability Zones"
[13]: https://aws.amazon.com/compliance/shared-responsibility-model/ "Shared Responsibility Model"
[14]: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-144.pdf "Guidelines on Security and Privacy in Public Cloud Computing"
[15]: https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai "Energy demand from AI"
[16]: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html "What is Amazon CloudFront?"
[17]: https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html "What is Amazon Elastic Block Store?"
