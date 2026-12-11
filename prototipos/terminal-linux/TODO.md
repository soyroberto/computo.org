# Resultados del módulo Linux

## Versión 0.2.0: navegación y herramientas

- [x] La navegación de `https://lab.computo.org/` muestra un acceso visible a Linux, conserva los tres controles espaciales y permite activación nativa del enlace por Enter sin enviarlo al DSKY. Implementación y captura de escritorio/móvil comprobadas en Preview; la verificación pública queda abajo.
- [x] Linux incorpora `banner` y el mayor conjunto práctico de utilidades BusyBox compatibles con el invitado mínimo: 208 applets, el ejecutable BusyBox y banner independiente original. El catálogo contiene 210 nombres reales, búsqueda, categorías, ayuda y ejemplos en español.
- [x] Se conserva pantalla verde 80×24, tutorial de siete ejercicios, UTF-8, Ctrl+C y reinicio sin persistencia. La prueba v86 real ejecutó banner, cp/mv, awk, sort/uniq, find, tar/gzip, sha256sum y vi, contrastó los 208 applets y comprobó que un nuevo arranque elimina archivos.
- [x] La imagen conserva fuentes, receta, configuración, hashes y licencias. Linux mide 2.105.856 bytes y tiene SHA-256 `517161781d90c9929e592ab7da0479cdd063b42349590b1be71923148306dbc8`. QEMU probó los modos sin NIC y con NE2K en una red aislada; no se usó NAT o relay exterior.
- [x] El ensamblado mantiene los otros 138 archivos espaciales byte a byte, reemplazando sólo HTML y CSS de navegación. El portal original y su build permanecen sin cambios.

## Acceso web educativo confirmado por el usuario

- [x] El acceso está apagado por defecto y sólo se activa al elegir la casilla antes del arranque; con ella apagada no se crea NIC ni adaptador. La elección no se guarda entre visitas. Cambiar modo descarta la sesión y vuelve a la selección.
- [x] El mismo Worker de navegador de producción arrancó Linux con NE2K y descargó un documento GNU real mediante wget, v86 fetch y el módulo de pasarela local, con salida externa HTTPS.
- [x] La pasarela permite sólo GET, valida nombres exactos y redirecciones, excluye credenciales, puertos no estándar y destinos privados, limita 1 MiB y 15 segundos, y entrega HTML como descarga binaria con nosniff y CSP sandbox. Sus 78 pruebas pasaron.
- [x] El transporte admite 60 solicitudes por máquina y dos transferencias completas simultáneas; pruebas de cuerpos pendientes, errores y límite de bytes cubren la liberación del turno.
- [x] La interfaz explica que no hay Internet general, SSH, conexiones entrantes o red local; muestra destinos permitidos, ejemplo wget, cuotas y borrado de archivos descargados.
- [x] Publicar y comprobar por HTTPS la navegación, el catálogo de 210 herramientas, el arranque offline y el acceso educativo en Cloudflare real; conservar workers.dev, dominio, DNS, fuentes completas y sin contratar servicios de pago. Versión `ec59b010-de4c-46cb-9b2a-8fd8b063d7e9`, deployment `c2060bbe-04ad-4022-999c-47420324cb30`: 262 archivos. Verificados 24 hashes públicos, siete partes de fuentes, workers.dev, 404 y rechazo de destinos privados/no permitidos, credenciales y POST. El mismo Worker de navegador descargó GNU mediante la pasarela Cloudflare publicada. 125 pruebas de lógica, terminal, transporte y pasarela aprobaron. Credenciales temporales eliminadas.

## Historial: versión 0.1.0

La primera versión se publicó en `https://lab.computo.org/linux/`, Worker `computo-laboratorio`, versión `2c854d2e-f6fd-435c-ad3b-52783e8191bc`, deployment `f533eae4-a384-42a4-bbcd-0997162481ab`: 234 archivos, kernel sin red, sin script servidor y sin cambios de DNS, bindings o facturación. Conservó los 140 archivos espaciales originales byte a byte.

36 pruebas de componentes, arranque v86 real y prueba del Worker de producción verificaron comandos básicos, UTF-8, archivos, tuberías, procesos, Ctrl+C, geometría 80×24 y descarte de archivos. El navegador público confirmó arranque, tutorial, comandos pegados y reinicio. El kernel anterior medía 1.229.312 bytes, SHA-256 `5ddc3454992346e86e43de672a6ffb6f50fcc5cd7afa7d1909f03d29e7bafb60`. Estas evidencias corresponden a 0.1.0, no describen las capacidades de 0.2.0.

## Comprobación del navegador público

El enlace de la raíz navegó a Linux mediante Enter nativo, sin activar ENTR del DSKY. El catálogo filtró `banner` como uno de 210 nombres y mostró `banner --help`. Arrancó con la casilla apagada; xterm mostró 24 filas y tanto la pantalla como el contenedor midieron 456 px. El pegado real ejecutó `banner COMPUTO`, imprimió siete filas ASCII y confirmó 208 applets. Cambiar de modo descartó `/tmp/browser-proof`; al activar la casilla y arrancar otra máquina, `wget` descargó GNU mediante Cloudflare y mostró `<!DOCTYPE html>` y el marcador `WEB_REAL`. Evidencia en `evidence/browser-expanded.json`.

## Visor gráfico y administración de la lista blanca

- [x] Permitir visualizar imágenes raster y gráficos sencillos producidos por archivos reales de Linux en un panel adjunto, conservando 80×24, red opcional apagada por defecto y sesiones sin persistencia. Incluir comandos reales `verimagen` y `grafica`, ejemplos sin red, limpieza y exportación PNG manual, formatos/tamaños acotados y rechazo de HTML/SVG. El navegador público mostró PNG 128×80, gráfica de 21 puntos con ejes 0–20 y 0–400, exportó un PNG, limpió el visor y comprobó que reiniciar borra `/tmp/imagen.png` y `/tmp/datos.csv`.
- [x] Publicar instrucciones para añadir hosts educativos exactos a `educationalHosts` de la pasarela, manteniendo validación de redirecciones, GET, HTTPS externo y límites. La interfaz refleja la configuración del servidor; no permite que visitantes amplíen destinos. Guías públicas `LISTA-BLANCA.md` y `GRAFICOS.md`, endpoint GET `/linux/api/sites` e interfaz comprobados; se conservan los cuatro hosts autorizados, sin agregar destinos arbitrarios.
- [x] Actualizar y verificar el mismo laboratorio Cloudflare, sin tocar el portal, motores espaciales, dominio, DNS o servicios de pago; conservar fuentes y evidencias de la ampliación. Versión `a17e8499-7c55-4ea8-87a1-6c8c93dbc39a`, deployment `9ee1fef6-68a6-4e64-97f2-584478a837f1`: 272 archivos, 27 hashes públicos exactos, workers.dev y bloqueos de API comprobados. Imagen Linux y fuentes originales preservadas; 156 pruebas pasan y el Worker real probó ambos comandos gráficos y una descarga GNU mediante Cloudflare. Credenciales temporales eliminadas.

La instalación gráfica por una sola línea de 3069 bytes se truncó en el editor interactivo de BusyBox durante la primera prueba real. `src/linux-startup.js` transfiere un script base64 en líneas cortas y lo ejecuta dentro de Linux; la prueba de regresión y los dos arranques reales posteriores aprobaron. Evidencias nuevas en `evidence/*graphics*`; los resultados anteriores conservan su versión histórica.
