# Revisión acotada de integración

11 de diciembre de 2026. Revisión independiente en solo lectura de los contratos y conexiones del prototipo. No encontró fallos críticos de carga ni contradicciones nuevas sobre fidelidad histórica. Confirmó las 46 pruebas existentes en ese momento. Se ejecutaron callbacks con DOM mínimo simulado en Node; no se usó navegador.

Se corrigieron tres problemas concretos:

- El tutorial de P00 en modo de práctica ya no exige una cola de CPU cuando el motor histórico no está disponible.
- El vencimiento de la prueba docente V35 ya no borra el resultado de una orden posterior. El entrenador conserva si la prueba sigue activa antes de vaciar la pantalla. Se añadió una prueba de regresión.
- El paso de descenso asistido exige vuelo y asistencia activos. También se completa si se activa la asistencia después de iniciar. Se añadió un criterio y una prueba de regresión.

La revisión confirmó el uso inmutable de estados Neptun, la cola de teclado AGC y la separación entre CPU histórica, vuelo docente y modelo soviético educativo. El resultado final de las pruebas está en `pruebas-integradas.txt`.

La comprobación fue de lógica e integración de código. Quedan fuera de esta primera entrega las pruebas visuales e interacción en un navegador real, la validación exhaustiva de la CPU y un lazo de vuelo gobernado por Luminary.
