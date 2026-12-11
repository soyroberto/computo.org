# Terminal Linux de computo.org

## Encargo confirmado

Añadir `/linux/` a `lab.computo.org`: terminal verde de 80×24 inspirada en VT100, Linux real mínimo y tutorial en español. La máquina de cada visitante se ejecuta en su navegador, sin acceso de red del invitado ni persistencia. El laboratorio espacial, la URL workers.dev, el dominio personalizado, el portal original y el DNS se conservan.

## Arquitectura

HTML/CSS y módulos ES, con xterm.js 6.0.0 como terminal y v86 0.5.494 como computadora x86 de 32 bits en WebAssembly. Una imagen Linux mínima con BusyBox arranca mediante bzImage y consola serie. El teclado de xterm alimenta el UART emulado; los bytes de Linux se muestran en xterm. No se inventan salidas de comandos. El invitado no lleva adaptador de red, proxy ni acceso al servidor. No se usan localStorage, IndexedDB, service worker, discos persistentes ni snapshots entre visitas. Reiniciar o recargar devuelve el estado inicial.

El emulador debe aislarse en un Web Worker de navegador si la API lo permite; el anfitrión conserva tutorial y controles. Se verifican kernel e imagen antes de arrancar. El módulo sirve todas sus dependencias desde el mismo origen, sin CDN o fuentes remotas. Se conserva procedencia, versiones, licencias y fuentes de los componentes redistribuidos.

## Diseño

La identidad crema y tinta de computo.org se conserva fuera del terminal. El instrumento usa carcasa gris oscura, contornos marcados y pantalla negra con fósforo verde; no se presenta como electrónica DEC original. Títulos serif locales, controles sans serif y terminal monoespaciado. Un área principal contiene pantalla, estado, arranque/reinicio y teclas auxiliares; el tutorial lateral propone ejercicios cortos. El texto se mantiene legible sin efectos de parpadeo ni filtros pesados. En móvil se apila el tutorial y se mantiene la cuadrícula de 80×24 con tamaño adaptable y desplazamiento horizontal si es necesario.

## Estructura y publicación

`index.html` y `src/styles.css` forman la página. `src/app.js` conecta xterm, estado, teclado y tutorial. `src/machine.js` o worker define el contrato del emulador. `src/tutorial.js` conserva lecciones y progreso en memoria. `vendor/` contiene v86, xterm, BIOS e imagen Linux verificadas, con avisos. `tests/` cubre lógica y una prueba de arranque y comandos reales. `README.md` documenta uso, límites y procedencia.

La publicación externa empaqueta la raíz espacial sin cambiarla y añade `linux/` con este módulo. El manifiesto de Cloudflare siempre incluye los archivos antiguos y nuevos para evitar perder el laboratorio espacial. Se actualiza solo el asset set del Worker existente, sin alterar dominios, DNS, bindings, plan ni ruta global. El build de publicación Manus permanece apuntando a `sitio/`; no se publica ese portal.
