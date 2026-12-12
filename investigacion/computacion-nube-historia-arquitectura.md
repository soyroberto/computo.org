# Notas de evidencia: computación en la nube

Autor: Manus AI para computo.org. Consulta: 2026-12-12. Unidad independiente; no se modifica catálogo ni infraestructura. Investigación profunda acotada a un tema, sin comparación comercial ni despliegues. Sólo se sintetiza prosa propia.

## Primera ronda de fuentes abiertas

- NIST SP 800-145, septiembre de 2011, leído completo mediante fetch: https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-145.pdf . Cinco características, tres modelos de servicio, cuatro de despliegue. Nube privada puede estar fuera del recinto propio; nube pública no implica datos públicamente legibles. Texto indica no estar sujeto a copyright y pide atribución.
- Berkeley, Above the Clouds, 2009-02-10, PDF original abierto: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2009/Archive/EECS-2009-28.pdf . Elasticidad y multiplexación; compromisos económicos, dependencia, transferencia y disponibilidad. Su taxonomía excluye nube privada de cloud computing, a diferencia de NIST: en el capítulo se usa NIST y se trata Berkeley como documento histórico, no como definición intercambiable. Copyright autores; síntesis propia, sin reproducir gráficos. Extracción íntegra guardada por fetch, salida visible parcial.
- IBM, z/VM History: Timeline, fuente institucional abierta: https://www.ibm.com/support/pages/zvm/history/timeline.html . CP-40 proyecto experimental en 1964; CP-67 en 1967; anuncio VM/370 el 1972-08-02. Evitar llamar a estos sistemas nube moderna.
- Anuncio original S3, 2006-03-14: https://press.aboutamazon.com/2006/3/amazon-web-services-launches . Objetos con clave, interfaz web, almacenamiento y permisos. La propia nota recuerda plataforma AWS desde 2002: no afirmar que AWS como marca nació en 2006. No trasladar precios ni promesas antiguas a la actualidad.
- Anuncio EC2 beta limitada, 2006-08-25: https://aws.amazon.com/blogs/aws/amazon_ec2_beta/ . Máquinas virtuales con Xen, imágenes, lanzamiento de varias instancias. Distinción beta/servicio general. Nota modificada en 2020 para enlaces.
- Fuente comunitaria Microsoft TechCommunity abierta: https://techcommunity.microsoft.com/blog/educatordeveloperblog/the-history-of-microsoft-azure/3574204 . NO seleccionada: texto promocional y discrepancia en día del anuncio de 2008, señalada incluso en comentarios. Buscar anuncio comercial original de 2010.
- Historia oficial Kubernetes, 2024-06-06: https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/ . Commit 2014-06-06, anuncio 2014-06-10, versión 1.0 el 2015-07-21. Docker presentación marzo de 2013; equipo inicial incluye Dawn Chen. CNCF anunciada junto con versión 1.0; no confundir anuncio con ingreso formal posterior. Relato retrospectivo comunitario.
- Berkeley serverless, 2019-02-10: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2019/Archive/EECS-2019-3.pdf . Apartado 2.1 compara CGI y alojamiento compartido noventeros con serverless; no atribuirles identidad completa. Separa cálculo/estado, facturación de uso y aprovisionamiento. Límites y desafíos, no predicción como hecho cumplido. Su introducción fecha Lambda en 2015: no usar como fuente de fecha exacta de lanzamiento porque puede mezclar disponibilidad y anuncio.
- IEA, Energy demand from AI, informe Energy and AI de 2025: https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai . Estimación de electricidad de centros de datos para 2024: 415 TWh, 1,5% mundial. Abarca centros de datos, no exclusivamente nube. Consumo depende de servidores, almacenamiento, red y refrigeración; incertidumbre explícita y escenarios futuros. Licencia CC BY 4.0. Se usará sólo dato retrospectivo atribuido, no proyección como observación.

## Huecos que resuelve la segunda y última ronda

Anuncios originales App Engine/Azure, documentación de regiones, aislamiento/contenedores, responsabilidad compartida, seguridad/recuperación, almacenamiento/red/CDN. Se priorizarán NIST y documentación original. No buscar catálogo de proveedores.

## Segunda ronda: fuentes verificadas y selección cerrada

Se abre el anuncio original App Engine de Paul McDonald, 2008-04-07: https://cloudplatform.googleblog.com/2008/04/introducing-google-app-engine-our-new.html . Es vista previa, no versión comercial completa: despliegue de aplicación, almacenamiento persistente, escalado y balanceo automáticos. Se abre el anuncio original Microsoft, 2010-02-01: https://blogs.microsoft.com/blog/2010/02/01/windows-azure-general-availability/ . Disponibilidad general Windows Azure y SQL Azure; no usar día de anuncio preliminar de 2008 tomado de TechCommunity.

NIST SP 800-146, mayo de 2012: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-146.pdf . Leídos encabezados y apartados seleccionados mediante fetch del PDF: arquitectura IaaS, hipervisor/VM, responsabilidades sobre invitado, costes totales y portabilidad. Es guía histórica, no normativa actual para algoritmos ni precios. NIST SP 800-144, diciembre de 2011: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-144.pdf . Leídos encabezados y apartados 4.5 a 4.9, 5: identidad/autorización, aislamiento, cifrado/claves, copias, recuperación e incidentes. No se trasladan sus recomendaciones históricas FIPS 140-2 como prescripción vigente.

Documentación de regiones AWS: https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html . Región = área geográfica; zona = localización aislada con uno o más centros de datos en este proveedor. Recursos regionales y zonales, replicación entre regiones no automática para todo recurso. Se presenta como ejemplo específico, no estándar universal; no se enumeran regiones ni zonas actuales.

Responsabilidad compartida: https://aws.amazon.com/compliance/shared-responsibility-model/ . La responsabilidad cambia por servicio; IaaS deja parches del SO invitado y configuración al cliente; almacenamiento gestionado sigue exigiendo clasificación, permisos y opciones de cifrado. Marco complementado con NIST.

Kubernetes Overview: https://kubernetes.io/docs/concepts/overview/ . VM tiene SO propio; contenedores comparten SO anfitrión; declaración de estado, reinicio/reemplazo, balanceo y escalado. No incorpora de manera completa BD, colas, registro/monitorización ni todo PaaS. Página muestra última modificación 2026-05-30, no fecha original: published se dejará vacío. No convertir su relato de despliegue tradicional en afirmación de que antes de virtualización no había mecanismos de aislamiento de procesos.

CloudFront Introduction: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html . Origen autoritativo y cachés de borde, acierto/fallo, instrucciones de expiración. Datos públicos y privados requieren políticas diferentes. La presencia CDN no equivale a zona de cómputo. Se omiten precios, valores por defecto y anuncios no pertinentes.

## Cálculos originales ya ejecutados con Python

Se usa decimal.Decimal. Todos los importes son unidades monetarias ficticias, no dólares ni euros ni precios de proveedor. Mes convencional, GB decimal, sin impuestos, tramos, cuotas gratuitas ni redondeos de facturación. Tabla: 120 GB-mes × 0,02 = 2,40; 800000 lecturas / 10000 × 0,004 = 0,32; 300 GB salida CDN × 0,06 = 18,00; 1500000 solicitudes CDN / 10000 × 0,008 = 1,20; 48 horas de cómputo × 0,05 = 2,40; partida fija operación = 4,00. Total = 28,32. Reserva docente 20% = 5,664; total con reserva = 33,984, presentado redondeado a 33,98. Si únicamente salida pasa a 900 GB: base = 64,32 y con reserva = 77,184, presentado 77,18. No modelo de factura real.

Elasticidad: diez instancias durante 24 h = 240 horas-instancia; dos durante 20 h más diez durante 4 h = 80. Ahorro de horas asignadas = 160, reducción = 66,666...%. No se presenta como ahorro monetario garantizado ni aceleración lineal: se omiten arranque, estado y servicio de datos en el modelo docente.

## Evidencia final de almacenamiento y alcance bibliográfico

Se abrió dentro de la segunda ronda la documentación primaria https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html . Respalda que un volumen por bloques se conecta a una instancia y se utiliza como disco; describe instantáneas persistentes y restauración en nuevos volúmenes. Se usa únicamente ese mecanismo. Se omiten todas sus cifras comerciales y características recientes no necesarias. Se cierra con 17 fuentes en vez del ideal orientativo de 12–16: la fuente adicional evita sostener la distinción objetos/bloques sólo con una explicación sin documentación específica. No se realiza una tercera ronda de búsquedas.

## Producto y comprobaciones específicas

El capítulo terminado tiene aproximadamente 5.876 palabras según tokenización local, contando tablas, glosario y código, y excluyendo las definiciones bibliográficas. Contiene 18 hitos en la primera tabla, bajo el primer h2 que contiene Cronología. La tabla tiene exactamente Fecha/Acontecimiento/Contexto y cada fila incluye citas. Hay 21 secciones numeradas más Referencias: 22 h2. Los ejemplos son originales y se identifican como ficticios.

Se comprueba con Python que los 17 identificadores bibliográficos están usados, que no hay referencias sin definición y que todos los títulos y URLs coinciden literalmente entre Markdown y JSON. Todos los registros tienen los diez campos solicitados y accessed 2026-12-12. Las fechas de publicación se dejan vacías cuando no consta fecha original. Los URLs escritos en las referencias son completos y no requieren codificar paréntesis. No hay enlaces internos manuales ni imágenes insertadas. Sólo existe un comentario ILUSTRACION_NUBE, junto a la explicación del mecanismo de aprovisionamiento y virtualización.

Se ejecutó el bloque Python del capítulo con sus cuatro aserciones de costes. También se verificó la actividad de salida a 600 GB: 46,32 UM de base, 55,584 UM con reserva y 55,58 al mostrar dos decimales. Se verificaron 240 frente a 80 horas-instancia para elasticidad. El modelo es didáctico y no usa precios comerciales ni servicios reales.

No se ejecutó generador ni se alteraron catálogo, requisitos, arquitectura, artículos ajenos, prototipos, Git o infraestructura. No se abrieron las dos imágenes prohibidas. Sólo se escribieron explícitamente los tres archivos autorizados de esta unidad.

## Matices conservados y lagunas deliberadas

NIST 2011/2012 se usa para conceptos y antecedentes, no como prescripción de estándares criptográficos actuales. No se explica la historia general de la criptografía, delegada a otra unidad. Tampoco se afirma un primer inventor único de la nube. Se documentan los hitos seleccionados sin convertirlos en una lista comparativa de proveedores.

La fecha de lanzamiento de Lambda no se incluyó: la fuente Berkeley 2019 menciona 2015 y no se abrió un anuncio original para distinguir lanzamiento previo de disponibilidad posterior. Serverless se explica mediante sus mecanismos y antecedentes CGI, sin necesidad de fijar esa fecha. CNCF se menciona como fundación recién formada en el anuncio de Kubernetes 1.0, sin equiparar el anuncio de donación con una fecha posterior de aceptación formal.

La cifra IEA se atribuye explícitamente a su estimación para 2024 y a todos los centros de datos. No se atribuye ese consumo exclusivamente a nube ni se extrapola energía/emisiones por visita. No se inventan cifras de ahorro ambiental. Se omiten comparaciones de agua, carbono incorporado o porcentajes de energías renovables sin una fuente específica.

La configuración precisa de consistencia, cuotas, regiones disponibles, límites de funciones y facturación cambia por servicio; no se prescribe una equivalencia universal ni se incluyen precios actuales. En los ejemplos, las reglas de transacciones, publicación de pendientes y deduplicación son decisiones propias, no garantías atribuidas a cualquier proveedor.

Pendientes ajenos a esta unidad: el padre debe integrar catálogo/rutas/cronología global y añadir la ilustración conceptual original al marcador. Este capítulo se entrega como edición de trabajo; no se afirma que esté publicado. No hay bloqueo para integrar sus archivos fuente.
