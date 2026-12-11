# Virtual AGC + Luminary099 para computo.org

**Estado: CPU real compilada a WebAssembly y probada en Node.** No hay intérprete AGC inventado, respuestas de verbos preprogramadas ni sustitución por Colossus249. No se ha implementado un alunizaje ni un lazo cerrado de vuelo. Esta nota documenta el subsistema AGC; la UI y las pruebas de integración están en el módulo entregado.

## Archivos e integración inmediata

El paquete ya contiene los artefactos de **`vendor/agc/`**; para otra integración hay que copiar todo su contenido a un directorio público equivalente, manteniendo juntos `adapter.js`, `virtual-agc.js`, `virtual-agc.wasm`, `Luminary099.bin`, `LICENSE` y `UPSTREAM-LICENSE.txt`. El directorio `vendor/agc/` pesa aproximadamente 204 KB. El SDK y el checkout `upstream/` no son necesarios en producción.

```js
import { createAGC, KEY_CODES, DIGIT_FROM_CODE } from '../vendor/agc/adapter.js';

const agc = await createAGC({
  onChannel(channel, value, timing) {
    // Números JS; los canales históricos se expresan en octal.
    // Consumir TODAS las escrituras: 010 es un multiplexor con latches.
    if (channel === 0o10 || channel === 0o11 || channel === 0o163) {
      dsky.acceptChannel(channel, value);
    }
  },
});
agc.advance(3000); // arranque ejecutado realmente, no mostrar una pantalla inventada
// Una tecla humana por vez: no lanzar V35E de forma síncrona sin avance intermedio.
for (const key of ['VERB', '3', '5', 'ENTR']) {
  agc.key(key);
  agc.advance(150);
}
// En una UI, advance() normalmente se llama cada frame (~20 ms),
// y cada botón solo llama key(). PRO requiere down/up separados:
agc.pro(true);  // pointerdown
agc.advance(100);
agc.pro(false); // pointerup / pointercancel
```

Usar HTTPS o localhost: se verifica SHA-256 con Web Crypto. Un `file://` en navegador no es una forma de servir los módulos. Node 22 funciona sin servidor. Un servidor estático debe servir WASM correctamente; la API carga sus bytes sin depender de instantiateStreaming ni de aislamiento COOP/COEP. No requiere sockets, backend, credenciales ni conexión externa durante la ejecución.

**Bundlers:** los assets se resuelven con `new URL(..., import.meta.url)`. Si el bundler no copia `.bin`, pasar URLs públicas explícitas: `createAGC({onChannel, ropeURL:'/vendor/agc/Luminary099.bin', wasmURL:'/vendor/agc/virtual-agc.wasm'})`. La importación ES de `virtual-agc.js` debe seguir disponible. No renombrar o sustituir el rope sin actualizar y justificar su identidad verificada.

### Contrato API

`await createAGC({onChannel, ropeURL?, wasmURL?})` crea un módulo WASM y una CPU independientes. El callback es **`onChannel(channel, value, {cycle, milliseconds})`**, tres argumentos; no un objeto único. Todos los valores son números, sin conversión a strings octales. No llamar `advance()` o `reset()` desde el callback.

| Método | Semántica |
|---|---|
| `key(code)` | Nombre como `VERB`, `NOUN`, `ENTR`, `RSET`, `KEYREL`, `+`, `-`, `CLR`, o código numérico de 5 bits. Escribe canal 015 y solicita KEYRUPT1. No avanza el reloj. |
| `pro(pressed)` | Cambia únicamente bit 14 del canal 032, activo bajo; conserva los demás bits. No es una tecla del canal 015. |
| `advance(milliseconds)` | Ejecución síncrona determinista, acumulación fraccional y 1024000/12 MCT por segundo. Unidades milisegundos; máximo 60000 por llamada. Devuelve estado. Drena eventos cada 4096 MCT. |
| `reset()` | Arranque frío, RAM a cero, PC 04000 y recarga del rope; no equivale al botón RSET. Devuelve estado. |
| `readMemory(address)` | RAM física lineal 0000–03777 octal, incluyendo registros. No es el espacio lógico con bank switching. Conserva los 16 bits de registros centrales. |
| `readFixed(bank, offset)` | ROM por banco 00–43 y offset 0000–1777 octal, sin ambigüedad del bank switching. |
| `writeChannel(channel,value)` | Entrada de periférico mediante WriteIO oficial; palabra de 15 bits. No fuerza una salida CPU ni llama al callback. También implementa UPRUPT en 0173 y RHC en 0166–0170. |
| `readChannel(channel)` | Lectura del buffer de entrada de yaAGC, no historial de todas las salidas. |
| `getState()` | Identidad del rope, ciclos, tiempo, registros, flags, 16 latches de canal 010, canal 011, radarRequests y droppedEvents. No es un decoder DSKY completo. |
| `incrementCounter(counter,type=0)` | Secuencia no programada, encolada, que consume un MCT: PINC=0, PCDU=1, MINC=2, MCDU=3, DINC=4, SHINC=5, SHANC=6. Validar combinación contador/tipo antes de simular sensores. |
| `setRadarData(value)` | Prepara una palabra sin unidades físicas para el próximo RequestRadarData. No simula radar, adquisición, escalado ni geometría. |

**Importante sobre canal 0163:** es una salida sintética del periférico DSKY de Virtual AGC, no hardware Apollo. Consumir su callback para flash, RESTART y STBY. `readChannel(0o163)` y el campo `getState().channel163` reflejan el buffer InputChannel, no el latch interno DskyChannel163; no usarlos como fuente autoritativa de estas luces. La UI debe guardar la última salida 0163 recibida.

`advance` puede bloquear el hilo si se piden muchos segundos de golpe. Para una UI fluida usar pasos cortos o colocar este adapter en un Worker. No hay bucle de reloj oculto ni timers JS dentro del adapter. Dos teclas enviadas sin avance intermedio pueden sobreescribir el latch físico de entrada antes de que la CPU lo atienda; espaciar eventos humanos, no pegar una cadena como si fuera un parser de comandos.

## Mapeo DSKY

En esta sección **canales, máscaras y códigos son octales**, excepto el número de fila decimal indicado.

### Teclado, canal 015

| Tecla | Código octal | Valor decimal JS |
|---|---|---|
| 0 | 20 | 16 |
| 1–7 | 01–07 | 1–7 |
| 8 | 10 | 8 |
| 9 | 11 | 9 |
| VERB | 21 | 17 |
| NOUN | 37 | 31 |
| + | 32 | 26 |
| − | 33 | 27 |
| CLR | 36 | 30 |
| KEY REL | 31 | 25 |
| ENTR | 34 | 28 |
| RSET | 22 | 18 |

PRO: canal **032**, máscara **020000** (bit 14 contando desde 1); pulsado = bit 0, liberado = bit 1. La entrada inicial es 077777. `pro()` preserva todos los demás bits. RSET apaga además el flip-flop RESTART mediante su línea física y envía el código al software; no resetea la CPU.

### Salida multiplexada canal 010

`row = (value >> 11) & 15`, `sign = (value >> 10) & 1`, `left = (value >> 5) & 31`, `right = value & 31`. Guardar cada fila; una escritura nueva no reemplaza el resto del panel.

| Fila decimal | Dígito izquierdo / derecho |
|---|---|
| 11 | PROG decenas / unidades |
| 10 | VERB decenas / unidades |
| 9 | NOUN decenas / unidades |
| 8 | ignorar / R1 dígito 1 |
| 7 | R1 dígitos 2 / 3; sign es + de R1 |
| 6 | R1 dígitos 4 / 5; sign es − de R1 |
| 5 | R2 dígitos 1 / 2; sign es + de R2 |
| 4 | R2 dígitos 3 / 4; sign es − de R2 |
| 3 | R2 dígito 5 / R3 dígito 1 |
| 2 | R3 dígitos 2 / 3; sign es + de R3 |
| 1 | R3 dígitos 4 / 5; sign es − de R3 |
| 12 | Relés de anunciadores, no dígitos |

Si ambos signos están activos, el decoder de yaDSKY2 da prioridad a +. Códigos de dígitos: **blanco=00, 0=25, 1=03, 2=31, 3=33, 4=17, 5=36, 6=34, 7=23, 8=35, 9=37**. No confundir con los códigos de teclado. Se exportan `DIGIT_CODES` y `DIGIT_FROM_CODE`.

Fila 12 (selector `value & 074000 === 060000`): NO ATT=000010; GIMBAL LOCK=000040; PROG=000400; TRACKER=000200; ALT=000020; VEL=000004. Los bits 000001 y 000002 son PRIO DISP/NO DAP en el mapeo genérico, no necesariamente rótulos del panel LM elegido.

### Canal 011 y canal sintético 0163

011: COMP ACTY=000002, UPLINK ACTY=000004, TEMP=000010, KEY REL=000020, solicitud flash VERB/NOUN=000040, OPR ERR=000100. El bit 001000 en una escritura resetea RESTART, no es directamente su lámpara.

0163 ya aplica temporización hardware: AGC WARN=000001, TEMP=000010, KEY REL=000020, fase flash V/N=000040, OPR ERR=000100, RESTART=000200, STBY=000400 y EL OFF=001000. Para flash V/N esconder temporalmente esos cuatro dígitos sin borrar los latches 010. Para EL OFF apagar electroluminiscencia sin destruir estado.

## Procedencia y comprobación del binario

Repositorio: https://github.com/virtualagc/virtualagc

Commit fijado: **64b069088ee842b1852b6530ef4ce2d6e7e21cd4**.

Fuentes históricas: `Luminary099/Luminary099.binsource`, conversión con `Tools/oct2bin.c` oficial y `Tools/utils.c`. También se ensambló `Luminary099/MAIN.agc` y sus includes mediante yaYUL oficial: **el resultado es idéntico byte a byte al binario transcrito**. Los **36 bancos** validaron su checksum; estos checksums no son por sí solos prueba absoluta de transcripción perfecta.

Rope `vendor/agc/Luminary099.bin`: **73728 bytes**; SHA-256:

```text
1f5326e038de5b741b2f27b01ec949dbd688cf1906994e997402587c8628f40e
```

El adapter verifica tamaño y hash antes de arrancar. `MAIN.agc` identifica Luminary 1A revisión 099 como software del AGC del LM para Apollo 11, transcrito de la copia del MIT Museum; el sello del listado es 14 julio 1969, fecha de impresión, no necesariamente de revisión. No es una reconstrucción desde código de Apollo 9. Moonjs se consultó como demostración de viabilidad, pero declara explícitamente Colossus249 del CM de Apollo 9 y **no se reutilizó su CPU compilada ni su rope**.

Referencias:

- Proyecto y licencia: https://www.ibiblio.org/apollo/
- CPU y alcance: https://www.ibiblio.org/apollo/yaAGC.html
- Historia/identidad: https://github.com/virtualagc/virtualagc/blob/64b069088ee842b1852b6530ef4ce2d6e7e21cd4/Luminary099/MAIN.agc
- Puerto consultado, no reutilizado: https://svtsim.com/moonjs/agc.html
- Canales/teclas/decoder contrastados con `upstream/yaAGC/SocketAPI.c`, `upstream/yaDSKY2/yaDSKY2.cpp` y `source/yaAGC/agc_engine.h`.

## Build reproducible y fuente correspondiente

Emscripten **7.0.5**, sin cambios al intérprete CPU `agc_engine.c`, `agc_engine.h`, `agc_engine_init.c` y `yaAGC.h`. Fuente nueva de integración: `vendor/agc-source/bridge.c`; adapter y harness también son fuente entregada. El bridge implementa los hooks documentados en NullAPI y conserva las funciones indispensables de SocketAPI: **latch de canal 7/superbank**, RHC, KEYRUPT, UPRUPT y PRO. Omitir el latch de superbank impide ejecutar correctamente bancos 040–043; se corrigió durante esta integración sin modificar las instrucciones CPU.

```sh
cd laboratorio-espacial
# El SDK ya está instalado en este árbol. Para otra máquina:
# git clone https://github.com/emscripten-core/emsdk.git emsdk
# ./emsdk/emsdk install 7.0.5
# ./emsdk/emsdk activate 7.0.5
bash vendor/build-agc.sh
npm test
```

El build convierte el binsource local, compila el núcleo C con `-O3`, exporta el puente como ES module + WASM y no incluye CLI, red, reglas debug-dsky ni el simulador de vuelo. La memoria FS de Emscripten recibe el rope validado desde JS. `vendor/agc-source/Luminary099/` conserva todo el ensamblador de vuelo y el binsource; `vendor/agc-source/Tools/` conserva el conversor y `vendor/agc-source/yaAGC/` el núcleo compilado y los templates de referencia.

Verificación adicional ya realizada:

```sh
gcc -O2 '-DNVER="computo"' upstream/yaYUL/*.c -lm -o upstream/yaYUL/yaYUL
(cd upstream/Luminary099 && ../yaYUL/yaYUL MAIN.agc > ../../evidence/assembly-build.log)
cmp upstream/Luminary099/MAIN.agc.bin browser/Luminary099.bin
```

El checkout `upstream/` es sparse e incluye yaAGC, yaYUL, Tools, Luminary099 y referencias DSKY. Puede recuperarse de nuevo en el commit fijado si no se distribuye. La receta principal no depende de ese checkout: usa la fuente entregada en `vendor/agc-source/`.

## Pruebas y evidencia

Ejecutadas el 11 diciembre 2026 en Linux arm64, **Node v22.23.4 ejecutando los mismos `.js`/`.wasm` entregados**. No se probó el render de una UI ni se abrió un navegador paralelo.

- **PASS V35E:** tras arranque de 3 s, VERB/3/5/ENTR separados 150 ms, Luminary099 produjo PROG=88, VERB=88, NOUN=88 y los tres registros=88888. La prueba espera el llenado asíncrono real de filas del display; no exige que todo cambie en un solo MCT.
- **PASS V37E00E:** ejecución independiente, PROG=00; evidencia en `evidence/v37-test.log`.
- **PASS** PC inicial 04000; hash exacto del rope; PRO activo bajo conservando estado; acumulación fraccional de tiempo; instancias aisladas; reset determinista para la secuencia DSKY; ningún evento perdido.
- V35 generó **18058 eventos**, terminó en **733866 MCT** y produjo exactamente la misma secuencia tras reset. El log de consola muestra una muestra parcial temprana; `v35-test.json` contiene los snapshots completos que satisfacen la aserción de todos los ochos.

Archivos: `evidence/v35-test.log`, `v35-test.json`, `channels-v35.jsonl` (escrituras con canal/valor octales y ciclo CPU), `v37-test.log`, `rope-build.log`, `compiler.txt`, `compile.log`, `build.log`, `SHA256SUMS`, `provenance.txt` y `assembly-build.log`.

**Límites de validación:** prueba funcional real CPU/DSKY, no certificación exhaustiva de la CPU ni validación de navegación. El reset probado corresponde a este uso DSKY; algunos acumuladores estáticos de periféricos dentro del upstream no se ejercitan aquí, por lo que no se afirma reset completo de una futura simulación de IMU/actuadores sin ensayos adicionales. No se ejecutó la batería completa Validation/Aurora ni se verificó vuelo con una traza NASA.

## Sensores, actuadores y qué falta para el lazo de vuelo

Hay puntos de conexión reales, no un modelo físico:

| Puerto | Disponible hoy / trabajo pendiente |
|---|---|
| Canales 030–033 | Entradas discretas mediante writeChannel. Conservar polaridades activas bajas y máscaras. Faltan paneles, modos de IMU/radar y secuencia de configuración LM. |
| CDU X/Y/Z, contadores 032/033/034 | Pulsos `incrementCounter` PCDU/MCDU; requieren modelo de gimbals, resolver ángulos y cuantización/limitación de frecuencia. No introducir ángulos JS directamente como palabras AGC. |
| PIPA X/Y/Z, 037/040/041 | Pulsos PINC/MINC; faltan gravedad/IMU, fuerza específica en ejes de plataforma, escala, integración de residuos y reloj coherente. |
| RHC 0166/0167/0170 | Valores retenidos y capturados en 042/043/044 cuando canal 013 lo pide. Faltan mandos físicos, límites y modo DAP. |
| Radar / RNRAD 046 | Hook RequestRadarData del núcleo, contador de peticiones y palabra preparada con setRadarData. Faltan LR/RR, selector, validez, geometría, latencias, escalado y secuencias de datos. |
| Canales 005/006 | Salidas CPU disponibles en callback para una futura decodificación de RCS. Faltan mapa de jets, empuje, consumo, tiempos y dinámica. |
| Canales 012/013/014 | Discretos de configuración/servos disponibles sin reinterpretación. Faltan electrónica/periféricos y feedback; no asignar significado genérico a cada bit sin la tabla LM. |
| Salidas sintéticas 0174/0175/0176 y 0177 | Pulsos/ráfagas CDU e impulsos de gyro que expone yaAGC. Faltan modelo servo de IMU, integración y cierre de feedback. |
| Contador THRUST 057 y salida 014 | Punto de integración de throttle/servos; falta decodificar la interfaz LM y validar unidades/tiempo antes de accionar DPS/APS. No se simula motor. |
| 034/035 y 0173 | Downlink real por callback y uplink con UPRUPT. Faltan estación de tierra y framing de telemetría a nivel de aplicación. |

Para aterrizaje real faltan estado inicial/pad load histórico validado, estado orbital/actitud/masa, dinámica de seis grados de libertad, gravedad y referencias lunares, IMU y alineación, radar, propulsión DPS/APS/RCS y servos, secuencias de misión y pruebas de validación. **La animación docente o modelo de vuelo del padre no debe presentarse como controlado por el AGC hasta cerrar y verificar esos lazos.**

## Licencia y redistribución

Virtual AGC/yaAGC: **GNU GPL versión 2 o posterior**, copyright Ronald S. Burkey y colaboradores; licencia íntegra en `LICENSE` y `vendor/agc/LICENSE`. Se conservan cabeceras y excepción original para Orbiter donde aparece. El código original de Apollo se considera dominio público por el proyecto; ver `vendor/agc/UPSTREAM-LICENSE.txt` y cabeceras de Luminary.

`vendor/agc-source/bridge.c`, `vendor/agc/adapter.js`, `vendor/build-agc.sh` y `tests/agc.test.js` se entregan **GPL-2.0-or-later**. Distribuir el WASM/JS acompañado de licencia, avisos, receta y fuente correspondiente (`vendor/agc-source/`, adapter y build). No asumir que la UI que importa o enlaza directamente este módulo queda automáticamente exenta de GPL: la página oficial distingue la comunicación entre programas independientes del enlazado/incorporación directa. Revisar el alcance de la obra combinada o solicitar excepción al titular si se pretende una distribución incompatible. Esta entrega no concede una excepción adicional.

## Pruebas del paquete integrado

Ejecutar `npm test` desde la raíz del módulo. `tests/agc.test.js` verifica el motor entregado junto al decoder y la cola de teclado usados por la UI. Las dos muestras de consola de la construcción inicial están en `docs/evidence/`. Las trazas extensas citadas arriba corresponden a la construcción interna, no se necesitan en ejecución ni están todas incluidas en este paquete.
