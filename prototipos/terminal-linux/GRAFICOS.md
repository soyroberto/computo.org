# Imágenes y gráficos desde Linux

El panel bajo la terminal muestra imágenes y gráficos de archivos de la máquina Linux real de esta pestaña. Es un visor adjunto: la terminal conserva sus 80 columnas y 24 filas. Esta extensión no pertenece al VT100 original y no proporciona un escritorio X11.

## Ver una imagen

Con Linux arrancado, escribe:

```sh
verimagen /tmp/imagen.png
```

El archivo debe existir dentro de Linux. Se aceptan PNG, JPEG, GIF y WebP de hasta 128 KiB, con un máximo de 2048 píxeles en cada lado. El visor dibuja la imagen en un canvas; no es un reproductor de animaciones. No se admiten SVG, páginas HTML ni archivos ejecutables como imágenes.

**Probar imagen en Linux** envía a la shell una demo que crea un PNG desde base64 y lo abre con `verimagen`. No descarga una imagen ni simula la respuesta de un comando.

## Dibujar datos

`grafica` lee dos columnas numéricas `x,y`, con hasta 500 puntos. Puedes crear un CSV de práctica con BusyBox y verlo:

```sh
awk 'BEGIN { print "x,y"; for (x=0; x<=20; x++) print x "," x*x }' > /tmp/datos.csv
grafica /tmp/datos.csv
```

**Dibujar datos en Linux** ejecuta también una demo con `awk` en la máquina emulada. Los valores proceden del CSV de Linux; el panel dibuja la serie en el navegador. No instala Python, bibliotecas gráficas ni un servidor remoto.

## Cómo llegan los bytes

Las órdenes leen los archivos de Linux y emiten una secuencia de control propia `OSC 1777` por el puerto serie emulado. La interfaz recibe esos bytes y dibuja la salida en el panel. No abre una URL del archivo ni hace un `fetch` web directo para obtener imágenes. Tampoco incorpora un selector de archivos del equipo del visitante.

Las dos demos funcionan con la red de Linux apagada. La descarga inicial de los componentes del emulador sigue siendo necesaria para arrancar, igual que en el resto del laboratorio. Los botones de prueba permanecen desactivados hasta que Linux está listo.

## Limpiar y exportar

**Limpiar visor** borra la salida visual sin borrar el archivo de Linux. **Exportar PNG** descarga manualmente una copia de lo que muestra el canvas; no exporta una animación ni recupera el formato original de la imagen.

Reiniciar, recargar o salir descarta el visor y los archivos de la sesión. No se guardan automáticamente. Una copia PNG exportada por el usuario permanece en su equipo.

La [lista blanca de la web educativa](./LISTA-BLANCA.md) controla las descargas de documentación, no estas demos. No hace falta autorizar un destino nuevo ni activar la web para dibujar un archivo que ya existe dentro de Linux.
