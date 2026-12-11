# Ampliar la lista blanca de la web educativa

La fuente de verdad es el array `educationalHosts` de [cloudflare/gateway.js](./cloudflare/gateway.js). Sólo el administrador puede cambiarlo. No existe un archivo JSON de configuración ni un formulario para que el visitante autorice destinos.

Los cuatro nombres actuales son `www.gnu.org`, `docs.python.org`, `www.kernel.org` y `busybox.net`. La página consulta `GET /linux/api/sites`, que devuelve `{hosts: educationalHosts, limits}`. Así muestra la lista del servidor sin duplicar cada cambio en `index.html`; conserva los cuatro enlaces iniciales como respaldo si la consulta falla.

## Añadir un nombre exacto

1. Revisa el destino autorizado: debe ser documentación pública servida por HTTPS. Autoriza su hostname exacto, sin esquema, ruta, puerto ni comodines. No añadas IP, nombres locales o destinos privados.
2. Edita únicamente el array `educationalHosts` del módulo servidor. Por ejemplo, `"docs.ejemplo.org",` ilustra una entrada nueva; **no es un destino autorizado ni una descarga de prueba**. Añádelo sólo si ése fuera el nombre real aprobado por el usuario.
3. Actualiza la expectativa de la lista en las pruebas y añade casos del host nuevo, conservando los casos de bloqueo. Ejecuta desde esta carpeta:

   ```sh
   node --test tests/gateway.test.js
   ```

   Estas pruebas usan respuestas locales: no descargan documentación externa.
4. Redespliega el mismo Worker y sus activos con el procedimiento del repositorio. Conserva el binding `ASSETS`, los metadatos de Static Assets y el alcance actual de `run_worker_first` para `/linux/api/*`. No reemplaces la publicación por un Worker vacío ni cambies sus rutas, dominio, DNS, correo o suscripción.
5. Comprueba la versión publicada:

   ```sh
   curl -fsS https://lab.computo.org/linux/api/sites
   ```

   Revisa `hosts`, abre de nuevo la página y confirma que coincide con los enlaces visibles. No hace falta editar la lista de respaldo del HTML para cada alta.

## Controles que deben conservarse

La pasarela admite sólo GET. Valida `http:` o `https:` y fuerza HTTPS hacia el destino. Rechaza credenciales en la URL y puertos no estándar, incluidos puertos incompatibles con el esquema original. El parser admite los puertos predeterminados de su esquema: HTTP 80 y HTTPS 443.

La coincidencia de host es exacta. No autoriza automáticamente otros subdominios, una IP, `localhost` ni un dominio parecido. No uses `*.ejemplo.org` ni una regla que acepte cualquier sitio elegido por el visitante.

Cada redirección se valida antes de seguirla. Si una página redirige a un CDN u otro hostname, éste requiere autorización exacta independiente. No desactives la validación para hacer funcionar una descarga: revisa el destino y pide su autorización. Se permiten hasta tres redirecciones, dentro del mismo plazo total.

No se reenvían cookies, autorización ni encabezados privados del visitante. El marcador `X-Computo-Linux: educational` no es una contraseña ni autentica a una persona. El código no contiene secretos. Los documentos y el endpoint de sitios son públicos; no incluyas credenciales ni datos personales en las URLs.

## Edición desde Cloudflare

Se recomienda editar el repositorio, probar y publicar su bundle completo. Si el panel de Cloudflare permite editar el módulo de código del Worker existente, puedes cambiar allí el mismo array del bundle y desplegarlo. Conserva `ASSETS`, sus metadatos y `run_worker_first`; no sustituyas los activos ni las rutas. Replica después ese cambio en el repositorio para que la siguiente publicación no lo revierta. Si el panel no expone el bundle editable, usa el flujo del repositorio.

## Límites del servicio

Cada descarga admite 1 MiB y un plazo total de 15 segundos. El transporte de la sesión limita a 60 solicitudes y dos simultáneas. Los servidores de origen pueden rechazar peticiones. Cloudflare aplica las cuotas del plan vigente: no se promete gratuidad ilimitada ni se amplía capacidad automáticamente.

El visor de [imágenes y gráficos](./GRAFICOS.md) funciona también con la web educativa desactivada; ampliar la lista blanca no es necesario para sus demos.
