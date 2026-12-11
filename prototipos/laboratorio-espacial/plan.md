# Laboratorio espacial de computo.org

El encargo actual autoriza desarrollar el prototipo del DSKY de Apollo 11, con interfaz 2D y tutorial integrado, y diseñar el panel Neptun con un modelo educativo. Se conserva intacto el portal en `sitio/`, sus capítulos y su generador. El prototipo es un módulo independiente en `prototipos/laboratorio-espacial/`. No se publica.

## Arquitectura funcional

La aplicación funciona en el navegador con HTML, CSS y módulos JavaScript; no necesita cuenta, servidor de aplicación ni base de datos. Una capa de instrumentos presenta controles y pantallas. Un controlador organiza estados, tutorial, pausa, reinicio y bitácora. La CPU emulada de Virtual AGC se entrega compilada a WebAssembly con Luminary099 verificado. Sus pruebas V35E y V37E00E se ejecutan sobre la misma CPU y el decoder utilizados por la UI. La dinámica de vuelo docente permanece separada: no se anunciará un alunizaje gobernado por Luminary sin un bucle de sensores y actuadores comprobado.

El entorno de vuelo docente resuelve una aproximación lunar 2D simplificada con posición, velocidad, gravedad, masa, combustible, empuje y orientación. Permite practicar descenso y freno y conserva resultados de aterrizaje suave o impacto. Explica las magnitudes y los límites. No representa una reconstrucción numérica de la trayectoria de Apollo 11.

Neptun utiliza una recreación visual basada en documentación de Soyuz-T y un modelo docente de aproximación y votación 2 de 3. Los controles añadidos para aprender se identifican como didácticos. No se ejecuta software original Argon-16.

## Diseño

La interfaz combina la identidad crema, verde y tinta de computo.org con instrumentos de metal gris, teclas negras y cifras electroluminiscentes. El DSKY mantiene la distribución histórica de campos y teclas. Las ayudas en español rodean al panel, sin sustituir sus rótulos originales. Roberto acompaña el tutorial, no ocupa las pantallas de vuelo. Tipografía editorial serif para títulos y sans serif para controles; cifras monoespaciadas o segmentos en instrumentos.

El espacio de trabajo se organiza en tutorial lateral, instrumento central y telemetría lateral. En pantallas pequeñas se apilan con el instrumento antes de la telemetría; los controles siguen siendo táctiles. La señal de foco y el paso de tutorial se marcan en verde; las alarmas en ámbar. Movimiento reducido y pausa evitan depender de animaciones para entender el sistema.

## Estructura

`index.html` contiene la interfaz accesible. `src/app.js` conecta instrumentos, motores y tutorial. `src/dsky.js` decodifica los canales de pantalla de la CPU. `src/flight.js` contiene la dinámica docente. `src/neptun-model.js` contiene el modelo educativo soviético. `src/tutorial.js` contiene pasos y criterios de progreso. `vendor/agc/` contiene la emulación, imagen de memoria y licencias; `vendor/agc-source/` conserva la fuente correspondiente y `vendor/build-agc.sh` la receta. `tests/` conserva pruebas de los motores y de los comandos reales que se puedan verificar. `README.md` explica uso, integración y límites; los archivos se entregan también como paquete descargable.
