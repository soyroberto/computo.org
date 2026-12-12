# Notas de la figura: esquema de biblioteca

## Propósito
Figura vertical y legible en móvil para acompañar un capítulo sobre historia de bases de datos. Representa únicamente tres relaciones de datos bibliográficos: obras, ejemplares y préstamos históricos.

## Relaciones representadas
- `ejemplares.obra_id` es FK obligatoria hacia `obras.obra_id`: cada ejemplar corresponde exactamente a una obra y cada obra puede tener cero o muchos ejemplares.
- `prestamos.ejemplar_id` es FK obligatoria hacia `ejemplares.ejemplar_id`: cada préstamo corresponde exactamente a un ejemplar y cada ejemplar puede tener cero o muchos préstamos históricos.
- Los atributos y restricciones visibles siguen el encargo: PK y NOT NULL en IDs, título NOT NULL, signatura UNIQUE NOT NULL, salida NOT NULL y devolución nullable.
- No aparecen usuarios, autores, fechas concretas ni una restricción de préstamo activo único.

## Procedencia determinista
El esquema fue escrito manualmente como Mermaid editable (`flowchart TB`) y renderizado con `manus-render-diagram`; el PNG se convirtió sin recorte a WebP lossless con Pillow. No se usó generación de imágenes con IA ni se generaron relaciones automáticamente.

## Dimensiones, peso y SHA-256
Dimensiones de PNG y WebP: 1880 × 1988 px.

- PNG `esquema-biblioteca.png`: 204493 bytes; SHA-256 `b0f3a5c34e0f9e4f495dd708bc0583055d700abb506191594c3fa5c132fcfe2e`.
- WebP `esquema-biblioteca-relacional.webp`: 66622 bytes; SHA-256 `43aa37d91ec75ca884fd6004cddddfc94457f253a8f7100666fec5d0816e9885`.

## Revisión visual
Revisión visual única de la imagen WebP final: las tres cajas y sus atributos aparecen completos, las dos flechas apuntan desde la tabla con FK hacia la tabla referenciada y las etiquetas expresan ambas cardinalidades sin ambigüedad. No se aprecia texto recortado. Los colores de las entidades son menta, violeta y melocotón, con tinta oscura.

## Fuentes conceptuales indicadas
Fuentes proporcionadas por el padre; se registran sin volver a abrirlas:
- https://www.engineering.upenn.edu/~zives/03f/cis550/codd.pdf
- https://www.postgresql.org/docs/current/ddl-constraints.html

## Limitación de contexto
La carpeta de diseño se creó en esta tanda y la figura se produjo con la especificación del padre. Los requisitos y la arquitectura generales se conservan en la raíz del proyecto y fueron leídos por el padre. El render conserva fondo blanco del motor, aunque la instrucción solicitaba crema `#fff8e9`; las cajas mantienen los tonos solicitados. No se abrió ninguna imagen del usuario ni se modificaron archivos fuera del alcance de la figura.
