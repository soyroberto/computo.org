# Procedencia — autorización por recurso y acción

Diagrama original creado para explicar, de forma didáctica y conceptual, una decisión de autorización por sujeto, recurso, acción, contexto de identidad y estado del recurso. No representa ni afirma una implementación de backend. La identidad se muestra como contexto de evaluación (sesión validada o acceso público explícito), no como requisito universal de inicio de sesión. No se presume confianza por red. La decisión se evalúa antes de permitir o denegar; tanto la concesión limitada como la denegación/error conducen al registro mínimo, que no desbloquea la acción.

## Base conceptual indicada por el padre

Referencias aportadas por el padre como base conceptual; no se consultaron ni leyeron de forma independiente para este artefacto:

- Saltzer y Schroeder (1975), *The Protection of Information in Computer Systems*: https://web.mit.edu/saltzer/www/publications/protection/Basic.html
- OWASP, *Authorization Cheat Sheet*: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html

## Producción y verificación

Fuente editable en Mermaid, renderizada con `manus-render-diagram` a PNG. El PNG se convirtió a WebP con Pillow sin recortar ni redimensionar; ambas versiones mantienen las dimensiones 3120 × 2792 px.

Revisión visual única del WebP: correcta. Se distinguen el encabezado y los textos; la solicitud y el contexto alimentan la política; ésta conduce a la pregunta de decisión; Sí lleva al permiso limitado, No y Error a denegación, y ambas salidas terminan en el registro mínimo. La nota de identidad se conecta de forma discontinua a la decisión, sin alterar el flujo. No se aprecia contenido cortado. Paleta de tinta #192e38 y cajas crema, menta, violeta y melocotón; sin logos ni nombres de personas.

| Archivo | Dimensiones | Tamaño | SHA-256 |
|---|---:|---:|---|
| `autorizacion-recursos.png` | 3120 × 2792 px | 320387 bytes | `554ed14155d46cfa2ad197b23c4221f37a117070c78a1bc62f2ac737f8b61156` |
| `/home/ubuntu/computo/sitio/assets/img/autorizacion-recursos.webp` | 3120 × 2792 px | 199282 bytes | `3b147447117aed9f98efb596eb5ce7ace349da323b1868805c9ee429f98b648d` |
