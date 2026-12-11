# Neptun de Soyuz-T: panel 2D y modelo educativo

El prototipo conserva las agrupaciones visibles del panel Neptun de Soyuz-T y coloca los controles de aprendizaje en una franja separada. La aproximación 1D y la visualización de tres canales son recursos educativos; no reproducen el software de vuelo ni una pantalla histórica de diagnóstico.

Diseño del módulo de computo.org, integrado el 11 de diciembre de 2026. El esquema está en `src/app.js` y `src/styles.css`; el motor está en `src/neptun-model.js`. La fotografía consultada no se distribuye.

## Base histórica y separación de funciones

Tiapchenko identifica expresamente la figura 2 como «Cosmonauts' panel of the IDS Neptun for Soyuz-T». Explica que Neptun depende de la información y del software del complejo de cómputo. La necesidad de interfaz incluía aproximación lejana y cercana, atraque, acoplamiento, preparación de reentrada y descenso. [1]

La ficha del museo describe Argon-16 como un complejo síncrono de tres computadoras, con selección 2 de 3 y mayorización por bloques, en ocho niveles. El modelo JS reduce esa arquitectura a la votación de tres resultados escalares de aceleración; no emula esos bloques ni sus ocho niveles. [3]

NASA describe Argon dentro del control de vuelo Chayka de Soyuz-T. El cómputo a bordo preparaba información presentada a la tripulación y al control terrestre. NASA también registra la toma de control manual de Soyuz T-2 tras un error de guiado durante la aproximación final. La demostración de sesgos es inventada para enseñar redundancia, no una explicación de la causa de ese episodio. [2, §§1.12.2 y 1.12.3.2, pp. 39–40]

Se reutiliza la investigación local `computadoras.md`, en especial sus apartados de interfaz humana, redundancia y límites de atribución a T-2. El alcance es Soyuz-T. No se traslada a este panel tecnología de Soyuz-MS, TsVM-101 ni revisiones de Soyuz-TM. El artículo explica sustituciones posteriores de indicadores en Soyuz-TM; no deben representarse como equipamiento original de T-2. [1]

## Composición 2D para la implementación

Usar como referencia de distribución la [figura 2 de Tiapchenko](https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm), no las figuras de Sirius, Pluton o de Soyuz posteriores. La copia local sin transformar es una referencia interna no distribuida, de 384 × 197 px. La resolución permite reconocer masas y agrupaciones, pero no transcribir las pequeñas inscripciones. La fotografía es una referencia de composición, no un plano acotado. [1]

La zona histórica debe mantener una proporción aproximada de 1,95:1 para el encuadre entero. Mostrar una carcasa clara gris verdosa con marcos oscuros, campos compactos de indicadores, mandos pequeños y una gran escotadura inferior central. Mantener el recorte inferior es más fiel a la figura que convertir todo el conjunto en un rectángulo de pantalla moderna. La paleta es una propuesta derivada de la fotografía; no una especificación de pintura original.

Las siguientes coordenadas son **aproximaciones de diseño** dentro del encuadre, con origen arriba a la izquierda y valores entre 0 y 1. No miden el equipo físico. Las áreas se describen por lo visible, sin atribuirles una función concreta que la fuente no identifica.

| Área | Caja aproximada x, y, ancho, alto | Rasgo visible y tratamiento propuesto |
|---|---|---|
| Instrumentación superior izquierda | 0,03; 0,20; 0,18; 0,42 | Dos campos apilados con ventanillas e indicadores. Conservar su agrupación; no inventar escalas o cifras de vuelo. |
| Campo superior centro-izquierda | 0,22; 0,23; 0,18; 0,39 | Matriz rectangular pequeña sobre varias filas de teclas claras. Sin texto inventado dentro de las celdas. |
| Ventana central | 0,45; 0,34; 0,11; 0,18 | Rectángulo claro, casi cuadrado, con borde oscuro. No sustituirlo por radar ni asignarle números de aproximación históricos. |
| Instrumento circular derecho | 0,73; 0,25; 0,16; 0,32 | Ventana circular con representación esférica multicolor, enmarcada, y mandos cercanos. Conservar la masa visual sin afirmar una identificación instrumental más precisa. |
| Columnas estrechas centro-derecha | 0,63; 0,23; 0,08; 0,63 | Varios grupos verticales de celdas, separados por marcos. No atribuirles la función de votación de tres canales. |
| Matriz inferior izquierda | 0,03; 0,63; 0,18; 0,35 | Campo denso de celdas con hileras claras en su base. Conservar orden y densidad general, sin reproducir una cantidad de señales como dato histórico. |
| Matriz inferior derecha | 0,80; 0,64; 0,18; 0,34 | Campo denso de celdas y teclas inferiores. No convertirlo en teclado DSKY ni añadir VERB/NOUN. |
| Franja y escotadura central inferior | 0,37; 0,68; 0,27; 0,32 | Hilera horizontal de elementos sobre una abertura semicircular oscura. Mantener espacio negativo y separación entre lados. |

No hace falta dibujar instrumentos nuevos. Si la UI no puede conservar las agrupaciones sin inventar detalle, usar bloques esquemáticos con la leyenda «Esquema de distribución, no réplica instrumental». No introducir palancas, miras, retículas, conectores o mecanismos de los que no hay información. Los elementos ilustrativos no operativos deben quedar fuera del orden de tabulación y no simular funciones.

Las cuatro funciones y los avisos 3 × 3 de colores que aparecen después de la figura 2 en el artículo corresponden a **Pluton de Mir**, no son una descripción del panel Neptun. Tampoco atribuir automáticamente a Neptun los modos concretos «dark screen» y «actual status» explicados para aquel subsistema. [1]

## Capa didáctica separada

Colocar bajo el panel una banda claramente titulada **«Simulación educativa · aproximación 1D»**. En escritorio puede dividirse en controles y resultado; en móvil pasa a una columna. El panel histórico conserva sus proporciones y no se estira para alojar las ayudas.

En esa banda deben aparecer distancia en metros, velocidad de acercamiento en m/s, margen de frenado en metros, estado y método. La velocidad positiva indica acercamiento; la negativa indica separación. Mostrar tres tarjetas de canal con el valor de aceleración calculado, pertenencia a la mayoría e interruptor de sesgo. Mostrar por separado «Valor votado» y «Aceleración aplicada»: pueden diferir por pausa, límite del actuador o mando manual.

Los interruptores de fallos pertenecen al laboratorio didáctico, no a la cabina. La salida de cada tarjeta es **un cálculo redundante**, no tres naves ni tres motores. Etiquetar los resultados: «3 coinciden», «2 coinciden; canal N excluido» o «Sin mayoría: supervisión manual». Si hay una coincidencia ambigua, mostrar «Coincidencia ambigua: sin voto».

No transmitir el estado solo con color: añadir texto, símbolos simples y contraste. Durante una pausa por fallo, mostrar «Auto detenido en el modelo. Selecciona manual y luego Frenar o Aproximar». La física también queda congelada en esa pausa; no describirlo como una detención instantánea real de la nave.

El aviso permanente debe decir: **«Dos de tres tolera una discrepancia aislada; un error común puede afectar a los tres»**. El campo opcional `commonBias` permite demostrarlo. El simulador conoce ese parámetro de escenario; el votador no lo utiliza como detector.

## Rótulos breves en español y ruso

Solo `Аргон-16` y el encabezado `БЦВМ «Аргон-16»` se verifican como texto original de la ficha técnica. `Neptun` y `Soyuz-T` son nombres expresos en el pie de figura de la fuente inglesa. **Las traducciones rusas y abreviaturas siguientes son rótulos creados para el prototipo, no transcripciones legibles de la fotografía ni botones históricos confirmados.** [1] [3]

| Texto español | Ruso propuesto | Clasificación y ayuda breve |
|---|---|---|
| Neptun · Soyuz-T | Нептун · Союз-Т | Nombres históricos; forma cirílica editorial, no inscripción leída del panel. |
| Argon-16 | Аргон-16 | Nombre original documentado; el panel Neptun y la computadora Argon no son el mismo objeto. |
| Automático | АВТО | D — Usa el resultado de la votación. |
| Manual | РУЧНОЙ | D — El usuario manda acelerar o frenar sin depender del voto. |
| Aproximar | СБЛИЖ. | D — En auto regula la velocidad; en manual acelera hacia el objetivo. |
| Frenar | ТОРМ. | D — Contrarresta la velocidad hasta cero. |
| Pausa | ПАУЗА | D — Congela esta simulación; no es mantenimiento orbital. |
| Reiniciar | СБРОС | D — Vuelve al escenario inicial sin fallos. |
| Canal 1 / 2 / 3 | КАНАЛ 1 / 2 / 3 | D — Rama de cálculo mostrada por el laboratorio. |
| Inyectar sesgo | ВВЕСТИ СМЕЩЕНИЕ | D — Control externo del escenario, nunca un mando de cabina atribuido. |
| Mayoría 2 de 3 | 2 ИЗ 3 | D — Regla documentada de redundancia, presentación gráfica creada para enseñar. |
| Distancia | РАССТОЯНИЕ | D — Metros hasta el punto de contacto de este modelo. |
| Velocidad | СКОРОСТЬ | D — Positiva al acercarse. |
| Margen de frenado | ЗАПАС ТОРМОЖЕНИЯ | D — Distancia menos distancia de frenado ideal. |
| Supervisión manual | РУЧНОЙ КОНТРОЛЬ | D — Sin voto válido; se requiere intervención del usuario. |
| En pausa | ПАУЗА | D — Estado `pausado`. |
| En marcha | В РАБОТЕ | D — Estado `enmarcha`. |
| Acoplado | СОСТЫКОВАНО | D — Contacto educativo aceptado, no secuencia mecánica de acoplamiento. |
| Abortado | ПРЕРВАНО | D — Contacto rápido o salida del rango del escenario. |

`D` significa didáctico. En la interfaz, mostrar el español siempre, con ruso como segundo renglón o al activar «Rótulos rusos». No presentar estas traducciones dentro de los campos históricos como si su ubicación se hubiese documentado. Para el instrumento real, mantener solo la referencia de composición hasta disponer de una fuente legible de su revisión concreta.

## Contrato ES del modelo

Archivo: `neptun-model.js`. No importa paquetes, no usa DOM, reloj del sistema, red ni aleatoriedad. Todas las operaciones devuelven **un estado nuevo** y no modifican el recibido. El integrador debe guardar ese valor.

```js
import {
  createNeptunState, stepNeptun, setMode,
  setChannelFault, commandNeptun,
} from './src/neptun-model.js';

let state = createNeptunState();
state = commandNeptun(state, 'approach');
state = stepNeptun(state, 0.05);
state = setChannelFault(state, 0, true); // Índices JS 0..2; UI 1..3.
state = setChannelFault(state, 1, true); // Sin mayoría: auto pausa.
state = setMode(state, 'manual');       // No reanuda por sí solo.
state = commandNeptun(state, 'brake'); // Manual sigue disponible.
state = stepNeptun(state, 0.05);
```

| Función | Comportamiento |
|---|---|
| `createNeptunState()` | 1.000 m, 1 m/s de acercamiento, auto y pausado; canales nominales. |
| `createNeptunState({distance, velocity, commonBias})` | Opcional, escenarios válidos dentro de límites. `commonBias` suma el mismo error a los tres cálculos. |
| `stepNeptun(state, dt)` | `dt` en segundos, finito y entre 0 y 60. Avanza solo `enmarcha`, en subpasos de hasta 0,05 s. |
| `setMode(state, 'auto' / 'manual')` | Cambia el método de mando sin reanudar una pausa. Volver a auto sin voto válido pausa inmediatamente. |
| `setChannelFault(state, index, enabled)` | Activa o retira un sesgo fijo por canal. `index` entero 0, 1 o 2; `enabled` booleano. |
| `commandNeptun(state, 'approach')` | Arranca o reanuda. Auto usa regulación didáctica votada; manual aplica aceleración positiva sostenida. |
| `commandNeptun(state, 'brake')` | Arranca el frenado; al detenerse pausa sin invertir la velocidad. En manual no necesita mayoría. |
| `commandNeptun(state, 'hold')` | Pausa del simulador: conserva distancia, velocidad y reloj hasta reanudar. Rótulo de UI: «Pausa». |
| `commandNeptun(state, 'reset')` | Restablece el escenario estándar completo, incluidas averías, sesgo común, modo y reloj. |
| `voteNeptunValues([a,b,c], tolerance?)` | Exportación auxiliar para pruebas. Vota resultados escalares, sin consultar banderas de fallo. |
| `NEPTUN_LIMITS` | Constantes congeladas para que la UI no duplique los umbrales. |

Los errores de entrada lanzan `TypeError` o `RangeError`; no se corrigen silenciosamente. Un intervalo de animación mayor de 60 s debe dividirse antes de llamar al modelo. Para un reloj de simulación predecible conviene usar un acumulador con pasos fijos de 0,05 s y pausar cuando la pestaña queda oculta. Estos son consejos de integración, no se incluye ningún temporizador.

### Campos que debe consumir la UI

| Campo | Significado |
|---|---|
| `educational`, `model`, `version` | Identificación explícita del modelo educativo y su versión. |
| `status` | `pausado`, `enmarcha`, `acoplado` o `abortado`. |
| `mode`, `method` | `auto` / `manual`; intención `hold` / `approach` / `brake`. El método se conserva al detenerse para mostrar qué estaba haciendo. |
| `distance`, `velocity`, `elapsed` | Metros, m/s y segundos de tiempo simulado efectivamente transcurrido. |
| `channels[i].values` | Copias didácticas de distancia y velocidad, y el cálculo de aceleración del canal. El fallo afecta al resultado de aceleración, no a un sensor inventado. |
| `channels[i].value`, `.bias` | Aceleración calculada y sesgo inyectado en m/s². |
| `channels[i].faultEnabled` | Estado del inyector de escenario; no es diagnóstico del votador. |
| `channels[i].voted`, `.excluded` | Pertenencia o no a la selección actual. Sin voto válido todos quedan no seleccionados; eso no diagnostica tres fallos. |
| `vote.valid`, `.members`, `.excluded`, `.count` | Validez y canales de la mayoría. Los índices son base cero. |
| `vote.value`, `.spread`, `.reason` | Promedio seleccionado, dispersión total y razón: `unanimous`, `two-agree`, `no-majority` o `ambiguous-majority`. Sin mayoría, `value` es `null`. |
| `result.value`, `.applied`, `.source` | Valor votado, aceleración aplicada y origen `vote`, `manual` o `none`. No sustituir `null` por cero como si hubiera voto. |
| `autoBlocked`, `supervisionRequired` | Sin mayoría válida. En manual sigue siendo visible la necesidad de supervisión, aunque el usuario puede mover el escenario. |
| `stoppingDistance`, `margin` | Distancia de frenado ideal y margen en metros. `margin < 0` muestra un aviso. |
| `impactVelocity`, `abortReason` | Velocidad previa al contacto y causa de aborto: `impact-speed`, `distance-limit` o `velocity-limit`. |
| `warnings` | Códigos para traducir; no incluyen cadenas históricas del panel. |

### Estados y votación

`hold` o el inicio llevan a `pausado`. Un comando de aproximación o frenado lleva a `enmarcha` si el modo lo permite. En auto sin mayoría, la máquina educativa queda pausada; no pasa silenciosamente a manual. Reparar canales o seleccionar manual tampoco reanuda el tiempo sin un nuevo comando.

Un contacto a velocidad absoluta de hasta 0,2 m/s termina en `acoplado`. El contacto más rápido termina en `abortado`. Salir de distancia o velocidad permitidas también aborta. Estos dos estados son terminales para la dinámica; solo `reset` inicia otro escenario. Cambiar modo o fallos no revive el movimiento.

Los fallos inyectados suman +0,40, −0,40 y +0,55 m/s² a los canales 1, 2 y 3, respectivamente. Son valores **inventados** y distintos para que cualquier pareja de fallos del laboratorio pierda mayoría. Con una sola inyección, los otros dos coinciden y se excluye el canal desviado. Con dos inyecciones distintas, auto se detiene y exige supervisión manual.

La coincidencia usa una tolerancia educativa de 0,005 m/s². Si los tres están dentro de esa dispersión, votan los tres. Si coincide una única pareja, vota esa pareja. Si A coincide con B y B con C, pero A no coincide con C, el votador rechaza la ambigüedad en vez de inventar una mayoría. La selección se vuelve a calcular cada vez; la exclusión no queda enclavada después de quitar el fallo.

Dos canales que produzcan el mismo resultado incorrecto **sí pueden ganar una votación 2 de 3**. Las inyecciones independientes de este laboratorio no representan todos los fallos posibles. El escenario `createNeptunState({distance:20, velocity:0.68, commonBias:0.1})` conserva unanimidad y altera el resultado; la suite lo comprueba. El votador nunca utiliza `faultEnabled` para elegir el canal correcto.

### Física educativa y umbrales

Se integra `d_nueva = d − v·dt − ½a·dt²` y `v_nueva = v + a·dt`. Una aceleración positiva aumenta el acercamiento. El margen es `d − max(v,0)² / (2·0.25)`. Cuando la nave se separa, ese término de distancia de frenado de cierre vale cero. El margen describe el modelo ideal y no certifica un acoplamiento seguro.

En auto, `approach` usa velocidad objetivo `min(3, 0.08 + 0.03·d)` y aceleración `clamp(0.6·(objetivo − v), −0.25, 0.25)`. En manual, `approach` aplica +0,25 m/s² continuamente; el usuario debe frenar. `brake` contrarresta la velocidad con hasta 0,25 m/s². La salida votada se conserva antes de saturar el actuador, de modo que un sesgo no quede oculto por el recorte.

La distancia permitida es de 0 a 5.000 m; la velocidad, de −5 a +10 m/s. El contacto se calcula dentro del subpaso y conserva la velocidad de impacto. Si se rebasa otro límite, el modelo aborta y acota sus campos en ese subpaso; no pretende localizar esos eventos con precisión de vuelo.

Todos los números de esta sección son decisiones del prototipo. No hay mecánica orbital, masa variable, combustible, actitud, radar Igla, latencias, ruido de sensores, telemetría, secuencia real de acoplamiento ni control de propulsores. `hold` y la pausa por falta de mayoría congelan el escenario, incluida la inercia: son funciones de un simulador de aprendizaje, no maniobras físicas.

## Pruebas y ejecución

```sh
cd laboratorio-espacial
node --test tests/neptun.test.js
# Alternativa: npm test
```

Resultado comprobado con Node.js 22.23.4: **32 pruebas aprobadas, 0 fallos**, el 11 de diciembre de 2026.

La suite cubre las tres exclusiones individuales, las tres combinaciones de dos sesgos, tres sesgos, coincidencia ambigua, error común, recuperación, mando manual sin voto, pausa, reinicio y pureza con estado congelado. Comprueba aproximación nominal hasta contacto, frenado analítico sin invertir velocidad, contacto lento y rápido, distancia de frenado, estados terminales y límites. También recorre las ocho combinaciones de fallos en ambos modos.

## Referencia visual y derechos

La figura 2 alojada por MIT se consultó solo como referencia interna de estructura; la fotografía no forma parte de este paquete. URL directa: [JPEG de la figura 2](https://web.mit.edu/slava/space/images/ess-tiap5-2.jpg). Atribución descriptiva: «Yurii Tiapchenko, Information Display Systems for the MIR Space Station and the Soyuz Transport Ship, figura 2; traducción de Slava Gerovitch; sitio Computing in the Soviet Space Program, MIT». La página indica actualización del 8 de noviembre de 2004. [1]

La fuente no declara una licencia de reutilización de esa fotografía ni identifica en el pie un fotógrafo. No se presume dominio público por estar alojada en MIT. La copia no debe incorporarse al sitio público, sus recursos de producción o una distribución con licencia libre sin resolver sus derechos. El material NASA se consulta como fuente textual; no se ha reutilizado una imagen NASA. El código original del módulo se distribuye bajo GPL-2.0-or-later; esto no concede derechos sobre la fotografía de referencia.

Consulta acotada: una búsqueda web, tres documentos externos y la imagen de la figura 2. No se abrieron fuentes sobre variantes modernas ni se delegó trabajo. La investigación local se leyó sin modificarla.

## Referencias

[1]: https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm "Yurii Tiapchenko — Information Display Systems for the MIR Space Station and the Soyuz Transport Ship — traducción de Slava Gerovitch, actualización de 2004"
[2]: https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part1.pdf "David S. F. Portree — Mir Hardware Heritage, NASA RP-1357, Part 1: Soyuz — 1995, secciones 1.12.2 y 1.12.3.2"
[3]: https://www.computer-museum.ru/histussr/13-3.htm "V. I. Shteinberg y V. V. Chesnokov — БЦВМ Аргон-16 — Russian Virtual Computer Museum, sin fecha editorial visible"
