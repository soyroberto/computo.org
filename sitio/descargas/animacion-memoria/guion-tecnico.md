# RAM y HDD: guion técnico para una animación interactiva

La actividad permitirá abrir un dato desde el HDD, modificarlo en RAM, solicitar su guardado y comprobar qué queda disponible al apagar y volver a encender. Cada paso tendrá una acción explícita, una explicación equivalente en texto y una pregunta de autoevaluación.

**Autor:** Manus AI · **Proyecto:** computo.org · **Edición:** 12 de diciembre de 2026. **Estado:** diseño editorial y técnico, no animación funcional. Se entregan dos series originales de seis viñetas. El cómic anterior de RAM/HDD/SSD se conserva y no se reemplaza. No se modifican los laboratorios, los motores ni la infraestructura.

## 1. Qué debe comprender el visitante

El visitante debe distinguir dirección, lectura y escritura en RAM. También debe comprender por qué la DRAM necesita refresco mientras recibe alimentación. En el HDD debe reconocer posicionamiento del cabezal, espera por rotación y transferencia. [1] [2] [3] [4]

La pregunta común será: **¿dónde está ahora la versión que quiero conservar?** La interfaz responderá con tres estados separados: versión de trabajo en RAM, operación pendiente y versión completada en el almacenamiento. Las cachés y los metadatos explicarán por qué solicitar un guardado no basta para asegurar persistencia. [4] [5]

El recorrido utiliza DRAM como memoria principal y un HDD magnético como almacenamiento. El refresco periódico descrito no corresponde a la SRAM habitual. El medio magnético conserva estados sin alimentación, pero una actualización interrumpida puede dejar un archivo incompleto o no utilizable. [1] [4]

## 2. Disposición de la futura interfaz

La pantalla tendrá un título, una breve explicación y dos vistas: **RAM por dentro** y **HDD por dentro**. Cambiar de vista conservará el estado de la actividad. Una franja común mostrará energía, versión RAM, operación pendiente y estado del HDD.

Debajo aparecerán el esquema, los controles y la explicación del paso. La pregunta tendrá un botón «Mostrar respuesta». Una lectura estática de las doce escenas seguirá disponible sin movimiento; el contenido no dependerá de ver una flecha animada.

El estilo conservará crema #fff8e9 y tinta navy #192e38. Menta identificará una selección; violeta, una operación en RAM; melocotón, una solicitud pendiente; una etiqueta verde acompañará el cierre completo. El color se complementará siempre con texto y forma. Roberto no es necesario en estos diagramas.

La cámara será estable. Los acercamientos a la celda y al cabezal serán opcionales y reversibles. No habrá giros permanentes, destellos ni movimiento automático al cargar la actividad.

## 3. Un mismo dato para las dos vistas

La ficha docente tiene ocho posiciones binarias. Cada posición es un bit lógico del ejercicio, no un carácter de texto ni un sector físico de disco. Las direcciones del modelo van de `000` a `111`, de izquierda a derecha.

| Revisión | Ocho bits | Localización inicial o destino |
|---|---|---|
| v0 | `01011010` | Versión inicial completa en HDD. |
| v1 | `01001010` | Resultado de cambiar la posición `011` de uno a cero. |

La RAM se dibujará con ocho casillas, organizadas en dos filas de cuatro sólo por legibilidad. Un acercamiento mostrará el transistor y el condensador de una celda DRAM conceptual. La organización didáctica no reproduce los bancos, las filas o las capacidades de un chip comercial. [1] [2]

El HDD tendrá tres pistas y cuatro sectores por pista en una superficie visible. Es una geometría de juguete. La aplicación solicitará bloques lógicos; una correspondencia docente permitirá resaltar una región del dibujo. No se enseñará que una aplicación ordinaria manda directamente el brazo a una pista. [4]

No habrá cifras de RPM, nanosegundos, voltajes ni distancias. La duración de un movimiento servirá para leer la escena, no para medir rendimiento. Un patrón magnético tampoco se presentará como una equivalencia universal «una orientación = un bit». [4]

**Aviso permanente:** «Modelo didáctico: tamaños y tiempos no están a escala. La pérdida de energía se simula; no hagas cortes eléctricos en un equipo real».

## 4. Estados que debe conservar el modelo

El estado inicial es energía encendida, HDD v0 completo conocido, RAM sin documento, registro vacío y ninguna operación pendiente. Preparar el ejemplo RAM exige una lectura explícita o una tarjeta que resuma esa lectura; los datos no aparecen sin explicación.

| Campo | Estados relevantes y función |
|---|---|
| Energía | Encendida o apagada dentro del escenario. |
| RAM | Ocho bits válidos o ausencia de representación válida, marcada como `∅`. |
| Versión RAM | Ninguna, v0 o v1. |
| Dirección | Ninguna o una de las ocho direcciones docentes. |
| Registro de trabajo | Vacío, bit leído o resultado calculado aún no escrito. |
| Refresco | Vigente, renovación docente pendiente o sin alimentación. No es una medición de carga. |
| Cambios sin guardar | Indica una revisión de trabajo sin cierre comunicado para esa revisión. |
| Solicitud | Ninguna, lectura o escritura; captura revisión, datos y metadatos. |
| Fase de E/S | Solicitada, posicionada, alineada, transfiriendo, completando, esperando confirmación, confirmada o interrumpida. |
| Pendiente | Una solicitud aún no terminada o comunicada; distinto de cambios sin guardar. |
| Cachés SO/dispositivo | Con o sin pendientes de esa operación. Pueden conservar copias limpias después del cierre. |
| Datos/metadatos | Progreso sin cambiar, parcial o completo; cierre durable de las partes necesarias. |
| Estado del medio | Completo conocido, actualización en curso o incierto tras interrupción. |
| Última revisión completada | v0 o v1; durante una sobrescritura no implica una copia anterior recuperable. |
| Confirmación | Ninguna, aceptación intermedia, cierre durable recibido o interrupción. |
| Apagado | Ninguno, solicitado, esperando operaciones o listo. |
| Recuperación | No solicitada, por leer, revisión completa leída o resultado incierto. |
| Paso docente | Escena y subpaso actual; historial efímero de esta actividad. |

Los eventos asignan el estado; la animación sólo interpola su representación. Al pausar, completar o volver atrás, dibujo y texto deben coincidir con un estado lógico definido.

## 5. Serie visual de RAM

![Seis viñetas de diseño sobre dirección, lectura y restauración DRAM, trabajo, escritura en RAM, refresco y pérdida del estado al apagar](vinetas-ram.webp)

*Serie conceptual original de diseño, no pantalla de software en ejecución. R6 muestra un archivo cuya escritura ya se completó; las interrupciones durante escritura siguen la rama incierta del guion. Las acciones y condiciones siguientes definen cada escena. [1] [2] [3]*

### R1. Dirección

**Objetivo y vista.** Distinguir seleccionar de leer. Plano frontal de las ocho casillas, tarjeta de dirección y controlador; un recuadro lateral muestra la casilla elegida. Las otras direcciones no se iluminan como si hubiera que buscarlas secuencialmente.

**Acción y transición.** El visitante elige `011` y pulsa «Seleccionar». Entrada: RAM v0, sin dirección y registro vacío. Salida: dirección `011`; los bits y el registro no cambian. Seleccionar otra posición no inicia lectura ni escritura.

**Texto visible.** «Selecciona una dirección» y «011: posición elegida». Alternativa accesible: «El controlador selecciona la posición docente 011; todavía no se ha leído ni modificado su valor».

**Explicación.** En el modelo se puede solicitar una posición sin recorrer lógicamente todas las anteriores. El acercamiento de filas y columnas es una simplificación de la selección interna; omite traducción de direcciones y detalles de bancos. [1] [2]

**Pregunta.** «¿Elegir 011 cambia el bit?» Respuesta: «No. Indica sobre qué posición se hará la operación».

### R2. Leer

**Objetivo y vista.** Mostrar selección, detección, restauración y entrega del valor. Un acercamiento opcional muestra la celda transistor–condensador, líneas de detección y amplificador; la salida lógica aparece en un registro separado.

**Acción y transición.** «Leer posición» permite avanzar esos subpasos. Entrada: `011` seleccionada, RAM v0 y registro vacío. Salida: registro uno y RAM v0 válida; el HDD sigue v0. La restauración interna no crea una nueva revisión de la aplicación.

**Texto visible.** «Detectar el estado», «Restaurar la carga» y «CPU recibe: 1». Alternativa accesible: «La DRAM detecta el estado de la celda y realimenta la información para restaurarlo; entrega el valor lógico uno».

**Explicación.** La lectura DRAM incluye operaciones internas de detección y restauración. El condensador no se dibujará como una partícula que abandona definitivamente la celda. El esquema se apoya en apuntes técnicos con documentación Micron; no reproduce señales ni parámetros de una DRAM moderna concreta. [3]

**Pregunta.** «¿Restaurar tras leer cambia la revisión del documento?» Respuesta: «No. Mantiene el dato leído; no es una edición ni un guardado en HDD».

### R3. Trabajar

**Objetivo y vista.** Separar calcular un resultado de escribirlo. Primer plano de registro y operación «invertir», con RAM a la derecha y HDD v0 visible al pie. Las marcas de edición de la viñeta son conceptuales; el detalle interactivo usa un bit.

**Acción y transición.** «Invertir el bit leído». Entrada: registro uno y RAM v0. Salida: registro cero con etiqueta «resultado aún no escrito»; RAM y HDD permanecen v0. La regla de invertir es una operación docente, no una instrucción histórica específica.

**Texto visible.** «Resultado: 0» y «RAM sigue igual». Alternativa accesible: «El procesador calcula cero; la posición 011 todavía conserva uno en la memoria de trabajo».

**Explicación.** Los resultados pueden mantenerse en registros antes de su escritura posterior. Se omiten cachés del procesador y otras instrucciones para aislar esta distinción. [1]

**Pregunta.** «¿Ya existe v1 en RAM?» Respuesta: «No. Falta escribir el resultado en la posición seleccionada».

### R4. Escribir en RAM

**Objetivo y vista.** Identificar la nueva versión de trabajo. Una flecha lógica une registro y casilla `011`. Dos tarjetas comparan «RAM v1» y «HDD v0»; sólo la casilla modificada cambia de representación.

**Acción y transición.** «Escribir resultado en RAM» requiere dirección válida y resultado calculado. Entrada: RAM v0 y resultado cero. Salida: RAM `01001010`, versión v1 y cambios sin guardar; HDD v0 sin cambios. Se bloquea la acción durante un guardado activo.

**Texto visible.** «RAM: versión de trabajo v1», «HDD: v0» y «Aún no está guardado». Alternativa accesible: «La posición 011 pasa de uno a cero en RAM; el almacenamiento conserva la revisión anterior».

**Explicación.** La escritura modifica el estado con que trabaja el programa. Una representación en RAM no tiene la misma función de conservación que una escritura completada en almacenamiento. [1] [4]

**Pregunta.** «Si se pierde energía ahora, ¿se recupera v1?» Respuesta: «No en este escenario: v1 sólo estaba en memoria volátil y el HDD sigue v0».

### R5. Refrescar

**Objetivo y vista.** Explicar conservación de carga mientras hay alimentación. La matriz permanece estable; un indicador de refresco y un acercamiento de celda muestran renovación sin edición. Cualquier nivel de carga será simbólico, no una medida.

**Acción y transición.** «Mostrar refresco» recorre una ronda conceptual. Entrada: RAM v1 y renovación docente pendiente. Salida: refresco vigente, mismos bits v1 y HDD v0. No se necesita esperar segundos de interfaz ni desactivar realmente el refresco.

**Texto visible.** «Refrescar conserva el estado» y «No guarda en HDD». Alternativa accesible: «El circuito renueva los estados de DRAM para mantener la misma información mientras recibe alimentación».

**Explicación.** Los condensadores pierden carga gradualmente. El refresco renueva la información existente y necesita alimentación. Se omiten intervalos y comandos específicos de productos; self-refresh tampoco convierte la DRAM en memoria no volátil. [1] [2] [3]

**Pregunta.** «¿El refresco crea v2?» Respuesta: «No. Conserva los mismos datos; no incrementa una revisión ni completa un guardado».

### R6. Apagar

**Objetivo y vista.** Conectar volatilidad con el estado de guardado. Comparación fija RAM/HDD. RAM pasa a `∅`, no a ocho ceros; el HDD muestra la revisión completa conocida o el estado incierto correspondiente.

**Acción y transición.** «Apagado normal» ofrece guardar y apagar, descartar y apagar o cancelar cuando hay cambios. Guardar recorre H1–H5 antes de apagar. Descartar sin operación pendiente deja HDD v0. «Simular pérdida de energía» aplica las reglas del punto de interrupción.

**Texto visible.** «La DRAM pierde el estado» y, según el caso, «HDD v0», «HDD v1» o «Escritura interrumpida: resultado incierto». Alternativa accesible: «La RAM ya no contiene una representación válida; el estado del HDD depende de qué escrituras llegaron a completarse».

**Explicación.** El apagado normal de la actividad exige resolver los cambios y terminar las operaciones solicitadas. No guarda automáticamente cualquier edición de una aplicación real. No se mide remanencia física ni el instante exacto de descarga de las celdas. [1] [5]

**Pregunta.** «¿Encender restaura la RAM anterior?» Respuesta: «No. Hay que leer una versión disponible del almacenamiento».

## 6. Serie visual de HDD

![Seis viñetas de diseño sobre solicitud lógica, posicionamiento del cabezal, espera del sector, lectura o escritura magnética, cierre del guardado y recuperación tras encender](vinetas-hdd.webp)

*Serie conceptual original de diseño. El cabezal trabaja sin tocar el plato. Los tiempos, la geometría y los patrones son simplificaciones; no se presenta una equivalencia física universal por bit. [4] [5]*

### H1. Solicitud

**Objetivo y vista.** Separar petición lógica y ejecución. Plano general de aplicación, sistema operativo, controlador y HDD, con RAM y dos cachés esquemáticas. Una tarjeta identifica lectura v0 o guardado v1, datos y metadatos.

**Acción y transición.** «Abrir ficha» crea una lectura desde HDD conocido hacia RAM vacía. «Guardar versión RAM» captura v1 en una solicitud de escritura. En ambos casos se activa pendiente. En guardado, la aceptación intermedia no actualiza la revisión completada del HDD.

**Texto visible.** «Solicitud recibida» y «Pendiente ≠ durable». Alternativa accesible: «Se aceptó una petición sobre bloques lógicos; todavía no se ha completado el acceso al medio».

**Explicación.** La aplicación no controla directamente la geometría del plato. La solicitud atraviesa interfaces y puede involucrar cachés. Este recorrido elige un acceso que necesita llegar al HDD; una lectura real también puede satisfacerse desde caché. [4] [5]

**Pregunta.** «¿Recibir la solicitud garantiza que v1 sobrevivirá al apagado?» Respuesta: «No. Falta completar el recorrido requerido».

### H2. Posicionar

**Objetivo y vista.** Mostrar búsqueda de la pista. Vista superior del plato y brazo; un inserto lateral mantiene visible la separación cabezal–superficie. Se resalta la pista objetivo asignada por la correspondencia docente.

**Acción y transición.** «Posicionar cabezal» mueve el brazo hasta esa pista. Entrada: solicitud activa y posición anterior. Salida: fase posicionada; no se leen ni modifican datos por ese movimiento. Si ya está en la pista, se anuncia y no se inventa un desplazamiento.

**Texto visible.** «Llegar a la pista» y «Cabezal separado del plato». Alternativa accesible: «El brazo coloca el cabezal sobre la pista objetivo sin tocar la superficie».

**Explicación.** El mecanismo posiciona el cabezal para acceder a una región del medio. La trayectoria docente no calcula tiempos de búsqueda ni fuerzas del actuador. [4]

**Pregunta.** «¿El cabezal raya el plato para guardar?» Respuesta: «No. La escritura magnética funciona sin ese contacto».

### H3. Esperar el sector

**Objetivo y vista.** Distinguir posicionamiento y rotación. Cabezal fijo sobre la pista elegida; el sector objetivo se acerca con el giro del plato. La cámara permanece estable.

**Acción y transición.** «Avanzar rotación» desplaza una posición docente por paso. Entrada: pista correcta. Salida: sector objetivo alineado y fase alineada. Si ya está bajo el cabezal, se permite continuar sin una vuelta artificial.

**Texto visible.** «La pista ya está» y «Falta que llegue el sector». Alternativa accesible: «El cabezal mantiene su posición mientras el plato trae la región buscada».

**Explicación.** La espera de rotación es un componente distinto del acceso. La cantidad de clics representa pasos de explicación, no RPM o milisegundos. [4]

**Pregunta.** «¿Estar en la pista basta siempre para transferir?» Respuesta: «No. La región buscada debe pasar bajo el cabezal».

### H4. Leer o escribir

**Objetivo y vista.** Separar detección y modificación. Acercamiento de franja magnética, cabezal sin contacto y controlador; los bits decodificados aparecen en una tarjeta lógica separada del plato.

**Acción y transición.** «Transferir siguiente parte» actúa según la solicitud. Leer detecta e interpreta patrones; al terminar una lectura válida carga RAM con la revisión disponible. Escribir registra partes de datos o metadatos; deja la solicitud pendiente y el medio en actualización.

**Texto visible.** En lectura: «Detectar → decodificar → datos». En escritura: «Codificar → registrar patrones». Alternativa accesible: «La lectura obtiene una representación lógica; la escritura modifica los patrones registrados».

**Explicación.** Los patrones ilustrados omiten la codificación y la corrección de errores concretas. Un archivo puede necesitar varias escrituras en diferentes regiones; la escena puede volver a H2/H3 para otra parte. Desde la primera modificación física no se presenta v0 como copia anterior garantizada. [4]

**Pregunta.** «¿Cada flecha magnética equivale siempre a un bit?» Respuesta: «No. El dibujo simplifica patrones que el dispositivo codifica y decodifica».

### H5. Completar guardado

**Objetivo y vista.** Hacer visible el cierre de la revisión. Panel de datos, metadatos, caché del SO, caché del dispositivo y estado del medio. Dos comprobantes separan completar el recorrido y recibir la confirmación.

**Acción y transición.** «Completar pendientes» sólo llega a cierre cuando todas las partes necesarias alcanzan el criterio de persistencia del escenario. Entonces HDD v1 queda completo conocido. «Recibir confirmación» comunica ese cierre, termina pendiente y elimina cambios sin guardar porque no hubo ediciones concurrentes.

**Texto visible.** «Datos y metadatos completados»; después, «Confirmación recibida: v1 durable en este modelo». Alternativa accesible: «La revisión está completada en el medio; la aplicación recibe posteriormente la confirmación».

**Explicación.** Una copia en caché y una aceptación intermedia tienen otro alcance. La información puede estar completada antes de que la aplicación reciba el aviso. El cierre del modelo no garantiza atomicidad universal, vida ilimitada ni sustitución de copias de seguridad. Las garantías reales dependen de la plataforma. [5]

**Pregunta.** «¿Basta con datos escritos si falta información necesaria para encontrarlos?» Respuesta: «No en este modelo. También deben completarse los metadatos necesarios».

### H6. Apagar y recuperar

**Objetivo y vista.** Comparar conservación y recuperación. Estados consecutivos de apagado y encendido; RAM vacía hasta una lectura explícita. No se dibujan dos copias físicas garantizadas por mostrar v0/v1 en tarjetas.

**Acción y transición.** «Apagado normal» espera las operaciones. «Encender» mantiene RAM vacía. «Abrir desde HDD» recorre H1–H4 si el medio tiene una revisión completa conocida. En una actualización interrumpida se muestra resultado incierto sin inventar recuperación.

**Texto visible.** «Encender no restaura la RAM», «Abrir lee la versión disponible» o «Resultado incierto: no se garantiza v0 ni v1». Alternativa accesible: «El medio retiene el estado registrado, pero la coherencia tras una escritura interrumpida requiere mecanismos que este ejercicio no implementa».

**Explicación.** La no volatilidad conserva estados del medio; no completa solicitudes pendientes. En la rama incierta se explican posibles resultados anteriores, nuevos, parciales o no utilizables como posibilidades, no como una predicción aleatoria. [4] [5]

**Pregunta.** «¿Interrumpir un guardado deja siempre una versión recuperable?» Respuesta: «No. Sin mecanismos adicionales, el resultado de la actualización puede ser incierto».

## 7. Eventos y precondiciones

La actividad admitirá una sola solicitud activa y bloqueará ediciones durante el guardado. Son decisiones de alcance docente, no reglas universales de las aplicaciones. Cambiar de pestaña no ejecuta eventos técnicos.

| Evento | Precondición | Efecto lógico |
|---|---|---|
| ABRIR | Energía encendida, sin operación activa; resolver cambios antes de sustituir RAM. | Crear solicitud de lectura; H2/H3/H4 preparan y transfieren. Sólo contenido completo conocido carga RAM. |
| SELECCIONAR | RAM válida, energía encendida. | Cambiar dirección; no cambiar bits. |
| LEER_RAM | Dirección válida, RAM válida. | Detectar/restaurar y entregar bit al registro; conservar revisión. |
| CALCULAR | Registro válido. | Crear resultado sin escribir. |
| ESCRIBIR_RAM | Resultado y dirección válidos, sin guardado activo. | Crear v1 en RAM y marcar cambios sin guardar. |
| REFRESCAR | Energía encendida y RAM válida. | Conservar bits y revisión; renovar estado de refresco. |
| GUARDAR | RAM válida y ninguna solicitud activa. | Capturar revisión en solicitud; marcar pendiente y aceptación intermedia. |
| POSICIONAR/ALINEAR | Solicitud válida para la región representada. | Preparar acceso; no completar la transferencia. |
| TRANSFERIR_PARTE | Región alineada y solicitud válida. | Leer parte o modificar medio; avanzar datos/metadatos sin cierre prematuro. |
| COMPLETAR_RECORRIDO | Todas las partes necesarias completadas y sin pendientes relevantes en cachés. | HDD revisión completa conocida; esperar comunicación. |
| RECIBIR_CONFIRMACION | Cierre durable del escenario ya completado. | Comunicar éxito, terminar pendiente y actualizar estado de cambios. |
| SOLICITAR_APAGADO_NORMAL | Energía encendida. | Resolver cambios y esperar operaciones; bloquear nuevas ediciones. |
| FINALIZAR_APAGADO | Decisión resuelta y sin operación pendiente. | Vaciar RAM/registros/cachés volátiles; conservar HDD conocido. |
| PERDER_ENERGIA_SIMULADA | Energía encendida y aviso docente aceptado. | Vaciar estado volátil; aplicar resultado del punto de interrupción. |
| ENCENDER | Energía apagada. | Encender sin cargar RAM; mantener HDD del escenario. |
| REINICIAR_ACTIVIDAD | Acción docente explícita. | Reconstruir el inicio con HDD v0; no simular recuperación física. |

Si no hay cambios y RAM coincide con una revisión completada vigente, «Guardar» anuncia «Sin cambios por guardar». Si el medio es incierto, «Abrir» entra en explicación de incertidumbre y no asigna una revisión inventada a RAM.

## 8. Qué sucede al interrumpir

| Punto de pérdida simulada | RAM y cachés volátiles | Resultado del HDD en el modelo |
|---|---|---|
| v1 sólo en RAM | Se pierden. | v0 completa conocida. |
| Solicitud aceptada, antes de cambiar el medio | Se pierden y se interrumpe la solicitud. | Revisión anterior completa conocida. |
| Actualización física parcial | Se pierden. | Resultado incierto; v0 no se garantiza como copia recuperable. |
| Datos completos pero metadatos necesarios pendientes | Se pierden. | Resultado incierto; no se anuncia archivo guardado. |
| Recorrido durable completo, antes de recibir confirmación | Se pierden. | v1 permanece completa en el escenario, aunque faltó comunicar el aviso. |
| Confirmación durable recibida | Se pierden. | v1 completa conocida. |
| Lectura pendiente sin escritura | Se pierden datos de trabajo. | La lectura interrumpida no degrada por sí misma el HDD conocido. |

Esta tabla expresa decisiones explícitas del modelo. No predice un producto, sistema de archivos o interfaz concreta. No se realizan cortes eléctricos ni pruebas de recuperación sobre equipos reales. [5]

## 9. Controles y navegación accesible

**Empezar** prepara el escenario y explica que el HDD contiene v0. **Siguiente paso** realiza exactamente un evento válido. **Paso atrás** reconstruye un estado anterior de explicación; muestra «Reconstrucción docente: no revierte una escritura ni un apagado real».

**Pausar** congela la interpolación visual, sin editar datos. **Continuar movimiento** sólo termina la transición iniciada por el visitante; no encadena escenas. **Reiniciar actividad** vuelve al ejemplo inicial y no se confunde con encender el equipo del escenario.

Todos los controles serán botones o enlaces con foco visible. Tab y Shift+Tab recorrerán la interfaz; Enter o Espacio activarán botones. Las flechas sólo actuarán dentro del selector de dirección. No habrá atajos globales que intercepten escritura o desplazamiento de página.

Los diálogos de apagado explicarán el motivo y permitirán cancelar. El foco entrará en una decisión segura y volverá al control que abrió el diálogo. Escape cancela; nunca ejecuta una pérdida de energía. Un control deshabilitado indicará la precondición que falta.

El modo de movimiento reducido reemplazará desplazamientos, giros y zoom por cambios instantáneos y etiquetas. Mantendrá los mismos estados, eventos y preguntas. Se respetará `prefers-reduced-motion` y habrá un control visible para activarlo.

Una región de estado anunciará cambios breves, como «RAM v1; HDD v0; cambios sin guardar». No anunciará cada cuadro del giro. El orden de lectura será título, esquema, estado, controles, explicación y pregunta. Ninguna función dependerá de hover, arrastre o rapidez de reacción.

Las preguntas no tendrán cronómetro ni puntuación persistente. Será posible consultar una escena sin tener el estado para ejecutarla. En ese caso, «Preparar ejemplo necesario» explicará qué lectura o reinicio docente requiere la demostración.

## 10. Sesión temporal y separación de los laboratorios

Los datos del ejercicio existirán sólo durante la actividad abierta. No se utilizarán cuentas, almacenamiento persistente del navegador, red ni integración con los laboratorios. La conservación del HDD dibujado entre apagar y encender pertenece al mismo escenario en memoria de la página.

Recargar la página reconstruirá el inicio. No se prometerá conservar la sesión, aunque el dibujo del HDD explique no volatilidad. Tampoco se ejecutarán accesos a discos reales ni código C proporcionado por el visitante.

## 11. Criterios de aceptación para una implementación posterior

| Recorrido | Resultado observable exigido |
|---|---|
| Abrir y editar sin guardar | H1–H4 cargan v0; R1–R4 producen RAM v1/HDD v0. Refrescar conserva esas versiones. Apagar descartando y abrir después recupera v0. |
| Guardar y recuperar | H1 sólo acepta. H2/H3 preparan. H4 transfiere. H5 completa y comunica. Apagar deja RAM vacía; encender no la carga; abrir recupera v1. |
| Corte antes de escritura física | Solicitud pendiente no se presenta como durable; HDD anterior sigue conocido. |
| Corte durante actualización | RAM vacía y HDD incierto; no hay recuperación garantizada de v0/v1. |
| Corte entre cierre y aviso | HDD v1 permanece en el modelo aunque la confirmación no llegó a la aplicación. |
| Lectura y refresco RAM | No cambian la revisión HDD ni crean una nueva edición. R2 conserva el dato mediante restauración interna. |
| Geometría y mecanismo | Cabezal sin contacto; pista y espera de sector separadas; no se impone un desplazamiento si ya está posicionado. |
| Paso atrás y pestañas | Reconstrucción docente etiquetada; cambiar vista y pausar no modifican versiones. |
| Teclado y movimiento reducido | Todo el recorrido puede completarse sin ratón ni animaciones; estados y preguntas equivalentes. |
| Inicio y recarga | Sin autoplay ni persistencia de sesión; recargar vuelve al escenario inicial. |
| Lectura estática | Las doce explicaciones, alternativas y respuestas están disponibles sin movimiento. |

Antes de implementar hay que elegir la tecnología de representación y validar contraste, foco, lectores de pantalla y rendimiento. Los eventos deben probarse de forma determinista. Las viñetas son referencias visuales; el guion y las transiciones definen el comportamiento.

## Referencias

Las reglas de interfaz, la ficha binaria, la geometría de juguete y los estados son propuestas originales de diseño. Los mecanismos físicos se apoyan en las fuentes siguientes, consultadas o reutilizadas de la investigación verificada del mismo día. No se reproducen figuras ni prosa de esos documentos.

[1]: https://csapp.cs.cmu.edu/2e/ch6-preview.pdf "Randal E. Bryant y David R. O’Hallaron — The Memory Hierarchy"
[2]: https://www.ti.com/lit/pdf/smou002 "Texas Instruments — TMS626162/TMS626812 SDRAM Technical Reference"
[3]: https://www.cs.utexas.edu/~hunt/class/2016-spring/cs350c/lectures/DRAMNotes.pdf "University of Texas at Austin — DRAM Notes, material de curso con documentación Micron"
[4]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf "Remzi H. Arpaci-Dusseau y Andrea C. Arpaci-Dusseau — Hard Disk Drives"
[5]: https://pubs.opengroup.org/onlinepubs/9799919799/functions/fsync.html "The Open Group y IEEE — POSIX 2024, fsync"
