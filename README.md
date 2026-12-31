# computo.org · Portal estático en ampliación

computo.org Website / La historia de las computadoras

El portal se genera desde artículos originales en español y un catálogo editorial JSON. Conserva los dos capítulos iniciales completos y amplía las lecturas, los ocho temas y la cronología. Una sección dedicada reúne las fuentes por institución o autor y enlaza a cada artículo que las utiliza. Funciona con archivos locales y no requiere JavaScript para leer o navegar.

Los laboratorios espacial y Linux están publicados por separado en https://lab.computo.org/ y https://lab.computo.org/linux/. La ampliación editorial conserva sus motores, sus límites y su alojamiento. El portal sigue sin CMS, base de datos, cuentas ni búsqueda de servidor. Guardar esta edición no migra el dominio computo.org ni publica automáticamente sus cambios.

## Capítulo 21: videojuegos · 17 de diciembre de 2026

La nueva lectura `contenidos/videojuegos-historia-tecnologia.md` incorpora historia de videojuegos y sus mecanismos: Tennis for Two, Spacewar!, Odyssey, Pong, arcades, cartuchos, computadoras, creadoras, La abadía del crimen, gráficos 3D, motores, tiempo, memoria, sonido, redes, móviles y preservación. Tiene 6.587 palabras según el contador editorial, 20 fuentes verificadas y 31 hitos. Una figura original explica el bucle entrada–estado–respuesta; su fuente Mermaid y PNG están en `diseno/videojuegos/`, y el WebP local está registrado en el manifiesto de ilustraciones. No incorpora ROM, recursos comerciales, un juego ejecutable ni otro emulador.

La edición integrada genera 31 páginas, 21 capítulos, 342 fuentes únicas, 384 hitos y 124.846 palabras. El capítulo pertenece a cuatro de las ocho áreas existentes. La ruta es `historia/articulos/videojuegos-historia-tecnologia.html`; las referencias por artículo y centrales, cronología, descargas y Pagefind se regeneran con el mismo comando. El índice español contiene 21 capítulos. Los veinte artículos anteriores y sus fuentes permanecen intactos; sólo su navegación enlaza la nueva lectura.

Pasaron 25 pruebas editoriales, cinco del indexador real, 14 Node, la UI completa de búsqueda y 50 comprobaciones de coincidencias en escritorio/móvil. «video», «videojuego», «videojuegos», «Atari», «Pong» y «videojuegos Atari» encuentran el capítulo; los términos inventados siguen vacíos y «vida» sólo resalta vida. La corrección del buscador no se modifica. La lectura sin JavaScript, figura, citas, cuatro temas y 31 hitos se verificaron en ambos tamaños; las 31 rutas y manifiesto dieron HTTP 200, al igual que ambos laboratorios. Pyright, compileall, node --check y git diff --check sin errores.

El propietario autorizó explícitamente añadir, publicar y respaldar el capítulo. La versión `9b97d2fa9de33cefc182f0f5f570be078e60a72c` quedó guardada y respaldada en GitHub y se publicó el 17 de diciembre a las 20:06 +11 en https://computo.org/historia/articulos/videojuegos-historia-tecnologia.html. Las 50 comprobaciones de coincidencias también pasaron sobre el dominio público. https://computo.org/buscar/?q=videojuego encuentra el capítulo. Descargas, figura y recursos del buscador coinciden byte por byte con los respaldados. `auto_publish` permanece apagado; este encargo no reanuda el programa editorial pausado. El recibo y las verificaciones están en `investigacion/registro-editorial.md`. Este cierre sólo actualiza documentación y no requiere otra publicación.

## Edición del 12 de diciembre de 2026

La arquitectura vigente se describe en `architecture.md` y los requisitos reconciliados en `requirements.md`. `contenidos/catalogo.json` mantiene títulos, temas, fechas y rutas. `referencias/` conserva los metadatos por artículo; `investigacion/` guarda hallazgos documentados y el registro editorial para las continuaciones de hoy. Las descargas incluyen Markdown completo y bibliografía JSON por artículo, además del catálogo general.

La generación usa `python3 -m herramientas.generar` y las pruebas `python3 -m herramientas.comprobar`. El catálogo de rutas es dinámico. La sección de referencias elimina duplicados por URL sin perder la relación con los artículos. Los campos de fuentes antiguas no registrados se señalan como tales y no se inventa una nueva fecha de consulta.

La edición ampliada produce 28 páginas y 20 capítulos completos. La biblioteca reúne 322 fuentes únicas y la cronología enlaza 353 hitos. El capítulo 13 desarrolla memoria y almacenamiento con 17 referencias y 21 acontecimientos. El capítulo 14 dedica 6.396 palabras a historia y práctica de C, con 14 referencias y 15 hitos. El capítulo 15 añade bases de datos: 6.592 palabras, 18 fuentes y 22 hitos. El capítulo 16 desarrolla la nube con 6.140 palabras, 17 fuentes y 18 hitos; el 17 explica criptografía, IA y transición poscuántica con 6.283 palabras, 18 fuentes y 18 hitos. El capítulo 18 desarrolla computación analógica con 6.889 palabras, 12 fuentes abiertas y 16 hitos: mareas, analizadores, MONIAC, integradores, escalado, errores, simulación híbrida y cálculo en memoria. El capítulo 19 añade robótica con 8.343 palabras, 14 fuentes y 20 hitos: Unimate, Shakey, SCARA, sensores, estimación, SLAM, planificación, cinemática, control, aprendizaje y colaboración humana. Sus modelos originales son ideales y sus actividades se realizan sobre papel, sin construir robots. El capítulo 20 añade ciberseguridad con 8.629 palabras, 17 fuentes y 14 hitos: Ware, Saltzer, Schroeder, Denning y CERT/CC; identidad, autorización, desarrollo, dependencias, detección, IA, respuesta y recuperación. Una biblioteca ficticia permite estudiar permisos y calcular tasas de alertas y objetivos RPO/RTO sin crear cuentas ni operar infraestructura. Los recuentos del generador incluyen tablas, pies y bibliografía. Se conservan íntegros los diecinueve Markdown anteriores y los prototipos.

La primera tanda incorporó cuatro ilustraciones originales de compilación, supercomputadoras, CPU/GPU y entrenamiento/inferencia. Memoria añade una figura de datos en uso/guardados y un cómic de seis viñetas RAM/HDD/SSD. Bases de datos añade un esquema determinista de claves y cardinalidades, con fuente Mermaid en `diseno/bases-datos/`. Nube y criptografía añaden dos ilustraciones conceptuales propias de 1920×1080. Analógica incorpora un modelo matemático de realimentación con fuente Mermaid en `diseno/computacion-analogica/`. Robótica añade un ciclo de percepción, estimación, planificación y control con fuente en `diseno/robotica/`, distinguiendo supervisión didáctica de seguridad certificada. Ciberseguridad incorpora un flujo de autorización con fuente en `diseno/ciberseguridad/`, diferenciando identidad, permiso por recurso/acción, denegación y registro; es un modelo sobre papel, no un backend del portal. Las doce figuras de artículos son WebP locales verificados con alternativas y pies citados; su procedencia se registra en `investigacion/ilustraciones.json`. Los cuatro diagramas Mermaid son deterministas, no imágenes generadas por IA.

`diseno/animacion-memoria/guion-tecnico.md` describe doce escenas y sus estados, controles, preguntas y criterios de aceptación. Lo acompañan dos series originales de seis viñetas cada una, WebP de 1280×1920, y un manifiesto con fuentes, hashes y revisión visual. El generador conserva copias portables en `sitio/descargas/animacion-memoria/`; C enlaza al guion. Es diseño, no animación funcional ni compilador web instalado.

La suite editorial actual tiene 25 pruebas. Incluye bibliografías, navegación, conservación de originales, índices C sin falsas citas, recursos del guion, ejemplos SQL y aislamiento del JavaScript del juego y del buscador opcional. `herramientas/comprobar_c.py` extrae los 13 bloques identificados del artículo, compila 11 programas con GCC 13.3.0 y C17 explícito, y ejecuta 23 casos incluyendo entrada inválida y enlace por objetos. No hubo advertencias. Trabaja en un directorio temporal, sin código de visitantes ni pruebas destructivas. `herramientas/comprobar_sql.py` extrae once bloques del capítulo 15 y verifica treinta casos con SQLite 3.45.1 en memoria: uniones, NULL, conteos, claves, unicidad parcial, planes y cancelación/confirmación. No crea archivos de datos ni demuestra durabilidad o aislamiento distribuido.

Sala de claves se integra en `sitio/laboratorios/criptografia/index.html` y tiene accesos desde portada, laboratorios y criptografía. Sólo esta página y Buscar cargan módulos JavaScript locales; los artículos siguen sin scripts. Ofrece César, sustitución monoalfabética y SHA-256 real de Web Crypto, con respuesta inmediata, tutorial, pistas, puntuación y reinicio. La práctica sin límite es predeterminada; el contrarreloj opcional tiene pausa. No hay IA remota, multijugador, cuentas, persistencia ni envío de mensajes. Romper sus cifrados clásicos no rompe AES/RSA/TLS.

`node --test herramientas/cripto-motor.test.mjs` ejecuta diez pruebas del motor, incluyendo vectores conocidos, 105 desplazamientos de ida y vuelta, tres variantes, mapas inválidos, puntuación, pausa y expiración. Con el servidor estático activo, `python3 -m herramientas.comprobar_juego_ui` comprueba las tres misiones reales en 1280×900 y 390×844, una partida de 275 puntos, pistas/errores, huellas UTF-8, reinicio y recursos locales; también comprueba lectura sin JavaScript. El juego requiere servir archivos por HTTP local o HTTPS: los módulos y Web Crypto no se garantizan al abrir un archivo con file://. Las páginas de lectura sí conservan su uso como archivos locales.

Las secciones siguientes documentan también la entrega inicial de dos capítulos. Sus recuentos antiguos no representan el tamaño de la edición ampliada; consultar el generador y el manifiesto para los recuentos actuales.

## Cierre de la jornada

El [estado editorial del 12 de diciembre](estado-editorial-2026-12-12.md) reúne el inventario final, las comprobaciones y los pendientes de lanzamiento. El portal contiene 118.259 palabras en veinte capítulos. El programa de continuaciones quedó deshabilitado y confirmado pausado; no se dejó trabajo para después de la autorización. La edición permanece sin publicar, con auto_publish desactivado. Una ampliación o publicación futura requiere un encargo nuevo.

## Solicitud de publicación · 16 de diciembre de 2026

El propietario autorizó publicar el portal en computo.org y mostrar accesos a /linux y lab.computo.org. La navegación incorpora Linux y la portada conserva ambos laboratorios. La nueva página linux/index.html redirige mediante HTML a https://lab.computo.org/linux/ y contiene un enlace manual; no copia ni modifica el Linux emulado. El portal genera 29 páginas y mantiene los veinte capítulos, las 322 fuentes y los 353 hitos anteriores.

El 17 de diciembre el propietario completó la vinculación en Dominios y pulsó Verify DNS. Manus confirmó active para computo.org y www.computo.org. El portal está disponible en https://computo.org/; www redirige al dominio principal. Se mantiene auto_publish=false. Los registros de correo y lab.computo.org no se cambiaron.

La publicación inicial con visibilidad pública permanece en https://computo-5jjeoqj7.manus.space. Tras conectar el dominio se verificaron por HTTPS las29rutas de computo.org y el manifiesto, además de www y ambos laboratorios. El enlace Linux desde la navegación pública alcanzó https://lab.computo.org/linux/ en Chromium. La versión servida corresponde al checkpoint de preparación; este registro posterior sólo cambia documentación. La edición conserva noindex, nofollow y el bloqueo de rastreo: habilitar su descubrimiento en buscadores queda como ajuste separado del dominio, sin impedir las visitas directas.

## Búsqueda Pagefind · 17 de diciembre de 2026

La implementación añade `buscar/index.html` y «Buscar» a la navegación compartida: el portal genera ahora 30 páginas. El buscador consulta los veinte capítulos completos y muestra títulos, fragmentos resaltados y hasta tres secciones enlazadas por lectura, en lotes de cinco capítulos. Se excluyen menús, fichas editoriales, citas numéricas y bibliografía repetida del índice; todos esos contenidos siguen íntegros en los artículos. No indexa prototipos ni contenido interno de los laboratorios externos.

`herramientas/busqueda.py` genera la página, `sitio/assets/js/busqueda.mjs` controla la interfaz y `herramientas/indexar_busqueda.py` construye el bundle al final de `python3 -m herramientas.generar`. Se fijan el wrapper `pagefind[extended]==1.6.0` y su ejecutable `pagefind-bin-extended==1.6.0` en las dependencias editoriales. Tras instalar `requirements-edicion.txt`, el mismo comando de generación actualiza HTML e índice; no hay un paso manual que recordar. Si falla la indexación, el comando falla y conserva el bundle previo. La reconstrucción correcta sustituye el directorio `sitio/pagefind/` completo para retirar fragmentos huérfanos. Se versiona todo el bundle; no guardar ahí archivos manuales.

La primera consulta carga el runtime JS/WASM local y verifica los pequeños bloques del índice mediante `computo-assets.json`, generado junto al bundle. Se predescargan esos bloques para distinguir un fallo de red de cero coincidencias; los textos de resultados se cargan por lotes. No hay un servicio de búsqueda, IA, cuentas, cookies ni almacenamiento persistente de consultas. `?q=` permite recuperar o compartir la búsqueda: no introducir información sensible, porque una visita con esa URL puede figurar en los registros normales del alojamiento.

La corrección de «video» → «vida» elimina el truncamiento automático de términos. La interfaz consulta cada palabra o frase entre comillas mediante el modo exacto de Pagefind e intersecta los capítulos: una consulta con varias palabras exige todas, sin obligarlas a estar juntas. La consulta normal sólo conserva el orden de relevancia de documentos ya validados; los fragmentos proceden exclusivamente de las coincidencias exactas. Se mantienen tildes opcionales y flexiones del español, no búsqueda por significado ni identidad estricta de caracteres. El generador añade una huella SHA-256 a la URL del módulo de interfaz para renovar su caché al cambiarlo. No se modifica el runtime de Pagefind.

Buscar requiere HTTP/HTTPS y JavaScript. Sin JavaScript se muestran alternativas por capítulos y temas; la lectura principal sigue funcionando incluso como archivos locales. Se conservan `build.command=true`, `outputDirectory=sitio`, `auto_publish=false`, `noindex` y los laboratorios. La primera publicación autorizada del buscador fue la versión `54adcab7b60538a012ad71b6b865c406cd197201`. La corrección del truncamiento, versión `c3858f367405aa722437888f763e13c37785c529`, se publicó con autorización expresa el 17 de diciembre a las 19:12 +11 y está disponible en https://computo.org/buscar/. Las 36 comprobaciones de regresión se repitieron sobre el dominio público: todas correctas. Chromium confirmó además que el módulo publicado coincide byte por byte con el probado y que ambos laboratorios siguen respondiendo HTTP200. El recibo está en `investigacion/registro-editorial.md`; este registro posterior sólo actualiza documentación y no requiere otra publicación.

Se verificaron las treinta rutas públicas, el manifiesto y los recursos del índice por HTTPS. Chromium comprobó en escritorio y móvil el acceso desde la navegación, la consulta DRAM, los fragmentos resaltados, el salto a una sección y la búsqueda «criptografia» sin tilde. No hubo excepciones de página ni desbordamiento. www conserva su redirección; /linux y ambos laboratorios siguen disponibles. La autorización fue para esta publicación explícita, no para activar publicación automática.

Comprobaciones reproducibles adicionales:

```bash
python3 -m unittest herramientas.test_indexar_busqueda -v
node --test herramientas/busqueda.test.mjs
# Con el servidor estático en el puerto3000:
python3 -m herramientas.comprobar_busqueda_ui
python3 -m herramientas.comprobar_coincidencias_ui
```

El indexador tiene cinco pruebas aisladas con el binario real: exclusiones, metadatos, reconstrucción/retirada, conservación ante fallo y seguridad de la ruta de salida. La interfaz se verifica con Chromium en escritorio/móvil: consultas con y sin tildes, término C, paginación, teclado, anclas, estado vacío, recuperación tras errores de recursos y lectura sin JavaScript. Estas comprobaciones no son una certificación de accesibilidad.

La regresión de coincidencias añadió 36 comprobaciones reales correctas: 34 casos UI en ambos tamaños y dos modos de inspección con/sin worker. Incluye video/vida, términos inexistentes después de búsquedas válidas, todas las palabras obligatorias, orden independiente, frase frente a palabras separadas y conservación de los resaltados en extracciones concurrentes. Las cuatro pruebas Node de búsqueda y las cinco pruebas estáticas afectadas también pasan.

## Respaldo y cambios en GitHub

Repositorio autorizado: https://github.com/soyroberto/computo.org, rama main. El respaldo conserva el historial del portal y el commit inicial del repositorio, incluida su descripción original. Incluye sitio/, artículos, referencias, gráficos, herramientas, documentación y los prototipos versionados. No incluye credenciales, archivos ignorados ni el estado externo de DNS o de los servicios publicados.

Los cambios futuros realizados en este proyecto deben guardarse también allí al cerrar cada entrega autorizada. El remoto github-backup apunta a ese repositorio; origin conserva el repositorio gestionado por Manus. Antes de avanzar cualquiera de las dos ramas main, obtener ambas puntas y conservar los cambios remotos mediante integración normal; nunca usar force push ni borrar historial. Guardar un checkpoint en origin/main y subir la misma punta comprobada a github-backup/main. Verificar que ambos destinos contienen el commit de cierre.

Si se recupera este proyecto en otro entorno, volver a añadir el remoto github-backup con la URL anterior si falta, sin sustituir origin ni guardar tokens en archivos. Usar el conector GitHub autorizado. Esta regla se aplica al trabajo realizado por el agente; no se instaló un servicio desatendido, hook ni GitHub Action de sincronización. El respaldo no cambia alojamiento, dominios, laboratorios ni publicación automática, que sigue desactivada.

## Abrir la maqueta

Descomprime el paquete y abre `sitio/index.html` con un navegador. Los enlaces usan rutas relativas explícitas; funcionan también desde el sistema de archivos. Las hojas de estilo y las imágenes son locales. No se utilizan Google Fonts, CDNs ni servicios externos para mostrar las páginas. Pagefind es una biblioteca JavaScript local y opcional; junto al juego requiere servir el sitio por HTTP/HTTPS.

También puedes servir la carpeta con cualquier servidor estático. Para una prueba local opcional:

```bash
python3 -m http.server 8000 --directory sitio
```

Abre `http://localhost:8000`. Este comando sirve archivos: no añade un backend a la aplicación. Detén el proceso con Ctrl+C.

## Estructura y responsabilidades

```text
computo/
├── sitio/                         Entrega final que abre el navegador
│   ├── buscar/index.html          Buscador local opcional
│   ├── pagefind/                  Índice y runtime generados; no editar
│   ├── index.html                 Inicio
│   ├── historia/
│   │   ├── temas/index.html        Ocho áreas y estado del contenido
│   │   ├── por-anos/index.html     Cronología enlazada a los capítulos
│   │   └── articulos/             Capítulos completos del catálogo
│   ├── plantillas/articulo.html   Ejemplo y guía del módulo editorial
│   ├── assets/
│   │   ├── css/main.css           Hoja de entrada
│   │   ├── css/tokens.css         Colores, fuentes y escalas
│   │   ├── css/base.css           Base semántica y foco visible
│   │   ├── css/layout.css         Estructura y adaptación
│   │   ├── css/components.css     Navegación, tarjetas y cronología
│   │   ├── css/article.css        Lectura larga, tablas e impresión
│   │   └── img/                   Roberto e infografías locales
│   ├── descargas/                 Textos Markdown completos
│   ├── manus-routes.json          Catálogo de rutas para la vista previa
│   └── robots.txt                Bloquea rastreo de esta maqueta
├── contenidos/                    Fuentes editoriales Markdown
├── plantillas/base.html           Documento HTML común
├── herramientas/
│   ├── componentes.py             Cabecera, pie y enlaces relativos
│   ├── contenido.py               Conversión, citas, tablas e índice
│   ├── generar.py                 Ensamblado de todas las páginas
│   └── comprobar.py               Comprobaciones reproducibles
├── requirements-edicion.txt       Dependencias opcionales de edición
└── README.md
```

La lectura solo necesita `sitio/`. Las herramientas Python son opcionales y sirven para mantener coherencia entre páginas sin cargar componentes mediante JavaScript.

## Editar HTML y CSS

Edita los textos y catálogos de `contenidos/` y `referencias/`, las plantillas y las herramientas; después regenera `sitio/`. No mantengas cambios sólo en el HTML generado. El archivo `assets/css/main.css` importa los cinco módulos. Cambia los colores en `tokens.css`, la disposición general en `layout.css` y los componentes repetidos en `components.css`. Los artículos usan `article.css` para mantener una medida de lectura cómoda y tablas desplazables.

La cabecera, el pie y la plantilla de artículo se repiten en el HTML final porque el navegador debe poder leerlo sin plantillas de servidor. Para evitar mantener esas repeticiones a mano, usa el generador opcional.

## Regenerar desde las fuentes editoriales

Desde la carpeta raíz del proyecto:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements-edicion.txt
python3 -m herramientas.generar
python3 -m herramientas.comprobar
```

En Windows, activa el entorno con `.venv\Scripts\activate` en lugar de `source`.

Edita los capítulos en `contenidos/`, la base en `plantillas/base.html` y los componentes compartidos en `herramientas/componentes.py`. Una regeneración sustituye los HTML de `sitio/`: los cambios hechos solo en esos HTML no vuelven automáticamente al Markdown ni a las plantillas.

El generador conserva el texto íntegro, crea identificadores de sección, transforma las citas en enlaces a referencias completas y reutiliza las tablas cronológicas como índice. Las infografías del capítulo mecánico se han convertido a WebP sin recortar su contenido. Los originales PNG se entregaron en la fase anterior.

Las imágenes de los Markdown también usan rutas relativas: las fuentes editoriales apuntan a `../sitio/assets/img/` y las descargas a `../assets/img/`. Conserva la estructura de carpetas al trasladar el proyecto.

## Comprobaciones realizadas

La suite de diez pruebas comprueba las seis páginas, los enlaces locales y sus fragmentos, la integración completa de ambos capítulos, las ocho áreas temáticas y los recursos Markdown. También comprueba la estructura semántica, los metadatos de imágenes y tablas, la ausencia de dependencias remotas y el bloqueo de indexación. Una prueba independiente conserva la secuencia de las 83 citas del primer capítulo y las 162 del segundo, incluidas las citas consecutivas.

Las seis rutas y el catálogo JSON de la vista previa respondieron con HTTP 200. Las herramientas Python pasaron la comprobación de compilación. Esta entrega no incluye una inspección visual con navegador ni sustituye las comprobaciones de accesibilidad previas al lanzamiento.

## Accesibilidad y lectura

Se incluyen HTML en español, enlace para saltar al contenido, encabezados jerárquicos, foco visible, navegación nativa y un índice de capítulo desplegable. Las tablas tienen cabeceras y un contenedor que se puede enfocar y desplazar. Las imágenes incluyen texto alternativo, dimensiones y pies. El diseño se adapta por CSS y ofrece una presentación de impresión.

Estas medidas no son una certificación WCAG. Antes de lanzar un portal real se requiere comprobar las plantillas con teclado y lector de pantalla y realizar mediciones de rendimiento en condiciones documentadas.

## Estado editorial, fuentes y derechos

El primer capítulo se conserva íntegro. El segundo continúa desde la tabulación eléctrica hasta las primeras máquinas de válvulas y de programa almacenado, alrededor de 1951. Cada uno contiene su cronología, glosario, ejercicios y referencias.

Los textos son originales; no son traducciones de prosa de museos. Las fuentes históricas se enlazan para consulta y no se incorporan sus fotografías. Roberto y las infografías reutilizan los materiales originales preparados para este proyecto. La licencia general del portal permanece pendiente de decisión del propietario. Las fotografías localizadas como referencias visuales no se han reproducido.

Los temas sin artículos están marcados como pendientes y no conducen a páginas vacías. La búsqueda real de texto completo está en Buscar; para localizar texto dentro de una lectura también se puede utilizar la función nativa del navegador.

## Diferencia respecto de la arquitectura de producción

| Módulo de producción propuesto | Equivalente de esta maqueta |
|---|---|
| Entrega pública | HTML completo y recursos locales |
| Contenido y taxonomías | Markdown y relaciones del generador |
| Cronología | Índice estático derivado de las tablas de los capítulos |
| Fuentes y evidencia | Citas internas y listas con URL completas |
| Medios y derechos | Recursos originales locales y atribución editorial |
| CMS, usuarios, revisiones y snapshots | No implementados |
| Búsqueda PostgreSQL y API | No implementadas |
| Operación, copias y CDN | No contratados ni configurados para producción |

Las páginas incluyen `noindex, nofollow` y `robots.txt` restrictivo porque son una maqueta. No se han añadido canonicals que hagan pasar estas rutas locales por páginas ya publicadas de computo.org. Al autorizar una implementación de producción habrá que revisar estos metadatos, configurar el dominio y los permisos y aplicar los controles de publicación previstos.

Edición: 11 de diciembre de 2026.

## Catálogo Juegos · 21 de diciembre de 2026

El catálogo `sitio/juegos/index.html`, publicado y verificado en https://computo.org/juegos/, reúne tres fichas separadas de juegos de Roberto + Manus: Catmine (https://catmine-kvkjcu.manus.space/), Pong clásico (https://sgqstfcb.manus.space/) y muPong (https://pong-invite-multiplayer.roberto-9c5.workers.dev/). Cada ficha describe controles y compatibilidad y abre la aplicación completa mediante un enlace normal. No hay iframe, scripts de juegos, copia de código ni migración.

`herramientas/catalogo_juegos.py` mantiene las fichas; componentes y generador incorporan Juegos en el menú, pie, portada y manifiesto. El capítulo 21 enlaza el catálogo y el Pong clásico vigente, retirando la preparación del 18 de diciembre a pong.computo.org, que no llegó a conectarse ni publicarse. El nuevo encargo no requiere ese dominio y no modifica DNS. El portal genera 32 páginas, conserva 21 capítulos, 342 fuentes y 384 hitos. El catálogo no se añade al índice de capítulos de Pagefind; Sala de claves y laboratorios se conservan.

Catmine se recomienda con ratón; no se afirma soporte móvil. Pong clásico usa flechas según su interfaz. muPong se etiqueta escritorio por ahora, con K/J/P en online y apodo sin cuenta. La adaptación móvil pertenece al catálogo, no a los juegos. Sus URLs no incluyen salas ni tokens. No se modifican alojamientos, Workers, Durable Objects, WebSockets, juegos o repositorios externos, licenciamiento ni el programa editorial pausado.

La versión `191383049c505fd3ec3811bc262b8c23e145bba0` se guardó, respaldó y publicó desde este proyecto original el 21 de diciembre a las 15:57 +11; el recibo confirma visibilidad pública. `auto_publish` permanece apagado. Pasaron 28 pruebas editoriales, catorce Node y 50 comprobaciones de búsqueda tanto locales como públicas. El catálogo funciona sin JS en escritorio y móviles de 390 y 320 píxeles; sus 32 rutas, manifiesto, tres juegos y laboratorios responden HTTP 200. Los recursos modificados y descarga coinciden con el respaldo. El recibo completo está en `investigacion/registro-editorial.md`. Este cierre documental no vuelve a publicar.

Verificación reproducible del catálogo, sin iniciar partidas ni crear salas:

```bash
python3 -m herramientas.generar
python3 -m herramientas.comprobar
python3 -m herramientas.comprobar_juegos_ui
python3 -m herramientas.comprobar_coincidencias_ui
```


## Laberinto [c] · primera implementación · 26 de diciembre de 2026

`juego-laberinto/` contiene el prototipo individual independiente basado en el diseño aprobado. Sus requisitos, arquitectura e instrucciones están en ese directorio. Se compila con `pnpm --dir juego-laberinto build` y sus pruebas con `pnpm --dir juego-laberinto test`, tras instalar con el lockfile. El modo individual usa el navegador, sin API; el modelo puro de salas todavía no está conectado por WebSockets.

Sólo en Preview, `node juego-laberinto/preview-server.mjs` sirve `/prototipos/laberinto/` y mantiene las demás rutas desde `sitio/`. El manifiesto ampliado se entrega en memoria. `dist/`, `.build/` y `node_modules/` se regeneran y no se versionan. El comando de desarrollo gestionado instala, compila y sirve esta vista sin cambiar `build=true/sitio` ni `auto_publish=false`. El portal y las tres fichas públicas no cambian. Las salas, su consumo real y el juego entre computadoras requieren la siguiente etapa.

## Laberinto [c] · individual en Cloudflare · 27 de diciembre de 2026

Por autorización explícita posterior, el individual está publicado en https://laberinto-c.roberto-9c5.workers.dev/ como aplicación nueva de assets estáticos, independiente de Manus Preview. No necesita instalación en la Mac: abrir con teclado y elegir «Jugar individual». Salas privadas sigue marcada como siguiente etapa; no hay multijugador conectado.

Se publican sólo HTML, JS y CSS del juego, sin módulo Worker de servidor, DO, KV, D1, sockets o Node. La configuración, manifiesto SHA-256 y recibos sin credenciales están en `juego-laberinto/cloudflare/`. Pasaron las 87 pruebas y el build; la URL HTTPS y sus tres assets dieron 200, MIME correcto y bytes idénticos al build, y las rutas no publicadas dieron 404. No se hizo partida manual ni inspección visual con navegador. `node juego-laberinto/tools/check-cloudflare.mjs` repite la comprobación pública.

No se regeneró ni publicó `sitio/`, no se modificaron el catálogo, buscador, contenidos, DNS, dominios, muPong o laboratorios, ni se activó Paid o una suscripción. Los Workers existentes conservaron etag y fecha de modificación. El despliegue no activa auto_publish ni reanuda la ampliación editorial pausada. Detalle de versión, pruebas y límites en el README del juego y `investigacion/registro-editorial.md`.

## Laberinto [c] · salas privadas y mejora audiovisual · 27 de diciembre de 2026

Esta actualización sustituye el estado «salas pendientes» descrito en las entregas históricas anteriores. La aplicación https://laberinto-c.roberto-9c5.workers.dev/ conserva individual sin API/WebSockets y añade salas privadas de dos a cinco participantes. Crear sala, compartir invitación, elegir Miga o un fantasma y marcar preparado; inicia el anfitrión, que puede ser fantasma. Personajes exclusivos y fijos, IA para fantasmas libres, autoridad del servidor, recuperación por pestaña, pausa acordada y revancha. Nuevo arcade editorial con cinco siluetas propias, halo/partículas, movimiento reducido y efectos Web Audio originales, apagados inicialmente, con volumen y silencio.

Se actualizó exclusivamente laberinto-c con Worker y clases SQLite propias LaberintoRoom/LaberintoQuota. Deployment eac19e6f-fbbe-4f48-9788-a1f321cbeae2, creado 2026-12-27T12:20:09Z, 100% a versión 9f34fa10-5ca7-48bf-901e-9851759586c5; migración laberinto-online-v1. Los recibos nuevos están en juego-laberinto/cloudflare/multiplayer/ y los del primer individual se conservan como historia. El build separado versiona JS/CSS mediante hashes y nunca incluye el módulo privado en assets.

Pasaron el build estricto y las 146 pruebas integradas, incluido workerd/Miniflare real con dos/cinco clientes, hibernación, recuperación, cuota persistente, origen, autoridad y retirada de sockets de plazas vencidas. Chromium comprobó una sala local con dos contextos y la aplicación pública con cinco contextos aislados: 14 comprobaciones de individual sin red, volumen/silencio/pausa, invitación, exclusividad, inicio, recuperación de Miga, pausa unánime, puntuación/nivel/vidas comunes y salida explícita; cero errores JavaScript. HTTPS, tipos MIME y hashes de los tres assets coinciden con el build, rutas privadas dan 404 y salud/status funcionan. Se inspeccionaron capturas de escritorio 1280×720 y menú de 390×844. No es una partida manual en dos computadoras físicas ni una evaluación auditiva de los efectos.

Piloto: una sala simultánea, tres reservas nuevas por día UTC, cinco conexiones, 27.000 mensajes/eventos, veinte minutos activos acumulados y límites de treinta/sesenta minutos. Las reservas no se reembolsan. A capacidad completa una conexión vieja debe cerrarse antes de aceptar su sustitución; una conexión semia­bierta puede demorar la recuperación. Checkpoints pueden perder los últimos segundos ante reinicio. No se certifican el plan de facturación o cuotas compartidas de toda la cuenta; no se activaron Paid, Workers Caching ni suscripciones.

sitio/, capítulos, fuentes, cronología, Pagefind, catálogo, muPong y laboratorios permanecen intactos. Los dos Workers ajenos conservaron etag y fecha de modificación; no se cambiaron DNS o dominios y no se publicó el portal. Preview conserva 3000 y añade sólo un Worker local propio en 8787 mediante procesos gestionados y proxy acotado al juego; build=true/sitio, features y auto_publish=false siguen iguales. Código, pruebas, instrucciones y evidencia se conservan con el respaldo normal de ambos remotos. Consultar juego-laberinto/README.md para límites y comandos; tools/check-cloudflare.mjs sigue siendo únicamente el verificador histórico.

## Laberinto [c] · apariencia clásica · 28 de diciembre de 2026

Actualización únicamente visual de la aplicación independiente https://laberinto-c.roberto-9c5.workers.dev/: protagonista circular amarillo con boca triangular animada/direccional y fantasmas de cabeza redonda, faldón dentado y ojos blancos con pupilas azules. Símbolos coherentes en menú, vestíbulo y lateral; colores y nombres de los fantasmas conservados. No cambian ritmo, velocidad, mapas, reglas, IA, audio, red, predicción o servidor. La referencia se inspeccionó y no se copiaron sus recursos.

Build estricto y 171 pruebas aprobados, con doce comprobaciones visuales locales y nueve del individual público. Publicada a las 11:03 +11, deployment 47af4bdd-3c47-4e23-a874-1c547fc26c89, versión 9e4b05bd-aeb1-4c97-8c4d-10cddedc54d7 al 100%. Worker byte idéntico, mismos bindings/namespaces SQLite y migration_tag; ninguna migración ni reserva pública nueva. HTTPS y hashes coinciden con el build. Evidencia en juego-laberinto/cloudflare/clasico/; verificación reproducible con tools/check-classic.mjs desde el juego. sitio/, capítulos, fuentes, cronología, buscador, catálogo, muPong y laboratorios intactos; no se publica el portal. Se conserva el respaldo versionado en ambos remotos, sin reanudar el programa editorial pausado.

## Laberinto [c] · corrección de salas · 29 de diciembre de 2026

Actualización histórica de la aplicación independiente https://laberinto-c.roberto-9c5.workers.dev/: cambiar de ventana en el vestíbulo ya no retira preparación ni transfiere anfitrión; se muestran personas, roles y requisitos pendientes. El anfitrión puede retirar plazas desconectadas antes de iniciar y cerrar para todos con confirmación, también durante la partida. La sala vence tras dos minutos sin conectados o cinco minutos sin actividad humana en el vestíbulo, con cuenta atrás y aviso del último minuto; «Seguir esperando» renueva sólo la inactividad y se mantiene el techo absoluto de quince minutos. Cerrar libera el cupo simultáneo sin reembolsar reservas diarias. Una invitación inaccesible recibe diagnóstico claro sin crear otra plaza automáticamente.

Build estricto y 212/212 pruebas aprobados; aceptación local de 18 condiciones con dos procesos Chromium y foco X11 real, salas de dos/cinco participantes, inicio, retirada y cierre. Capturas inspeccionadas a 1280×720. Chromium automatizado no demostró document.hidden=true: esa condición se cubre con pruebas puras y la limitación queda registrada. Nueve comprobaciones del individual local y nueve públicas, más rechazo de invitación sintética pública con un único diagnóstico. No se gastaron reservas públicas ni se hizo nueva partida multijugador pública o entre computadoras físicas.

Publicada a las 14:52 +11: deployment 70d3403e-6fd5-4f30-a8b2-0918ea5718ea, versión cc95b202-cec1-4389-a874-78ae086bdd15 al 100%. Worker y tres assets nuevos, sin migraciones ni cambios de bindings/namespaces; HTTPS, MIME, hashes, salud y piloto verificados. Evidencia en juego-laberinto/cloudflare/salas/ y comprobación de lectura con tools/check-rooms.mjs. Motor, mapas, tipos de juego, Renderer, predicción, sonidos y sitio/ byte idénticos a la base anterior. computo.org, contenidos, catálogo, buscador, laboratorios, muPong y Workers ajenos intactos; no se publica el portal ni se cambian DNS, dominios o suscripciones. Respaldo normal en ambos remotos, sin reanudar la ampliación editorial pausada.

## Laberinto [c] · fiabilidad de presencia y resultados · 31 de diciembre de 2026

Actualización vigente únicamente de https://laberinto-c.roberto-9c5.workers.dev/, autorizada tras los errores observados al alternar Firefox y Brave en una Mac. Cambiar foco de ventana visible no desconecta ni caduca plazas; ocultación significa ausencia de control, no pérdida de transporte. Fantasma ausente pasa a IA a los tres segundos y Miga ausente pausa. Cada corte real dispone de hasta sesenta segundos y una recuperación autenticada válida cancela ese plazo para permitir otro nuevo en el corte siguiente, sin renovación por intentos fallidos. Se conserva un resultado natural confirmado ante error individual, pérdida de conexión o cierre posterior; aviso separado y una sola salida cuando no hay revancha.

Publicada a las 12:14 +11: deployment 9979af01-12a9-42c7-ac0b-9751d9e19824, versión fc591d7e-ff0d-4736-bb6a-26bfaea0c868 al 100%. Worker SHA-256 637aebbc22fab3bde495a54dc682492f8de6a1b0c22ac89ce68999843a4d3649 y tres assets nuevos, sin migraciones ni cambios de bindings/namespaces SQLite. HTTPS, MIME y hashes coinciden con el build; salud, piloto, diagnóstico HTTP y rechazo WSS de una sala sintética inexistente comprobados. Cero salas públicas creadas para esta corrección; no se entró en invitaciones privadas del usuario.

Build estricto y 292/292 pruebas aprobados: 264 deterministas y 28 integraciones workerd, incluyendo dos/cinco sockets ocultos más de sesenta segundos, cortes repetidos, fronteras exactas y checkpoints legados. Revisiones independientes detectaron y permitieron corregir dos casos: retroceso de matchId en una época nueva que podía borrar resultados, y falso corte antiguo de una pestaña oculta con socket vivo al despertar. La revisión final del ajuste legado no encontró fallos materiales reproducibles. Aceptación headed de 26 condiciones con foco X11 real, dos/cinco participantes, alternancia de 73,5/73,7 segundos y dos cortes reales recuperados por grupo. Nueve comprobaciones individuales locales y nueve públicas. No es una validación física de Firefox/Brave en Mac; Chromium automatizado no demostró ocultación nativa y esa rama se probó en cliente/modelo/workerd.

Se mantienen límites de sala 2/5/15 minutos, presupuestos y piloto. Se compararon 572 archivos protegidos byte por byte con 2b7d673c8f62c1bdca9bbc40e9b555bc2e0c8eb4: portal, artículos, fuentes, herramientas, plantillas, prototipos, diseño, históricos y motor/mapas/tipos/Renderer/predicción/audio intactos. Otros Workers conservan etag y modified_on exactos. No se regeneró ni publicó computo.org, no se alteraron catálogo, buscador, laboratorios, muPong, DNS, dominios o suscripciones. auto_publish=false confirmado al cerrar. Evidencia y verificación reproducible en juego-laberinto/cloudflare/fiabilidad/ y tools/check-reliability.mjs. Respaldo normal en origin/main y github-backup/main, sin force, sin reanudar la ampliación editorial pausada. Recargar ambos navegadores para recibir el cliente nuevo y crear una sala nueva si la antigua o sus credenciales ya vencieron.
