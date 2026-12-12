# Investigación · Lenguajes, sistemas operativos, Unix y Linux

Consulta: 12 de diciembre de 2026. Alcance editorial: 1952–2025. Redacción autónoma en español; no reproducción de prosa o imágenes. Se han leído los criterios editoriales. Trabajo limitado a los tres archivos asignados.

## Ronda 1 · Compilación y lenguajes tempranos

- https://ethw.org/Milestones:A-0_Compiler_and_Initial_Development_of_Automatic_Programming,_1951-1952 — Abierta con fetch. La inscripción del hito IEEE describe el A-0 de Grace Hopper, desarrollado en 1951–1952, como un sistema que funcionaba como enlazador/cargador y administraba subrutinas. La página contiene afirmaciones narrativas demasiado amplias y una definición de compilador defectuosa; sólo se toma la inscripción como evidencia. Evitar proclamar un primer compilador moderno universal, atribuir traducción de inglés a A-0 o confundirlo con FLOW-MATIC.
- https://www.ibm.com/history/fortran — Abierta con fetch. Proyecto de John Backus y equipo; presupuesto en 1953, desarrollo desde 1954 según IBM y distribución del compilador para IBM 704 en 1957. Lois Haibt participó. Optimización como problema práctico: generar código eficiente. Omitir los superlativos promocionales y la cifra aislada de reducción de instrucciones.
- https://americanhistory.si.edu/explore/exhibitions/artifact-walls-cobol — Abierta con fetch. Creación colectiva de COBOL en 1959; prueba de portabilidad sobre dos computadoras de fabricantes diferentes en 1960. Industria y clientes públicos, con interés del Departamento de Defensa en gestión administrativa. La fecha de cierre de la exposición, 2013-02-12, no es fecha de publicación.
- https://web.eecs.umich.edu/~bchandra/courses/papers/Naure_Algol60.pdf — Abierto con fetch; reimpresión del texto de Communications of the ACM 6(1), enero de 1963, pp. 1–17. Editado por Peter Naur. Distingue conferencia de enero de 1960, correcciones de Roma de abril de 1962 y publicación de 1963. Explica bloques begin/end, alcance de declaraciones, procedimientos y notación formal. OCR defectuoso en algunas fórmulas; no se copiarán ejemplos ni fórmulas de la extracción.

## Decisiones de precisión

- No equiparar un lenguaje con su compilador ni un programa almacenado con un proceso en ejecución.
- No identificar A-0 sin matices con el concepto actual de compilador.
- No atribuir COBOL únicamente a Hopper. Verificar una fuente complementaria para CODASYL y FLOW-MATIC antes de incluirlos.
- Cerrar la cronología en un hito de 2025 abierto y fechado, sin extrapolar el estado actual de 2026.

## Vacíos de trabajo iniciales

Pendientes por cubrir en las siguientes rondas: C y Unix; tiempo compartido; GNU y Linux; mecanismos de procesos/memoria y permisos; manuales de comandos y condiciones reales del laboratorio.

## Ronda 2 · C, Unix y tiempo compartido

- https://cacm.acm.org/blogcacm/did-grace-hopper-create-the-first-compiler/ — Abierta con fetch y segunda extracción centrada en el artículo. Herbert Bruderer, 21 de diciembre de 2022. A-0 operativo en primavera de 1952; el significado histórico de compiler incluía gestión/copia de subrutinas de bibliotecas. La prioridad depende de definición. No adoptar su conclusión de prioridad única; usar el contraste conceptual junto con la inscripción IEEE.
- https://www.nokia.com/bell-labs/about/dennis-m-ritchie/chist.html — Abierta con fetch. Testimonio de Dennis Ritchie presentado en abril de 1993 y recopilado en 1996. C surge durante 1969–1973, con mayor actividad creativa en 1972. Thompson creó B a partir de BCPL; Ritchie añadió tipos y generación de instrucciones PDP-11. Unix empezó en ensamblador, y su relación con portabilidad se desarrolló posteriormente. Aporta genealogía técnica, no un nacimiento instantáneo de C.
- https://dsf.berkeley.edu/cs262/unix.pdf — Abierta con fetch. Ritchie y Thompson, Communications of the ACM 17(7), julio de 1974. Copia académica del artículo original, recreada por Eric Brewer. Primer Unix circa 1969–1970 en PDP-7/9; PDP-11 operativo en febrero de 1971; reescritura en C en verano de 1973. Árbol de archivos, shell como programa de usuario, procesos, llamadas al sistema y tuberías. Su esquema de permisos temprano difiere del moderno: no transferir sus siete bits al Linux actual.
- https://www.computerhistory.org/timeline/software-languages/ — Abierta con fetch, extracción de secciones pertinentes. FLOW-MATIC/B-0 terminado en 1957 y fuente de varias decisiones de COBOL; creación colectiva por fabricantes y Pentágono. Sitúa Linux en 1991 y su paso a software libre en febrero de 1992. La entrada A-0 simplifica demasiado al hablar de palabras semejantes al inglés; preferir IEEE/ACM para ese detalle. Omitir estadísticas antiguas de líneas COBOL.
- https://people.csail.mit.edu/saltzer/Multics/CTSS-Documents/CTSS_50th_anniversary_web_03.pdf — Abierta con fetch. Compilación de testimonios editada por David Walden y Tom Van Vleck, primera edición junio de 2011, IEEE Computer Society. Diseño CTSS en primavera de 1961 y demostración en noviembre. Fernando Corbató, Marjorie Daggett (entonces Merwin) y Robert Daley. CTSS mantenía procesamiento por lotes junto a uso interactivo; intercambio de estado y protección como problemas técnicos. Variación en memorias sobre número de usuarios iniciales: no fijar un número.

## Precisiones acumuladas

La historia se escribirá por mecanismos y problemas: automatizar traducción, compartir tiempo de CPU, proteger procesos y archivos, organizar el entorno de usuario. No presentar Unix como invención del tiempo compartido ni Linux como copia de todo el código Unix. Los comandos del laboratorio se elegirán de interfaces comunes y con advertencia sobre implementaciones mínimas.

## Ronda 3 · GNU, licencias y cierre histórico

- https://www.gnu.org/gnu/initial-announcement.en.html — Abierta con fetch. Mensaje original de Richard Stallman fechado 27 de septiembre de 1983; comentario editorial indica inicio real en enero de 1984. El anuncio propone un sistema completo compatible con Unix y herramientas de C. No confundir propuesta con disponibilidad de un sistema terminado. Distingue expresamente libertad y precio en la aclaración posterior.
- https://www.gnu.org/philosophy/free-sw.en.html — Abierta con fetch. Definición FSF/GNU: cuatro libertades de ejecutar, estudiar/modificar, redistribuir copias y distribuir versiones modificadas. Código fuente como requisito de estudio/modificación. Venta y uso comercial compatibles con software libre. Copyleft como condición de redistribución para conservar libertades; no todo software libre tiene copyleft. No convertir posiciones morales del proyecto en consenso técnico.
- https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/tag/?h=v6.18 — Abierta con fetch sin bloqueo. Etiqueta oficial v6.18, firmada por Linus Torvalds, 2025-11-30 14:42:10 -0800, objeto commit 7d0a66e4bb... Hito suficiente para cerrar el recorrido en 2025. No afirmar estado LTS, duración de soporte ni versión más reciente de 2026.
- https://linux.googlesource.com/linux/kernel/git/torvalds/linux/+/refs/tags/v6.18 — Abierta con fetch, comprobación redundante en réplica: misma etiqueta f7b88edb52c8dd01b7e576390d658ae6eef0e134 y misma fecha/autor. La referencia editorial preferirá kernel.org; esta URL queda sólo como comprobación interna.

La licencia inicial de Linux no se describirá como libre desde el primer día: la fuente CHM sitúa el cambio en 1992. La disponibilidad de componentes GNU y la distinción kernel/sistema se verifican en la descripción histórica oficial de GNU.

## Ronda 4 · Mecanismos y laboratorio

- https://www.gnu.org/gnu/gnu-history.en.html — Abierta con fetch al cerrar la ronda 3. Explica comienzo en enero de 1984, componentes principales disponibles hacia 1990 excepto núcleo, Linux desarrollado por Torvalds en 1991 y liberado como software libre en 1992. Describe combinación GNU/Linux. Página actualizada el 27 de octubre de 2025. Su postura sobre nombres y objetivos se atribuye al proyecto; no asumir que todo sistema Linux usa GNU.
- https://docs.kernel.org/6.18/admin-guide/mm/concepts.html — Abierta con fetch. Documentación fijada a Linux 6.18, evitando eventos posteriores a 2025. Dirección virtual frente a dirección física; traducción mediante MMU y tablas de páginas; protección y compartición controlada; paginación por demanda; caché de páginas; recuperación de memoria; agotamiento y OOM. La explicación asume MMU y reconoce sistemas sin ella. No equiparar memoria virtual con archivo swap ni prometer memoria ilimitada.
- https://www.gnu.org/software/bash/manual/bash.html — Abierta con fetch y extracción de secciones 1.2, 3.1, 3.6 y 3.7. Shell como intérprete/lenguaje; comandos internos como cd; ejecución de programas externos; > crea/trunca, >> añade; tuberías; estado de salida. El laboratorio usa shell BusyBox, no Bash: usar sólo construcciones comunes y no atribuirle todas las extensiones de Bash.
- https://www.gnu.org/software/coreutils/manual/coreutils.html — Abierta con fetch. Manual de comandos de archivos/texto; wc cuenta saltos de línea; uniq elimina repeticiones adyacentes, -c las cuenta; ls -l muestra tipo/permisos. La edición de consulta es 9.12; no se presenta como hito de 2025 ni como implementación del laboratorio. Consultar el texto completo guardado para permisos/directorios, pues la selección de fetch cubre sólo la primera parte del manual.
- https://www.ibm.com/think/topics/cobol — Abierta con fetch. Publicada 2025-05-08 y actualizada 2026-02-25. CODASYL se formó en 1959 y COBOL deriva parcialmente de FLOW-MATIC de Hopper. La lista de sistemas actuales incrustada en su narración histórica es anacrónica; se omite. También se omiten las cifras comerciales y superlativos. Se usa para identidad de CODASYL, cálculo decimal y organización del lenguaje, no para novedades posteriores a 2025.
- https://lab.computo.org/linux/ — Abierta con fetch, lectura de toda la página. Linux real dentro de emulador v86 x86 local en la pestaña, shell y utilidades BusyBox. Linux 6.8.12 y BusyBox 1.36.1 según la propia página. Archivos en memoria de la pestaña: reiniciar o recargar borra archivos, visor y progreso; sin guardado entre visitas. 212 comandos listados, incluyendo uname, pwd, mkdir, ls, printf, cat, wc, sort, uniq, cp, mv, chmod, id, ps, sleep, kill, rm y rmdir. Las opciones de BusyBox pueden diferir de GNU/Ubuntu. No se arrancó ni modificó el laboratorio. No se escribirá sobre su modo web ni otros asuntos de redes. No prometer persistencia ni un escritorio Ubuntu.

## Selección editorial y cierre de búsqueda

Cuatro rondas completadas; no se harán nuevas búsquedas. Se seleccionan 16 referencias finales, todas abiertas: ACM sobre A-0; IBM FORTRAN; Smithsonian COBOL; IBM CODASYL; informe ALGOL; testimonios CTSS; Ritchie C; Ritchie/Thompson Unix; anuncio GNU; historia GNU; definición de software libre; etiqueta oficial 6.18; memoria de Linux 6.18; manual Bash; manual Coreutils; laboratorio computo.org. IEEE, la cronología CHM y la réplica Google quedan en notas como comprobaciones auxiliares, sin duplicar la bibliografía.

Los ejemplos serán originales y trabajarán en /tmp/recorrido-computo, sin permisos administrativos, destrucción recursiva ni datos sensibles. Se advertirá que el usuario root puede saltarse permisos y que el laboratorio no demuestra aislamiento entre varios usuarios. La salida exacta de uname, id y ps no se predeterminará.

## Entrega terminada

Se redactó el capítulo autónomo en español, con unas 3995 palabras antes de referencias según conteo automático aproximado. Contiene un título h1, ficha editorial, secciones h2/h3, comparación de lenguajes, cronología citada, glosario, seis pasos de práctica y cuatro actividades con respuestas. Incluye A-0 con matices, FORTRAN/COBOL/ALGOL/C, tiempo compartido, Unix, procesos, memoria virtual, shell, permisos y software libre. El cierre histórico está fijado en Linux 6.18, 2025-11-30. La comparación entre lenguajes expresa orientaciones iniciales, no límites universales de uso.

Se leyeron las secciones 27.1–27.3 del texto completo del manual Coreutils guardado por fetch. Respaldan las diferencias entre permisos sobre archivos y directorios, las categorías propietario/grupo/otros, las formas simbólicas y octales y el ejemplo 600. Se leyó también el resto del artículo Unix: shell, fork/execute/wait, flujos, segundo plano, influencias y agradecimientos del equipo.

Se comprobaron mecánicamente dieciséis referencias: todos los id, URL y títulos JSON coinciden con sus definiciones Markdown. Todas las referencias tienen citas en el cuerpo y todas las citas tienen definición. La fecha de consulta es 2026-12-12. No hay notas al pie, tablas HTML, imágenes, placeholders ni paréntesis sin codificar en URLs. Se preservan fechas desconocidas vacías. En la referencia de Ritchie, 1996 corresponde a su recopilación editorial; la presentación de abril de 1993 se indica en los metadatos y estas notas. El artículo de IBM COBOL está actualizado en 2026, pero sólo se utilizan hechos históricos y explicaciones técnicas, no acontecimientos posteriores a 2025.

No se atribuye A-0 la traducción de inglés natural ni una prioridad absoluta como compilador moderno. No se presenta a Hopper como autora única de COBOL. No se equipara Unix con la invención del tiempo compartido, memoria virtual con swap, compilación con ejecución ni licencia libre con permisos rwx. No se declara que Linux fuese libre desde 1991. No se afirma que Linux 6.18 sea la última versión en la fecha de consulta, ni se incorpora una promesa de soporte.

El laboratorio fue leído, no arrancado ni modificado. Los comandos son ejemplos educativos originales sustentados por manuales y por la lista publicada de BusyBox. No se atribuye su shell a Bash ni se promete que opciones ampliadas de GNU estén disponibles. Se explica pérdida de archivos al recargar/reiniciar y ausencia de conservación entre visitas. No se incluyó contenido de redes, instrucciones de construcción del portal ni cambios a laboratorios.

### Vacíos pendientes

Ninguno que impida la entrega. Las afirmaciones auxiliares inconsistentes o promocionales enumeradas en las rondas anteriores fueron omitidas. Las fuentes abiertas auxiliares IEEE, CHM y la réplica Google no forman parte de las dieciséis referencias finales.

### Archivos finales

- /home/ubuntu/computo/contenidos/lenguajes-sistemas-operativos-unix-linux.md
- /home/ubuntu/computo/referencias/lenguajes-sistemas-operativos-unix-linux.json
- /home/ubuntu/computo/investigacion/lenguajes-sistemas-operativos-unix-linux.md

Se escribieron exclusivamente los tres archivos asignados. No se tocaron código, Git, configuración, otros artículos ni laboratorios.
