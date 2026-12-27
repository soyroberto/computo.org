# Requisitos de Laberinto [c]

Roberto aprobó el diseño de diseno/laberinto-multijugador/diseno.md el 26 de diciembre de 2026. El 27 de diciembre autorizó el despliegue individual y, después de probar el destino público, solicita implementar multijugador privado con WebSockets y mejorar diseño visual y efectos de sonido. Esta solicitud sustituye las restricciones temporales de individual-only y de no crear transporte/DO para este juego. No autoriza cambios al portal, catálogo, otros juegos, laboratorios, DNS, dominios o suscripciones.

## Individual preservado

Conservar los tres mapas originales, cuatro fantasmas IA, dificultad fácil/normal/difícil, puntos, poderes, frutas, tres vidas, vida extra a 10.000 puntos, niveles progresivos, pausa, tutorial y reinicio. El individual funciona íntegramente en el navegador sin crear salas ni llamar API/WebSockets. Flechas o WASD, P/Escape y M. Perder foco o visibilidad pausa sólo el individual. Sin cuentas, telemetría ni persistencia de sus partidas.

## Salas privadas

De dos a cinco participantes, un humano como Miga y al menos un humano como fantasma; los otros fantasmas son IA. El anfitrión puede elegir cualquier personaje. Apodos de 2–20 caracteres, cinco plazas exclusivas y selección atómica en vestíbulo; todos preparados antes de iniciar. Personajes bloqueados en partida y conservados al reconectar y en revancha. Tres niveles, tres vidas y sin vida extra en línea. Servidor autoritativo: el cliente transmite direcciones, nunca puntos, vidas, posiciones o victorias como verdad.

Invitación aleatoria privada en el fragmento del enlace, sin directorio público, cuentas, chat o espectadores. Credencial de recuperación distinta y por jugador, limitada a sessionStorage de su pestaña; no se copia en invitación ni se expone en snapshots, URLs, logs o repositorio. Sustituir conexión retira autoridad a la anterior. Validar versión, origen, pertenencia, tamaños, secuencias y tasas. Mostrar apodos como texto, nunca HTML.

Fantasmas ausentes: terminar tramo hasta centro, IA tras tres segundos, recuperación del mismo personaje durante la ventana original de 60 segundos y sin renovar plazos. Miga ausente pausa automáticamente hasta recuperar o cerrar sin vencedor; todas las personas ausentes detienen simulación. Transferir administración, no personaje, cuando falta el anfitrión. La ausencia de una pestaña no permite pausar unilateralmente por ser fantasma. Pausa acordada por conectados, máximo dos de treinta segundos. Revancha conserva personajes y presupuesto acumulado.

## Red y límites operativos

Worker propio de laberinto-c con Durable Objects SQLite nuevos y namespace exclusivo para este juego. WebSocket con hibernación en fases inactivas; simulación fija 30 Hz, snapshots 10 Hz y eventos deduplicados. Predicción local del personaje propio y corrección acotada; otros personajes se proyectan sin atravesar muros. Checkpoints aproximadamente cada quince segundos activos y en cambios de fase; reinicio restablece una época común y avisa del posible retroceso. Alarmas para vencimientos y limpieza, no polling para simular.

Piloto inicial: una sala simultánea, hasta tres reservas nuevas por día UTC, cinco conexiones por sala, 27.000 mensajes/eventos por reserva, veinte minutos activos acumulados, treinta desde inicio, sesenta desde creación y vestíbulo de quince minutos. Cuotas de admisión globales persistentes y no reembolsar reservas al cerrar. Límite de mensaje 1 KiB, tasa sostenida cuatro mensajes/segundo y ráfaga ocho por persona; cola de salida acotada. No activar Paid ni comprar infraestructura. Las cuotas Cloudflare son compartidas; los límites propios no certifican disponibilidad de toda la cuenta ni gratuidad ilimitada. Fallos o límites cierran sin adjudicar derrota y mantienen acceso al individual.

## Diseño y sonido

Mejorar el arcade editorial crema/pastel y tablero oscuro sin copiar sprites, mapas, identidad o melodías de Pac-Man. Mantener Miga cobre, Bruma turquesa, Eco lila, Nimbo coral y Lumbre verde; reforzar siluetas, selección propia, poderes y efectos de recogida/captura. Vestíbulo claro, invitación copiable, estado de conexión, personaje, IA, preparación, pausa y reconexión visibles. Controles esenciales deben caber en escritorio 1280×720. Menús adaptables, pero jugar requiere computadora con teclado.

Audio original Web Audio local: efectos distintos para puntos, poder, captura, fruta, vida perdida, nivel y resultado; volumen y silencio, activación sólo mediante interacción. Sonido apagado inicialmente, sin melodías copiadas ni descargas remotas. Respetar movimiento reducido, no flashes rápidos, foco y navegación por teclado. El audio no es necesario para comprender estados. No afirmar accesibilidad equivalente del laberinto con lector de pantalla.

## Desarrollo, pruebas y entrega

Todo en juego-laberinto/, con fuentes TypeScript y build reproducible separado de sitio/. La tarea no tiene un segundo Game administrado: usar el proyecto existente sólo para Preview y respaldo. Mantener build=true/sitio y auto_publish=false del portal; no publicar el portal. El destino del juego sigue siendo el Worker propio laberinto-c en workers.dev. Se puede actualizar exclusivamente esta aplicación tras comprobar la implementación; ninguna modificación de muPong o computo-laboratorio.

Añadir pruebas persistentes de protocolo, servidor real en workerd, cupos, aislamiento, personajes, reconexión y autoridad. Verificar dos y cinco clientes, rechazos, pausa, latencia simulada y reinicio; comprobar interfaz y regresión individual. Las pruebas automatizadas de un mismo computador no se presentan como partida manual entre dos computadoras físicas. Tras actualización autorizada, verificar HTTPS/WSS reales y registrar versión y límites honestamente. Conservar los recibos del primer despliegue como historial, sin hacer pasar sus hashes por la nueva versión. Respaldar en origin y GitHub sin force, con fetch previo y árbol limpio.
