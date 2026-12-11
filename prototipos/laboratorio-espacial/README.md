# Laboratorio espacial de computo.org

El DSKY ejecuta una CPU histórica real: Virtual AGC, compilada a WebAssembly, con Luminary099 del módulo lunar de Apollo 11. El teclado y las pantallas se conectan a sus canales de entrada y salida. El descenso lunar y el ejercicio de Neptun usan modelos educativos independientes.

Prototipo 0.1.0 · 11 de diciembre de 2026. El portal y los capítulos anteriores permanecen en `sitio/`, fuera de este módulo. Este trabajo no se ha publicado ni conectado al dominio computo.org.

## Abrir el prototipo

Descomprime el paquete y abre una terminal dentro de `laboratorio-espacial`. Necesitas Python 3 para servir los archivos; no hay dependencias que instalar.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Abre **http://localhost:3000**. Para detener el servidor, pulsa `Ctrl+C` en la terminal. Si el puerto está ocupado, puedes usar otro puerto libre.

No abras `index.html` con doble clic: los módulos ES y la carga del binario necesitan HTTP. La comprobación de la imagen histórica usa Web Crypto; en un alojamiento remoto se necesita HTTPS. Durante esta entrega, la pestaña **Preview / Vista previa** de Manus sirve directamente el laboratorio.

La ejecución no necesita cuentas, API keys, backend ni base de datos. CPU, ROM, ilustración y código están incluidos. La hoja de estilo consulta Google Fonts cuando hay conexión; sin ella utiliza las tipografías locales de reserva.

## Primer recorrido por Apollo

Selecciona **Apollo 11 → CPU histórica**. Espera la etiqueta «CPU REAL · LUMINARY 099». Se ejecutan tres segundos de arranque antes de habilitar el motor. El tutorial con Roberto muestra qué pulsar y explica el resultado fuera del instrumento.

1. Pulsa **VERB → 3 → 5 → ENTR**. Luminary ejecuta su prueba de indicadores. Los ochos proceden de la CPU, no de una animación que sustituya el comando.
2. Deja terminar la prueba. Pulsa **VERB → 3 → 7 → ENTR → 0 → 0 → ENTR** para seleccionar el programa de espera P00.
3. Abre **Vuelo docente** para practicar empuje y orientación. Activa **Asistencia docente** y pulsa **Iniciar descenso**. Después prueba sin asistencia y compara la velocidad de contacto.

Puedes avanzar el tutorial para leer sin completar una acción. El mensaje verde aparece cuando se realiza el paso; para V35 y P00 se comprueba también el estado mostrado. Los botones Anterior y Repetir permiten volver a practicar.

**Pausar CPU** conserva el estado de ejecución. **Reiniciar CPU** hace un arranque frío y vuelve a ejecutar el inicio. La tecla histórica **RSET** restablece alarmas según el hardware y el programa; no equivale a reiniciar toda la CPU. La CPU queda detenida mientras se usa otra misión o un modo docente. El cambio de modo cancela las teclas aún en cola.

| Tecla física | Entrada DSKY |
|---|---|
| V / N | VERB / NOUN |
| 0–9, +, − | Cifras y signo |
| Enter | ENTR |
| C o Retroceso | CLR |
| R | RSET |
| K | KEY REL |
| P | PRO |

Tab y Enter permiten recorrer y activar los botones. La cola separa las pulsaciones por 150 ms de tiempo de CPU, incluso si se teclea deprisa. PRO utiliza su línea propia y permanece activo durante 100 ms simulados.

**Práctica de teclado** es una alternativa explícitamente docente. Reproduce V35 y V37 para aprender si no se puede cargar WebAssembly. No es un emulador ni admite todo el repertorio de Luminary.

## Qué hace el vuelo docente

El modelo lunar integra movimiento lateral y vertical, gravedad, masa, combustible, empuje e inclinación. Empieza a 120 m de altura. La gravedad adoptada es 1,62 m/s². La asistencia es un regulador propio; los umbrales de contacto son decisiones educativas.

El ejercicio termina con contacto suave si las velocidades vertical y horizontal no superan 2 m/s en valor absoluto y la inclinación no supera 12°. En otro caso muestra impacto. Empuje, combustible y condiciones iniciales son parámetros del prototipo, no una reconstrucción de Eagle.

En este modo, los registros muestran velocidad lateral, velocidad vertical y altura en unidades SI redondeadas. La referencia visual P66 no significa que se esté ejecutando ese programa. Al volver al modo histórico, reaparecen los datos conservados de la CPU real.

## Recorrido por Neptun

Selecciona **Soyuz T-2**. La parte superior es un esquema de distribución de Neptun de Soyuz-T. Conserva agrupaciones e instrumento circular basados en documentación. Los controles educativos están debajo. Los rótulos rusos del ejercicio son traducciones editoriales acompañadas de español, no inscripciones copiadas de una fotografía.

El escenario empieza a 1.000 m y 1 m/s de acercamiento, en pausa. Selecciona Automático e inicia la aproximación. Los canales A, B y C calculan una aceleración; el votador compara resultados sin consultar qué inyector de fallo está activado.

Activa **Sesgo A**: B y C siguen coincidiendo y A queda fuera de la selección. Activa también **Sesgo B**: desaparece la mayoría. El ejercicio pausa el tiempo. Selecciona **Manual** y pulsa **Frenar** para reanudar bajo mando manual hasta velocidad cero. Reiniciar restablece todo el escenario.

La pantalla distingue el valor votado de la aceleración aplicada. La velocidad positiva significa acercamiento. El margen de frenado es la distancia restante menos la distancia ideal necesaria para frenar. Tres cálculos redundantes no representan tres motores.

La pausa congela también la inercia: es una función del simulador, no una maniobra física. La votación 2 de 3 puede tolerar una discrepancia aislada, pero no protege frente a un error compartido. No se ejecuta software original de Argon-16, ni se reproduce la causa del incidente de aproximación de T-2. El [diseño de Neptun](docs/neptun-diseno.md) explica fuentes, algoritmo y límites.

## Cómo integrar el AGC con un alunizaje

El lazo necesario es:

```text
Dinámica de la nave → sensores y electrónica → AGC/Luminary
        ↑                                      ↓
        └──────── motores y actuadores ←───────┘
```

El DSKY es una interfaz, no un modelo de nave. Pasar una altura de JavaScript a una cifra de su pantalla no alimenta correctamente el programa histórico. Cada periférico necesita su interfaz eléctrica, su escala y su temporización.

| Enlace | Ya disponible | Trabajo para cerrar el vuelo |
|---|---|---|
| Teclado y DSKY | Entrada 015, PRO 032 y salidas 010/011/0163; cifras, signos, luces y parpadeo | Más secuencias operativas contrastadas con las listas LM |
| IMU / CDU | API de incrementos de contadores y salidas de servo | Actitud, gimbals, cuantización de ángulos y realimentación |
| Acelerómetros PIPA | Incrementos positivos y negativos de contadores | Integrar fuerza específica en ejes de plataforma y convertirla en pulsos |
| Radar lunar y de encuentro | Solicitudes de radar y entrada de una palabra | Geometría, selección, escalas, validez, ruido y latencias |
| Motor y RCS | Callback de las salidas de CPU | Decodificar las señales LM y modelar servos, empuje, consumo y dinámica |
| Inicio de misión | Arranque frío del programa | Pad load validado, época, vector de estado, masa y orientación coherentes |

La implementación siguiente debe comenzar con un reloj de simulación único. En cada intervalo físico fijo, hay que generar los pulsos de sensores y los discretos correspondientes. Después se ejecutan los ciclos AGC previstos y se recogen las órdenes de salida con sus marcas de tiempo. Los actuadores convierten esas órdenes en fuerzas y momentos para el próximo intervalo.

Los incrementos conservan sus residuos de cuantización entre pasos. Los bits activos bajos y los cambios de banco deben respetarse. No se escriben directamente ángulos o aceleraciones en contadores como si fueran números decimales de una interfaz moderna.

Antes de ensayar el descenso completo se validan sensores y actuadores por separado. Después se preparan condiciones iniciales y secuencias P63/P64/P66 documentadas. La aceptación del lazo exige contrastar tiempos, transiciones y telemetría, no solo ver un módulo que llega al suelo.

El [documento técnico del AGC](docs/agc-emulacion.md) incluye la API y los puertos concretos que expone este motor. [NASSP](https://github.com/orbiternassp/NASSP) es una referencia de integración completa con sistemas de nave; no es una dependencia del prototipo.

## Código, pruebas y compilación

```text
index.html                 Entrada del laboratorio
src/app.js                 Controlador, pantallas, tutorial y bitácora
src/dsky.js                Decoder DSKY y práctica docente
src/agc-input.js            Cola de teclas con tiempo de CPU
src/flight.js              Dinámica lunar educativa 2D
src/neptun-model.js         Aproximación educativa y votación triplex
src/tutorial.js             Lecciones y criterios de avance
vendor/agc/                 JS/WASM, Luminary099 y avisos upstream
vendor/agc-source/          Núcleo C, bridge, conversor y ensamblador histórico
vendor/build-agc.sh         Receta reproducible con Emscripten 7.0.5
assets/                    Ilustración de Roberto
tests/                     Pruebas persistentes Node
docs/                      Diseño, integración y evidencia de pruebas
```

Con Node.js 22 o posterior:

```sh
npm test
```

La entrega supera **48 pruebas**. Incluyen V35E y V37E00E en el mismo motor JS/WASM utilizado por la UI. Cubren signos y luces, la línea PRO, dinámica lunar, estados Neptun, discrepancias, recuperación y errores comunes. La evidencia está en `docs/evidence/pruebas-integradas.txt`.

Se verificaron por HTTP los módulos, la ROM, WASM y el manifiesto de rutas. Esta primera entrega no incluye una validación visual o de interacción en navegador. Las pruebas de CPU y lógica se ejecutaron en Node; no son una certificación de navegación espacial ni una batería exhaustiva de instrucciones AGC.

No hace falta recompilar para usar el prototipo. Para reconstruir la CPU, instala Emscripten 7.0.5, activa su entorno y ejecuta:

```sh
bash vendor/build-agc.sh
npm test
```

Luminary099 tiene 73.728 bytes. Su SHA-256 es `1f5326e038de5b741b2f27b01ec949dbd688cf1906994e997402587c8628f40e`. El adaptador comprueba su identidad antes de arrancar. El upstream usado es el commit `64b069088ee842b1852b6530ef4ce2d6e7e21cd4` de Virtual AGC.

## Licencias y fuentes

El código del módulo y la integración se distribuyen bajo **GPL-2.0-or-later**, compatible con Virtual AGC. Se incluyen el texto íntegro de licencia y la fuente correspondiente. Conservar avisos y facilitar las fuentes al redistribuir el software es parte de esa licencia. Consulta [NOTICE.md](NOTICE.md) y los avisos del proveedor antes de incorporarlo a otro producto.

La ilustración de Roberto es un recurso preparado para este proyecto a partir de la referencia del usuario; no se concede una licencia separada sobre el personaje. No se distribuyen fotografías de museos o del panel Neptun ni recursos copiados de computerhistory.org.

Fuentes técnicas principales: [Virtual AGC](https://www.ibiblio.org/apollo/), [Luminary099](https://github.com/virtualagc/virtualagc/tree/64b069088ee842b1852b6530ef4ce2d6e7e21cd4/Luminary099), [R-700 del MIT](https://www.ibiblio.org/apollo/Documents/R-700.pdf), [Tiapchenko sobre Neptun](https://web.mit.edu/slava/space/essays/essay-tiapchenko5.htm) y [Mir Hardware Heritage de NASA](https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part1.pdf). Los anexos documentan las referencias y sus límites de reutilización.
