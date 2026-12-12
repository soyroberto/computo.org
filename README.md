# computo.org · Portal estático en ampliación

El portal se genera desde artículos originales en español y un catálogo editorial JSON. Conserva los dos capítulos iniciales completos y amplía las lecturas, los ocho temas y la cronología. Una sección dedicada reúne las fuentes por institución o autor y enlaza a cada artículo que las utiliza. Funciona con archivos locales y no requiere JavaScript para leer o navegar.

Los laboratorios espacial y Linux están publicados por separado en https://lab.computo.org/ y https://lab.computo.org/linux/. La ampliación editorial conserva sus motores, sus límites y su alojamiento. El portal sigue sin CMS, base de datos, cuentas ni búsqueda de servidor. Guardar esta edición no migra el dominio computo.org ni publica automáticamente sus cambios.

## Edición del 12 de diciembre de 2026

La arquitectura vigente se describe en `architecture.md` y los requisitos reconciliados en `requirements.md`. `contenidos/catalogo.json` mantiene títulos, temas, fechas y rutas. `referencias/` conserva los metadatos por artículo; `investigacion/` guarda hallazgos documentados y el registro editorial para las continuaciones de hoy. Las descargas incluyen Markdown completo y bibliografía JSON por artículo, además del catálogo general.

La generación usa `python3 -m herramientas.generar` y las pruebas `python3 -m herramientas.comprobar`. El catálogo de rutas es dinámico. La sección de referencias elimina duplicados por URL sin perder la relación con los artículos. Los campos de fuentes antiguas no registrados se señalan como tales y no se inventa una nueva fecha de consulta.

La edición ampliada produce 20 páginas y 13 capítulos completos. La biblioteca reúne 214 fuentes únicas y la cronología enlaza 230 hitos. El capítulo 13 desarrolla memoria y almacenamiento: núcleos, DRAM, jerarquía, memoria virtual, cintas, discos, NAND, NVMe, RAID y preservación digital. Tiene 17 referencias verificadas y 21 acontecimientos cronológicos.

La primera tanda incorporó cuatro ilustraciones originales y verificadas de compilación, supercomputadoras, CPU/GPU y entrenamiento/inferencia en IA. El capítulo de memoria añade una figura conceptual de datos en uso y datos guardados y un cómic original de seis viñetas sobre RAM, HDD y SSD. Las seis son archivos WebP locales verificados, con alternativas y pies documentados; su estado y procedencia se registran en `investigacion/ilustraciones.json`. La suite de 17 pruebas incluye conservación de los capítulos originales, navegación del Markdown descargable e identificación de ilustraciones gestionadas sin confundir archivos homónimos.

Las secciones siguientes documentan también la entrega inicial de dos capítulos. Sus recuentos antiguos no representan el tamaño de la edición ampliada; consultar el generador y el manifiesto para los recuentos actuales.

## Abrir la maqueta

Descomprime el paquete y abre `sitio/index.html` con un navegador. Los enlaces usan rutas relativas explícitas; funcionan también desde el sistema de archivos. Las hojas de estilo y las imágenes son locales. No se utilizan Google Fonts, bibliotecas JavaScript, CDNs ni servicios externos para mostrar las páginas.

También puedes servir la carpeta con cualquier servidor estático. Para una prueba local opcional:

```bash
python3 -m http.server 8000 --directory sitio
```

Abre `http://localhost:8000`. Este comando sirve archivos: no añade un backend a la aplicación. Detén el proceso con Ctrl+C.

## Estructura y responsabilidades

```text
computo/
├── sitio/                         Entrega final que abre el navegador
│   ├── index.html                 Inicio
│   ├── historia/
│   │   ├── temas/index.html        Ocho áreas y estado del contenido
│   │   ├── por-anos/index.html     Cronología enlazada a los capítulos
│   │   └── articulos/             Dos capítulos completos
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

Los temas sin artículos están marcados como pendientes y no conducen a páginas vacías. No se añade una caja de búsqueda ficticia ni formularios sin destino. Para localizar texto se utiliza la búsqueda nativa del navegador.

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
