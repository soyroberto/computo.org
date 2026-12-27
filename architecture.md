# Arquitectura de computo.org

computo.org es un portal independiente de historia de la computación en español. La lectura pública se entrega como HTML estático completo, generado desde Markdown y catálogos JSON. El laboratorio espacial y Linux son aplicaciones separadas ya publicadas en https://lab.computo.org/ y https://lab.computo.org/linux/. Esta ampliación no cambia sus motores ni su alojamiento.

## Estructura técnica

- contenidos/: artículos originales Markdown y catalogo.json, fuente única de títulos, temas, fechas y rutas.
- referencias/: metadatos bibliográficos por artículo. Los dos capítulos originales conservan sus definiciones de referencia y su fecha de consulta original.
- investigacion/: criterios, hallazgos con URLs y registro editorial para continuaciones.
- herramientas/contenido.py: conserva el cuerpo completo, procesa citas, crea anclas, tablas accesibles y bibliografía.
- herramientas/generar.py: inicio, índice de capítulos, temas, cronología, laboratorios, referencias y artículos.
- herramientas/componentes.py y plantillas/base.html: navegación, pie y documento compartido.
- herramientas/comprobar.py: pruebas persistentes de rutas, integridad, citas, metadatos, temas y referencias.
- sitio/: salida estática versionada, CSS modular, imágenes originales y descargas Markdown/JSON.

Dependencias editoriales fijadas en requirements-edicion.txt. La lectura no depende de Python, JavaScript, CDNs ni una API. La vista de desarrollo sirve sitio/ en el puerto 3000. El build gestionado utiliza los HTML generados y versionados; build.command=true y outputDirectory=sitio. No se activa servidor de aplicación ni base de datos.

## Respaldo versionado

Desde el 17 de diciembre, https://github.com/soyroberto/computo.org es el respaldo solicitado del código, contenido, recursos y cambios posteriores. github-backup es un remoto adicional; origin y el repositorio canónico del proyecto siguen gestionados por Manus. Ambas ramas main deben conservar las entregas autorizadas con historial integrado, sin force push. La configuración local de remotos no viaja dentro de Git; README registra cómo recuperar ese destino sin añadir credenciales al código. No hay sincronizador desatendido, Actions ni cambio de alojamiento. El respaldo incluye los prototipos versionados, no exporta el estado vivo de Cloudflare ni sesiones de los laboratorios.

## Identidad y diseño conservados

Movimiento: ilustración editorial didáctica con contornos de tinta y colores pastel. Principios: lectura larga tranquila, evidencia a la vista, navegación nativa y distinción explícita entre documentos y demostraciones. Fondo crema #fff8e9; tinta azul oscura #192e38; menta, violeta, azul y melocotón para diferenciar recorridos. Color de marca: verde petróleo #086a62.

Disposición: portada asimétrica de texto y Roberto, recorridos longitudinales, capítulos con índice lateral y medida de lectura en serif. Elementos distintivos: marca [c], contornos de dos píxeles, sombras desplazadas e insignias editoriales pequeñas. Se reutilizan las imágenes originales locales y Roberto; no se vuelve a abrir la referencia prohibida por el usuario.

Interacciones: enlaces HTML, detalles desplegables, anclas y tablas desplazables con teclado. Ningún control simulado. Sin animación ornamental; transiciones breves sólo para estados de foco y enlaces, respetando reducción de movimiento. Tipografía: Trebuchet MS para títulos, Arial para interfaz, Charter/Georgia para lecturas y Courier New para fechas/código.

Esencia: historia del cómputo en español que conecta mecanismos, personas y evidencia. Personalidad: clara, curiosa y rigurosa. Voz: títulos concretos y llamadas breves, como «Leer el capítulo» y «Ver la fuente de este acontecimiento». Roberto plantea preguntas; nunca se utiliza como autoridad histórica.

Las ilustraciones de conceptos usan el estilo aportado el 12 de diciembre: contornos azul oscuro y paneles ilustrados con violeta vivo, cian, menta y crema. Se colocan dentro de los capítulos, junto al mecanismo explicado, sin convertir la portada en un cartel de colores ni repetir a Roberto en cada imagen. No se reutilizan los logos o la composición de la referencia. Las cifras cuantitativas se representan determinísticamente; las ilustraciones conceptuales se generan de forma original y llevan alternativa y pie.

## Navegación y referencias

Una página canónica por capítulo dentro de historia/articulos/. Un capítulo puede pertenecer a varios temas sin duplicación. La cronología se deriva de tablas documentadas en los artículos y enlaza a sus secciones. La sección referencias/ reúne fuentes únicas por URL, sus metadatos y enlaces de vuelta a cada cita bibliográfica de los artículos. Las referencias por artículo se conservan completas y se descargan junto con sus textos.

La solicitud directa del 16 de diciembre elige computo.org y autoriza publicar y conectar el portal, sustituyendo la restricción anterior para el dominio principal. La conexión en el panel Dominios corresponde al propietario; los registros DNS web se ajustan sólo después, conservando correo y laboratorio. Mientras la conexión no esté confirmada, la edición mantiene noindex, omite canonicals y no declara un dominio conectado. Guardar un checkpoint y publicar son operaciones distintas; auto_publish permanece desactivado. El programa editorial permanece deshabilitado.

linux/index.html proporciona la entrada /linux y /linux/ con redirección HTML inmediata hacia https://lab.computo.org/linux/ y un enlace manual equivalente. No requiere JavaScript, iframe, servidor, proxy ni una copia del sistema emulado. Los enlaces directos al laboratorio siguen disponibles. La navegación y el manifiesto se generan desde las mismas fuentes y la ruta se comprueba como una página adicional, sin añadir un capítulo.

## Ampliación del día

Diez unidades independientes de investigación dentro de un único workflow, con caminos de salida exclusivos y bibliografía efectivamente abierta. El padre integra el catálogo y las páginas; no vuelve a investigar los temas delegados. Los bloques posteriores continúan en la misma tarea, cada dos horas y sólo hasta el 12 de diciembre de 2026 a las 23:59:59 +11. Cada bloque deja una entrega finita comprobada y actualiza el registro.

## Segunda tanda: memoria y almacenamiento

El capítulo 13 amplía un hueco temático sin sustituir artículos anteriores. Usa el catálogo y los mismos componentes; no añade runtime, servicios o dependencias. Sus 16 referencias alimentan el índice central, y sus 21 filas históricas alimentan la cronología. La figura de caché, RAM y SSD es conceptual, no una comparación cuantitativa. La investigación directa cubre un solo tema, por lo que no requiere un nuevo workflow ni nuevas tareas.

La ampliación visual posterior añade un cómic estático original y una fuente específica de HDD: el capítulo tiene ahora 17 referencias. Reutiliza el componente figure, el texto alternativo, el pie citado y las descargas portátiles. La narrativa explicativa permanece accesible sin movimiento ni JavaScript. No hay cambios de motores, infraestructura o laboratorios.

## Capítulo C y diseño de animación RAM/HDD

La solicitud directa añade el capítulo 14 de C mediante el catálogo existente, con bibliografía propia e hitos enlazados. Conserva íntegros los trece capítulos previos. Los ejemplos se extraen de bloques C identificados por archivo y se comprueban localmente con GCC y -std=c17; no se ejecuta código enviado por visitantes. El compilador interactivo sigue en fase de propuesta.

diseno/animacion-memoria/ conserva el guion técnico y el manifiesto de dos series ilustradas originales. El guion se exporta a descargas/animacion-memoria/ junto a las viñetas y es accesible como documento desde C. Sus doce escenas describen transiciones, copias de trabajo y durables, cachés, movimiento, accesibilidad y aceptación. No se añade una nueva aplicación, animación funcional ni ruta HTML ficticia; el número de páginas crece sólo con el capítulo C.

## Bases de datos y modelos de información

El capítulo 15 amplía la historia de la gestión de datos, sin habilitar una base de datos para el portal. Reutiliza el catálogo, los temas, la cronología y las descargas existentes. Las tres tablas de biblioteca son un ejemplo original. Sus once bloques SQL se extraen del propio Markdown y se ejecutan con SQLite en una conexión :memory:, sin archivos de datos ni servidor. La prueba comprueba resultados, NULL, integridad, unicidad condicionada y cancelación/confirmación; no demuestra durabilidad ni aislamiento distribuido.

El esquema de relaciones se escribe en Mermaid y se renderiza determinísticamente. La fuente y la procedencia se conservan en diseno/bases-datos/ y la imagen local en sitio/assets/img/. No utiliza generación de IA para representar claves o cardinalidades. Los catorce capítulos anteriores y prototipos/ permanecen íntegros.

## Nube, criptografía y Sala de claves

Los capítulos 16 y 17 amplían dos temas que no tenían artículo dedicado. Sus fuentes, hitos y descargas siguen el contrato editorial del catálogo. Las conexiones con redes, IA y cuántica se generan sin modificar esos textos anteriores. Las ilustraciones nuevas son conceptuales, no diagramas formales de protocolo ni afirmaciones cuantitativas.

Sala de claves es una actividad educativa integrada en el sitio Web existente, no un proyecto de juego nuevo ni un reemplazo de los laboratorios. Su página propia, laboratorios/criptografia/index.html, se genera desde una plantilla y carga sólo un módulo local de interfaz y otro de reglas. La excepción a la ausencia de scripts se limita a esa ruta; los capítulos y la navegación funcionan sin JavaScript. Los recursos del juego no se cargan en otras páginas.

El motor puro de JavaScript implementa César A–Z, sustitución monoalfabética, frecuencias, estados y puntuación. La tercera misión usa SHA-256 real de Web Crypto sobre mensajes ficticios UTF-8 en el navegador. No cifra datos sensibles ni implementa criptografía de producción. Las soluciones se distribuyen con el cliente porque es un ejercicio abierto, no una competición protegida contra trampas. No ejecuta un modelo de IA. No hay red, cuentas, almacenamiento persistente, seguimiento ni dependencias remotas.

La interfaz conserva crema/pastel y contornos oscuros. Presenta un expediente por vez, controles etiquetados de 44 píxeles como mínimo, lectura del descifrado en vivo, frecuencias textuales y barras deterministas. Las pistas, errores y victorias usan mensajes accesibles. El modo por defecto no tiene límite; el contrarreloj opcional ofrece pausa y se pausa cuando la pestaña pierde visibilidad. El reinicio borra sólo el estado en memoria. Las pruebas persistentes de Node verifican reglas y transiciones; las del portal limitan recursos ejecutables y comprueban enlaces de integración.

Las fuentes externas de los capítulos nuevos usan URLs completas, conforme a la preferencia del propietario. La navegación interna y los recursos locales siguen calculándose con rutas relativas portables. El 16 de diciembre se eligió computo.org, cuya conexión requiere confirmación; no se inventan enlaces absolutos ni se afirma que una ruta esté publicada sin comprobarla.

## Computación analógica y modelos continuos

El capítulo18 añade historia y mecanismos analógicos sin introducir una aplicación nueva. El catálogo existente incorpora su texto, bibliografía y dieciséis hitos a lecturas, temas, cronología, referencias y descargas. Los diecisiete Markdown previos y todos los prototipos permanecen íntegros.

El modelo original dx/dτ=u−x usa un diagrama Mermaid determinista con realimentación negativa y condición inicial. Su integrador es matemático no inversor; no se presenta como circuito cableable. La fuente y la procedencia quedan en diseno/computacion-analogica/ y el WebP local se registra en investigacion/ilustraciones.json. La tabla numérica representa la solución ideal, no medidas de una máquina. La lectura completa conserva HTML sin JavaScript y las mismas reglas de recursos y accesibilidad. No se altera la excepción exclusiva de Sala de claves ni ningún motor o servicio de los laboratorios.

## Robótica: percepción, planificación y control

El capítulo19 incorpora historia industrial y de IA encarnada, sensores, marcos, estimación, SLAM y control sin crear un robot, simulador o aplicación. El catálogo añade su lectura, bibliografía y veinte hitos a temas, cronología, referencias y descargas. Se conservan los dieciocho Markdown previos y los prototipos. Los ejemplos originales de base diferencial, brazo2R, estimación escalar y control muestreado representan modelos ideales con unidades y supuestos explícitos; no prescriben operar equipos reales.

El diagrama de ciclo robótico se conserva como fuente Mermaid y PNG en diseno/robotica/, con WebP local y procedencia en el manifiesto editorial. Sus flechas distinguen mediciones, estado/incertidumbre, referencias y órdenes. La supervisión es didáctica y se etiqueta como no certificada; no constituye diseño de un circuito de seguridad. La lectura y los recursos permanecen estáticos, sin modificar CSS, JavaScript, motores, servicios ni la excepción exclusiva de Sala de claves.

## Ciberseguridad: permisos, software y recuperación

El capítulo20 añade historia de protección multiusuario, identidad/autorización, seguridad por diseño, desarrollo, vulnerabilidades, detección e incidentes sin implementar controles de acceso ni cuentas nuevas. El catálogo integra su lectura,17referencias y14hitos en temas, cronología, referencias y descargas. Los diecinueve Markdown previos permanecen intactos. La biblioteca, matriz de permisos y ejemplos numéricos son modelos originales; los cálculos de alertas y recuperación se verifican con fractions/datetime, sin operar sobre infraestructura real.

La figura de autorización se construye en Mermaid con fuente, PNG y procedencia en diseno/ciberseguridad/ y WebP local registrado en el manifiesto editorial. Distingue contexto de identidad, autorización por recurso/acción, permiso acotado, denegación por no/error y registro mínimo de ambas decisiones. El acceso público es una regla explícita sin exigir cuenta. No representa el backend del portal. La lectura conserva HTML estático y no cambia CSS, JavaScript, motores, laboratorios, configuración o límites de Sala de claves.

## Búsqueda estática con Pagefind · 17 de diciembre de 2026

La nueva ruta buscar/index.html reutiliza cabecera, pie y diseño crema/pastel. herramientas/busqueda.py genera su interfaz; sitio/assets/js/busqueda.mjs consume la API real de Pagefind con carga diferida, fragmentos por sección y paginación de resultados. Sólo esta página y Sala de claves cargan scripts; las restricciones anteriores de excepción exclusiva del juego quedan ampliadas únicamente para esta búsqueda opcional. El buscador necesita HTTP/HTTPS y JavaScript, no file://; la lectura conserva su independencia.

El generador marca exclusivamente el título y el cuerpo de los capítulos con data-pagefind-body y excluye citas numéricas, bibliografía y ficha editorial. herramientas/indexar_busqueda.py ejecuta la dependencia Pagefind fijada después del HTML y sustituye sitio/pagefind/ para retirar archivos obsoletos. El índice y su runtime JS/WASM se versionan con sitio/; el alojamiento sirve esos archivos sin instalar un servicio. La generación editorial requiere la dependencia Python; el build publicado conserva command=true/outputDirectory=sitio.

Pagefind 1.6.0 puede absorber errores de descarga de bloques como resultados vacíos. El indexador genera computo-assets.json con metadatos, WASM y bloques del índice; la primera consulta comprueba y predescarga esos recursos locales, y sólo después crea una instancia del motor. La interfaz destruye/recrea instancias fallidas y permite reintentar una importación interrumpida. Los fragmentos de artículos se cargan en lotes. La versión y el binario extended están fijados; su aviso MIT se conserva en assets/licencias/pagefind.txt.

Tras reproducir video → vida, la interfaz deja de aceptar el truncamiento del modo normal de Pagefind. Cada palabra o frase entrecomillada se consulta con su modo exacto y se intersectan los identificadores: todas deben estar presentes en el capítulo, sin exigir adyacencia a palabras independientes. La consulta normal sólo ordena los documentos ya validados; nunca aporta fragmentos. Los fragmentos proceden de las consultas exactas y las secciones se deduplican por URL. Pagefind muta su caché de fragmentos: la interfaz serializa y copia los accesos al mismo documento para no intercambiar resaltados entre términos o consultas, manteniendo el paralelismo entre documentos diferentes. Se mantienen la normalización de tildes y las flexiones lingüísticas propias del índice español; «exacto» no promete identidad carácter a carácter ni búsqueda por significado. El generador añade a busqueda.mjs una versión SHA-256 de su contenido para renovar la caché de quienes usaron la primera versión. No se modifica el código distribuido de Pagefind ni los capítulos para simular coincidencias.

Las consultas se procesan en el navegador con recursos del mismo sitio, sin IA, API, cookies, historial persistente, analítica ni claves. Los parámetros q de la página permiten compartir o recuperar una búsqueda y no son secretos: una visita con esa URL puede aparecer en los registros normales del alojamiento. La interfaz no añade almacenamiento de consultas. Se conservan noindex, robots restrictivo, laboratorios y auto_publish=false. Este encargo implementa y guarda una versión para revisión; no publica automáticamente.

## Videojuegos: historia e interacción · 17 de diciembre de 2026

El capítulo21 cubre el tema ausente que motivó la búsqueda videojuego/videojuegos. Usa contenidos/videojuegos-historia-tecnologia.md y metadatos bibliográficos propios; el catálogo lo integra en Aplicaciones de la computación, Software y programación, Computación y sociedad y Componentes y arquitectura sin añadir una novena área. La cronología, las referencias, las descargas y el índice español se regeneran mediante las mismas herramientas. Los veinte Markdown anteriores no se alteran.

La figura original describe relaciones del bucle de interacción y se escribe en Mermaid, con fuente editable en diseno/videojuegos/ y WebP local registrado en el manifiesto de ilustraciones. La explicación equivalente permanece en el texto. Los ejemplos de estado, tiempos y memoria son modelos educativos propios, no código copiado ni juegos ejecutables. No se añaden emuladores, ROM, sprites de terceros, dependencias de lectura, scripts o servicios. La suite del buscador cambia videojuego/videojuegos a positivos según el contenido realmente servido y mantiene términos inventados para comprobar que no vuelve el truncamiento video → vida. La autorización específica incluye publicar el capítulo comprobado y respaldarlo en GitHub; no activa auto_publish ni reanuda la ampliación desatendida.

## Pong de Roberto: enlace a aplicación externa · 18 de diciembre de 2026

La preparación del 18 de diciembre se sustituye por el catálogo confirmado del 21 de diciembre. No se publica el enlace a pong.computo.org, que sigue sin conexión verificada. El capítulo conserva el acceso vigente al Pong clásico y enlaza https://computo.org/juegos/. Las aplicaciones permanecen independientes, con URLs completas y sin importar sus scripts o incrustarlas. No cambia el proyecto canónico ni el alojamiento.

## Catálogo Juegos · 21 de diciembre de 2026

herramientas/catalogo_juegos.py mantiene las tres fichas y genera juegos/index.html mediante los componentes comunes. herramientas/componentes.py registra la página y el enlace Juegos en la navegación; herramientas/generar.py integra el catálogo, un acceso en portada y su manifiesto. La página usa HTML estático, controles descritos en texto y enlaces nativos a las aplicaciones completas. Se reutilizan las tarjetas, colores y tipografía del portal, sin nuevas dependencias, cuentas, scripts, iframes, sesiones ni proxies. No se indexa como un capítulo en Pagefind.

Catmine, Pong clásico y muPong conservan sus alojamientos existentes. La adaptación móvil verificada corresponde al catálogo, no a los juegos; muPong se etiqueta escritorio por ahora y no se promete soporte táctil de Catmine. Los tres destinos no incluyen salas, apodos ni tokens en los enlaces. No se modifican DNS, Workers, Durable Objects, WebSockets, dominios de juegos, motores, repositorios de juegos o laboratorios. El encargo confirma una publicación explícita desde este portal, sin activar auto_publish, cambiar licencias o reanudar el programa editorial.


## Laberinto [c]: primera implementación independiente · 26 de diciembre de 2026

El diseño aprobado se implementa por etapas en juego-laberinto/, sin alterar sitio/, el catálogo ni los motores existentes. La primera entrega contiene cliente Canvas 2D/TypeScript, reglas puras y un modelo de salas sin transporte online. Sus requisitos y arquitectura están en ese directorio. No se crea un segundo proyecto Game administrado, pues su inicializador no está expuesto en esta tarea; esta limitación no cambia el alojamiento elegido para la fase Cloudflare.

El Preview puede servir /prototipos/laberinto/ desde el build local del juego mediante juego-laberinto/preview-server.mjs y seguir sirviendo sitio/ para las demás rutas. Sólo cambia el comando de desarrollo del puerto 3000; no build=true/sitio, features, dominios, analítica o auto_publish=false. El manifiesto ampliado se genera al responder en Preview, sin escribir en el manifiesto público. Esta ruta no se publica ni se incorpora a la navegación o Pagefind. La fase posterior usará Worker + Durable Objects SQLite nuevos, nunca los recursos de muPong o los laboratorios.

El 27 de diciembre se autoriza y despliega el individual como aplicación externa nueva de assets estáticos: https://laberinto-c.roberto-9c5.workers.dev/. Se cargan sólo HTML, JS y CSS del juego, sin módulos Worker ejecutables ni DO, KV, D1, sockets o servidor Node. El modelo puro de salas sigue sin transporte y la UI lo anuncia pendiente. La configuración reproducible, manifiesto y recibo sin credenciales están en juego-laberinto/cloudflare/; sus herramientas preparan una llamada MCP explícita y verifican HTTP, MIME y hashes. Esto no cambia la salida sitio/, DNS, dominios, catálogo, Pagefind, muPong, laboratorios o configuración Webdev y no constituye una nueva publicación del portal.

La ampliación solicitada a las 22:47 +11 implementa WebSockets autoritativos y dos clases SQLite propias de laberinto-c: sala y admisión global. Sólo /api/* y /ws ejecutan el Worker; el individual y assets permanecen locales/estáticos. El cliente separa autoridad de red, predicción, audio original opcional y renderizado. El piloto acota reservas y duración, conserva personajes e invitaciones privadas y usa checkpoints/hibernación fuera de simulación activa. Las pruebas utilizan workerd y almacenamiento local aislado; un proxy limitado a /prototipos/laberinto/api/* y /prototipos/laberinto/ws sirve el Preview sin cambiar rutas del portal. Sus requisitos y arquitectura detallados están en juego-laberinto/. Ninguna de estas ampliaciones regenera sitio/, conecta DNS, modifica muPong/laboratorios o publica el portal.
