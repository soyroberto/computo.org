# Resultados del prototipo

- [x] DSKY 2D operativo: mantener campos PROG, VERB, NOUN y tres registros; teclado histórico con botones y entrada física; mostrar errores, estado del motor y modo de operación. Conectar CPU real y Luminary si sus artefactos y comandos se comprueban; identificar cualquier sustitución docente.
- [x] Tutorial integrado en español: instrucciones con controles resaltados, explicación de cada operación, progreso, repetición y práctica libre. Roberto acompaña los pasos fuera del instrumento.
- [x] Entorno lunar docente: posición y velocidad, empuje y orientación, combustible, pausa y reinicio, resultado de aterrizaje o impacto; especificar que no es una trayectoria reconstruida ni un bucle completo de Luminary.
- [x] Neptun: interfaz 2D documentada para Soyuz-T, rótulos con ayuda española y controles docentes identificados; modelo educativo de aproximación, tres canales y votación, fallos y supervisión manual.
- [x] Explicación de integración: describir el bucle dinámica → sensores → AGC → actuadores → dinámica; distinguir lo implementado de los canales pendientes de validar para un alunizaje gobernado por software original.
- [x] Entrega: vista previa sin publicación, archivos descargables independientes, fuentes/licencias y pruebas persistentes. Preservar el portal estático y sus capítulos.

## Evidencia de cierre

- Motor histórico y decoder: pruebas V35E y V37E00E, signos, PRO, flash y hash de Luminary099.
- Suite integrada de 48 pruebas en `docs/evidence/pruebas-integradas.txt`; incluye dinámica lunar y 32 casos del modelo Neptun.
- Revisión independiente en solo lectura y tres correcciones del tutorial: `docs/evidence/revision-integracion.md`.
- HTTP 200 para entrada, módulos ES, imagen de memoria, WASM y `manus-routes.json`. No se ejecutaron pruebas visuales en navegador.
- Módulo autónomo en esta carpeta; fuentes correspondientes y compilación en `vendor/`. Configuración de publicación desactivada y portal `sitio/` preservado.
