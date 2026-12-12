# Criterios editoriales · computo.org

El encargo es ampliar un portal educativo independiente en español, con explicaciones originales extensas, fuentes verificables por artículo y un índice central. Se conservan los dos capítulos anteriores íntegros. No se busca copiar la estructura ni los textos de un museo. Las fuentes extranjeras se leen y su información se sintetiza y traduce en prosa propia; no se republican traducciones integrales de textos protegidos.

## Entrega por artículo

Escribir exclusivamente el Markdown asignado de contenidos/, el JSON asignado de referencias/ y las notas asignadas de investigacion/. No editar código, catálogo, otros artículos, laboratorios, Git ni configuración. No usar el navegador compartido: search y fetch bastan normalmente. No delegar subagentes.

Cada artículo debe servir como lectura autónoma, clara y técnicamente precisa. Objetivo orientativo de 3000–4500 palabras útiles, sin rellenar ni sacrificar evidencia para llegar a la cifra. Explicar mecanismos, contexto, aportes concretos de personas y equipos, conexiones entre fechas y límites cuando cambien la interpretación. Incluir secciones h2 y h3, una tabla comparativa cuando sea útil, una sección cuyo título contenga Cronología con columnas Fecha | Acontecimiento | Contexto, un glosario breve y 3–5 actividades con respuestas. Evitar contenido sobre cómo construir el portal dentro del capítulo. No añadir imágenes de terceros ni placeholders; las ilustraciones existentes se conservan por el padre.

Comenzar con un solo título h1, luego una ficha breve: Autor: Manus AI. Edición: 12 de diciembre de 2026. Redacción original en español basada en las fuentes citadas. Seguir con la explicación, no con un resumen ejecutivo o un informe de proceso.

## Investigación y citas

Investigar con search y abrir cada fuente citada con fetch. No usar sólo snippets. Preferir documentos primarios, artículos académicos, universidades, organismos públicos, archivos, normas y museos. Fuentes empresariales pueden documentar sus propios anuncios, atribuyéndolos. Buscar 10–16 fuentes pertinentes, mínimo 8 realmente abiertas. Verificar hitos, fechas, unidades y denominación de las máquinas. Si una URL falla, buscar la fuente primaria alternativa; no fabricar acceso o evidencias. Máximo 4 rondas de investigación orientadas a cubrir el capítulo, luego redactar. Guardar hallazgos y URLs conforme aparecen en las notas asignadas. Anotar en notas los vacíos o contradicciones no resueltas; omitir de la redacción los hechos sin apoyo.

Usar citas cercanas [1] [2], con espacio entre ellas y reutilizar los números. Al final: ## Referencias y definiciones EXACTAS con título entre comillas:

[1]: https://example.org/documento "Institución — Título descriptivo"

No usar notas al pie [^1], enlaces alias ni HTML. Codificar paréntesis de URLs como %28 y %29. Títulos de definición sin comillas internas. Todas las citas deben tener definición; todas las definiciones deben corresponder a fuentes efectivamente consultadas. Citar también las filas cronológicas. Las referencias no son licencias de reutilización.

Escribir referencias/<slug>.json como lista de objetos {"id":1,"url":"...","title":"...","institution":"...","language":"en","published":"fecha conocida o vacío","accessed":"2026-12-12","source_type":"primary|academic|institutional|museum|corporate|secondary","supports":"hechos documentados","rights":"Consulta como fuente; no se reproduce su prosa ni sus imágenes"}. El id/url/title debe coincidir con la definición Markdown.

Escribir investigacion/<slug>.md con hallazgos respaldados, URLs abiertas, evidencias breves y fechas, decisiones de precisión y vacíos pendientes. Devolver schema plano: status, slug, summary menor de 1500 caracteres, article_path, references_path, notes_file, sources_count, gaps. El capítulo es el entregable editorial; las notas son internas.

## Precisión

No confundir diseño, publicación, demostración, comercialización y adopción. No convertir una disputa de prioridad en una única primera computadora. En cifras de rendimiento dar unidad, prueba y fecha. Los acontecimientos posteriores a 2025 requieren una fuente actual efectivamente abierta, nunca recuerdos del modelo. Si no es posible verificarlos, cerrar explícitamente el recorrido con el último hito documentado. No presentar publicidad como consenso científico.

Lenguaje sencillo, sin superlativos vacíos. Definir términos al usarlos. Atribuir colaboración y aportes específicos, sin biografías decorativas. Fecha de consulta: 12 de diciembre de 2026; no inventar fecha de publicación. Los laboratorios reales están en https://lab.computo.org/ y https://lab.computo.org/linux/; explicar sus límites si se enlazan. No cambies esos laboratorios.
