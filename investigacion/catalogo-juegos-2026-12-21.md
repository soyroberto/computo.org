# Catálogo Juegos · 21 de diciembre de 2026

## Encargo confirmado

Roberto confirmó en la tarea de Pong el catálogo dentro de computo.org, con menú y portada, tres fichas separadas y publicación explícita desde este proyecto original. Se recibió el encargo en esta tarea con los destinos exactos. No se requieren nuevas preguntas de diseño ni conexión de dominios.

El catálogo https://computo.org/juegos/ usa `juegos/index.html` generado por `herramientas/catalogo_juegos.py`. Catmine, Pong clásico y muPong conservan sus alojamientos; no se trasladan, incrustan o modifican. La preparación de https://pong.computo.org/ del 18 de diciembre se retira del artículo y descargas, ya que no se conectó ni publicó. Se conserva el acceso real de Pong clásico y se añade un enlace completo al catálogo en el capítulo 21.

## Destinos y evidencias

Los tres destinos respondieron HTTP 200 por HTTPS durante la inspección de sólo lectura del 21 de diciembre. No se iniciaron partidas ni se crearon salas, apodos o tokens.

- Catmine: https://catmine-kvkjcu.manus.space/. Texto visible «Cat Minesweeper», dificultades Beginner 9×9/10, Intermediate 16×16/40 y Expert 16×30/99. Clic izquierdo revela y clic derecho marca; pistas sobre gatos adyacentes. No se afirma soporte móvil.
- Pong clásico: https://sgqstfcb.manus.space/. Modos Player vs AI y AI vs AI, dificultades Easy/Medium/Hard, pelotas y sonido. Interfaz indica Arrow Up/Arrow Down. No se promete control táctil.
- muPong: https://pong-invite-multiplayer.roberto-9c5.workers.dev/. El HTML inicial sólo refleja los controles heredados, pero el recurso público `/assets/index-CUTmEJHD.js` contiene la opción «Online — invitar amigo», campo «Tu apodo», lógica de invitaciones y manejadores que convierten K en up, J en down y P en pause. Es evidencia de implementación, no una prueba de partida multijugador. El encargo de la tarea propietaria confirma ese modo y sus controles. La ficha etiqueta escritorio por ahora; no se crean cuentas ni controles móviles.

La inspección del recurso de muPong no ejecutó API de salas, WebSockets ni cambios de configuración. Su almacenamiento de sesión y apodo corresponde a esa aplicación externa; no se atribuye a los juegos la ausencia de persistencia o seguimiento del catálogo.

## Integración y conservación

`componentes.py` registra Juegos en PAGES, menú y pie. `generar.py` incorpora la página y un bloque de acceso en portada, conserva el manifiesto y regenera Pagefind. Las fichas utilizan texto, compatibilidad y enlaces Jugar de página completa, con URL visible completa. El catálogo no carga JavaScript, iframe, canvas, formularios o dependencias remotas y no se indexa como capítulo.

Regeneración: 32 páginas, 21 capítulos, 342 fuentes y 384 hitos. El capítulo 21 conserva veinte fuentes y 31 hitos, con 6.700 palabras. Los veinte artículos anteriores, referencias, prototipos y motores JavaScript no cambian. La navegación de las páginas existentes se regenera. Sala de claves, búsqueda y laboratorios conservan sus fuentes y servicios.

## Comprobaciones

Las 28 pruebas editoriales pasaron, incluidas tres nuevas de fichas/destinos exactos, integración en todas las navegaciones y retirada de hostname no operativo. La comprobación reproducible `python3 -m herramientas.comprobar_juegos_ui` verificó el catálogo en 1280×900, 390×844 y 320×760 con JavaScript desactivado: tres fichas, menú activo, acceso de portada, regreso al capítulo, recorrido por menú, tamaños de enlaces y salto por teclado. Ambas rutas `/juegos/` y `/juegos/index.html` devolvieron el catálogo real, no la portada de fallback.

Se inspeccionaron capturas reales de escritorio y móvil. Se corrigió la precedencia CSS para diferenciar las tarjetas menta, melocotón y violeta. La adaptación móvil verificada pertenece al catálogo, no a los juegos.

Importaciones reales de todos los módulos y compileall correctos; git diff --check correcto. El diagnóstico del editor no resuelve tres módulos presentes, pero la importación y ejecución real del generador confirman que funcionan. No se modifica la configuración de diagnóstico para encubrirlo.

Los resultados finales del buscador y el recibo de publicación se registran en `investigacion/registro-editorial.md`. Guardar o respaldar no equivale a publicar. `auto_publish` continúa apagado; no se cambian DNS, correo, dominios de juegos, Workers, Durable Objects, WebSockets, laboratorios, licencias ni el programa editorial pausado.

## Publicado y verificado

El catálogo está disponible en https://computo.org/juegos/. Manus confirmó publicación pública de la versión `191383049c505fd3ec3811bc262b8c23e145bba0` el 21 de diciembre a las 15:57:22 +11, operación `wdo_429c1b7ffcd14e2daf956230`, despliegue `72957959`. Esa misma versión quedó guardada en Manus y en https://github.com/soyroberto/computo.org. No se publicó desde el proyecto del juego.

La comprobación UI también pasó sobre el dominio público en escritorio y ambos tamaños móviles, con JavaScript desactivado. Las rutas /juegos/ y /juegos/index.html muestran el catálogo real. El menú, la portada y el capítulo 21 lo enlazan; los tres botones conservan sus destinos exactos. Las 32 rutas y el manifiesto del portal respondieron HTTP 200, al igual que los tres juegos y los dos laboratorios. El CSS modificado, descarga Markdown y recursos del buscador publicados coinciden byte por byte con la versión respaldada.

Las 50 comprobaciones del buscador pasaron en local y en público, sin fallos; las catorce pruebas Node también pasan. La prueba sólo se adaptó al resaltado real del nombre muPong al consultar Pong. El motor de búsqueda y la distinción video/vida no se modificaron. No se ha probado una partida online de muPong en esta entrega: se comprobó su disponibilidad y código de controles sin crear salas.

Este cierre se conserva como documentación posterior en ambos repositorios, sin repetir la publicación ni cambiar el sitio publicado. No queda pendiente el paso de Domains para este catálogo; el encargo usa las direcciones vigentes de los juegos y no requiere el subdominio Pong.
