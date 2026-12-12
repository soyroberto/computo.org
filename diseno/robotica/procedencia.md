# Procedencia del diagrama del ciclo robótico

Fecha: 2026-12-12. Destino: portal español computo.org.

## Autoría y alcance

Diagrama Mermaid original, elaborado de forma determinista a partir de las relaciones requeridas en el encargo. No se han utilizado imágenes de referencia, navegador, búsquedas ni IA generativa. No se han abierto las dos imágenes prohibidas. No se han investigado fuentes ni reabierto Modern Robotics o Nav2: sus enlaces son contexto del encargo, no fuentes consultadas en esta ejecución. No se han editado capítulos, catálogos o manifiestos ni realizado commits.

Se han creado únicamente los tres artefactos del diagrama y este documento, dentro de las rutas autorizadas. Las carpetas de destino se han preparado si era necesario.

## Relaciones representadas

- Objetivo / tarea → Planificación → Referencia deseada → Control.
- Control → Actuadores / robot y entorno; la flecha está etiquetada «órdenes de actuación».
- Actuadores / robot → Entorno se representa dentro del bloque agrupado «Actuadores / robot y entorno», con la explicación «Acción física e interacción». Esta agrupación, autorizada en el encargo, reduce cruces; no representa una fase adicional.
- Robot y entorno → Sensores: el bloque agrupado conduce a «Sensores», que «Observan el robot y el entorno».
- Sensores → Estimación de estado; la salida de los sensores está etiquetada «mediciones».
- Estimación de estado → Planificación y Estimación de estado → Control. Ambas salidas están etiquetadas «estado e incertidumbre».
- Mapa / restricciones → Planificación.
- Límites / supervisión → Planificación y → Control mediante flechas discontinuas. El panel incluye explícitamente «Supervisión didáctica; no circuito de seguridad certificado», con un salto de línea después del punto y coma.
- No existe una flecha de Sensores a Control, Actuadores / robot o Entorno. Los sensores no se muestran controlando directamente los actuadores.

## Diseño

Orientación vertical (alto mayor que ancho), fondo blanco, contornos y flechas azul oscuro `#17324D`. Paneles pastel crema `#FFF5DC`, menta `#DDF2E7`, violeta `#ECE4FA` y melocotón `#FFE4D4`. El panel de supervisión y sus dos flechas se distinguen por el trazo discontinuo. La fuente configurada en Mermaid es Arial/sans-serif, de 20 px antes de la escala del renderizador.

## Comandos ejecutados

Preparación y consulta del renderizador:

```bash
mkdir -p /home/ubuntu/computo/diseno/robotica /home/ubuntu/computo/sitio/assets/img
manus-render-diagram --help
```

La fuente `.mmd` se guardó directamente como texto. Renderizado:

```bash
manus-render-diagram /home/ubuntu/computo/diseno/robotica/ciclo-robotico.mmd /home/ubuntu/computo/diseno/robotica/ciclo-robotico.png
```

Recodificación y obtención de metadatos, sin recortes, redimensionado, composición ni texto añadido con Pillow:

```bash
python3 - <<'PY'
from pathlib import Path
from PIL import Image
import hashlib
p=Path('/home/ubuntu/computo/diseno/robotica/ciclo-robotico.png')
w=Path('/home/ubuntu/computo/sitio/assets/img/ciclo-robotico-percepcion-control.webp')
with Image.open(p) as im:
    im.save(w, format='WEBP', lossless=True, method=6)
    print('PNG dimensions:', im.size, 'mode:', im.mode)
with Image.open(w) as im:
    print('WebP dimensions:', im.size, 'mode:', im.mode)
for f in [Path('/home/ubuntu/computo/diseno/robotica/ciclo-robotico.mmd'),p,w]:
    print(f, 'bytes:',f.stat().st_size, 'SHA256:',hashlib.sha256(f.read_bytes()).hexdigest())
PY
```

## Dimensiones, bytes y SHA-256

| Artefacto | Dimensiones | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `ciclo-robotico.mmd` | No aplica: fuente textual | 1736 | `260a198944b6e0426b1131f5a2b50a20f6cc0596b3b3b06a319a2d4ef27c0be7` |
| `ciclo-robotico.png` | 3040 × 3400 px, RGB | 371477 | `b28c678561aaeb786559caecd68e7e51b6e9098000521440d4fe6b6469898361` |
| `../../sitio/assets/img/ciclo-robotico-percepcion-control.webp` | 3040 × 3400 px, RGB | 134990 | `730acfbb8c368102c90d394eac9a112efc24affaef8467bce23fcd3117ff916d` |

La ruta absoluta del WebP es `/home/ubuntu/computo/sitio/assets/img/ciclo-robotico-percepcion-control.webp`. El hash y tamaño de este documento de procedencia no se incluyen dentro de él para evitar una autorreferencia circular; los metadatos anteriores corresponden a los tres artefactos verificables.

## Verificación

Resultado: **PASS**. Se realizó una única revisión visual del WebP completo con la herramienta `read`, después de la conversión. Las etiquetas se ven completas y legibles, sin recortes ni solapamientos fatales; están presentes los cuatro colores pastel y los contornos azul oscuro. El flujo principal desciende y la estimación realimenta planificación y control. La rama didáctica está diferenciada y su advertencia es visible. El cruce entre una línea discontinua de supervisión y una línea continua de realimentación no incluye unión ni nodo.

PNG y WebP conservan exactamente las mismas dimensiones, sin cambio de aspecto. WebP se codificó sin pérdida (`lossless=True`). No fue necesaria ninguna corrección visual. La explicación equivalente en prosa queda a cargo del agente padre.

Estado: complete. Carencias: ninguna.
