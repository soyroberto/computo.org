# Laberinto [c]: diseño de juego individual y multijugador privado

Un juego de laberinto con protagonista y fantasmas puede alojarse en Cloudflare Free si el modo individual funciona en el navegador y las salas en línea tienen límites de uso. La propuesta conserva las reglas reconocibles del género, usa personajes y laberintos originales y mantiene el juego separado de computo.org.

**Estado:** diseño, sin implementación ni despliegue. **Fecha:** 26 de diciembre de 2026, zona +11. **Preparado por:** Manus AI para Roberto. El nombre «Laberinto [c]» es provisional.

## 1. Decisiones confirmadas y parámetros de esta propuesta

Roberto confirmó salas privadas, un personaje fijo para cada participante y computadora como primera plataforma. También autorizó avanzar con el diseño usando las opciones gratuitas de Cloudflare. Estas decisiones se toman como base, sin volver a pedirlas.

Los valores siguientes son propuestas de diseño, no decisiones ya aprobadas individualmente:

| Aspecto | Propuesta inicial |
| --- | --- |
| Participantes en línea | De 2 a 5 personas: un protagonista y hasta cuatro fantasmas |
| Plazas vacías | Fantasmas controlados por IA |
| Partida privada | Tres niveles, tres vidas totales del protagonista |
| Modo individual | Niveles progresivos contra cuatro fantasmas IA |
| Identidad | Personajes, mapas, sonidos y nombre propios |
| Alojamiento | Assets estáticos, Worker y Durable Objects con SQLite |
| Piloto gratuito | Hasta dos salas simultáneas y tres reservas de sala al día, para todo el juego |
| Límites de sala | Veinte minutos acumulados de simulación; treinta minutos desde el inicio de la partida |

El límite diario del piloto es deliberadamente conservador. Puede ampliarse después de medir el consumo real y comprobar el uso de la cuenta. No es el máximo de salas que Cloudflare permite crear.

Esta entrega sólo añade documentación al repositorio. No modifica capítulos, Pagefind, catálogo, laboratorios ni los tres juegos vigentes. Tampoco crea servicios, cambia DNS, activa un plan de pago o publica una nueva ficha.

## 2. Dos modos con objetivos claros

### Individual tradicional

Una persona controla al protagonista. Cuatro fantasmas IA recorren el laberinto. Hay puntos, poderes, frutas, vidas, puntuación y niveles progresivos. La partida termina al agotar las vidas; el jugador puede reiniciar inmediatamente.

La simulación y la IA se ejecutan en el navegador. No se crea una sala ni se abre un WebSocket. Una vez descargados los recursos, jugar no requiere llamadas dinámicas al servidor. En esta primera versión no se instala una aplicación sin conexión ni se guarda la partida entre visitas.

Se ofrecen dificultad fácil, normal y difícil, sonido opcional y tutorial. El modo fácil admite velocidad reducida y poderes más largos. La configuración queda visible antes de comenzar.

### Multijugador privado

El creador comparte una invitación con sus amigos. Cada persona elige una plaza disponible: protagonista o uno de cuatro fantasmas. El creador también puede escoger fantasma; administrar la sala no obliga a ser protagonista.

Para iniciar se requiere una persona como protagonista y al menos otra como fantasma. Los fantasmas no ocupados quedan a cargo de la IA. No hay directorio público, emparejamiento automático, cuentas ni espectadores en la primera versión.

El protagonista gana al completar los tres niveles. Los fantasmas ganan si agotan sus tres vidas. Los fantasmas forman un equipo, aunque cada participante conserva su personaje y sus estadísticas. Los puntos del protagonista no se comparan con las capturas de los fantasmas como si fueran una misma clasificación.

Los personajes se bloquean al iniciar. Ser atrapado, volver a la base o perder temporalmente la conexión no cambia la asignación. Una persona nueva no sustituye una plaza durante una partida. La revancha conserva los personajes y usa el tiempo restante de la sala; un cambio de personajes exige volver al vestíbulo entre partidas.

La práctica individual como fantasma contra un protagonista IA queda para una ampliación posterior. No es necesaria para que una persona pueda elegir fantasma en el multijugador inicial.

## 3. Identidad visual propia

La interfaz conserva la relación con computo.org: fondo crema, tinta azul oscura, paneles pastel, contornos definidos y la marca [c]. El área de juego tiene fondo oscuro para distinguir pasillos, puntos y personajes. El crédito será «Hecho por Roberto + Manus».

| Personaje provisional | Silueta e identificación | Función cuando lo controla la IA |
| --- | --- | --- |
| Miga | Pequeño bloque redondeado color cobre, dos patas y visor frontal; sin boca circular en cuña | Protagonista, sólo control humano en esta versión |
| Bruma | Fantasma turquesa con cabeza de cometa y una espiral visible | Persigue la posición actual del protagonista |
| Eco | Fantasma lila con dos antenas circulares | Busca una intersección situada delante del protagonista |
| Nimbo | Fantasma coral con dos puntas y patrón de nube | Intenta cortar rutas usando otra posición de fantasma |
| Lumbre | Fantasma verde con cuerpo alargado y cola inclinada | Alterna acercamiento y patrulla según la distancia |

Cada fantasma conserva nombre, silueta y distintivo incluso durante un poder. El cambio de estado añade un patrón y un contador; no depende sólo del color. Los nombres y las formas pueden ajustarse sin modificar la arquitectura.

No se reutilizan sprites, nombres de personajes, logotipos, melodías ni el trazado del laberinto de Pac-Man. La descripción pública será «juego original de persecución en laberinto inspirado en los clásicos arcade». Pac-Man puede mencionarse como referencia histórica, no como nombre del producto ni como afiliación oficial.

## 4. Laberintos y movimiento

Se proponen tres mapas originales sobre una cuadrícula de 27 columnas por 23 filas. Cada nivel incluye una base de fantasmas, una salida segura para el protagonista y un par de túneles laterales. La geometría final se diseñará y probará durante la implementación.

Todos los puntos deben ser alcanzables desde el inicio. La validación automática comprobará conectividad, salida de la base, túneles y ausencia de objetos encerrados. Los pasillos tendrán anchura de una casilla y varias rutas de escape. No se copiará la disposición del tablero histórico.

Los personajes avanzan continuamente por los pasillos. Los giros se ejecutan en centros de casilla. Una dirección anticipada queda en espera hasta la próxima intersección válida. Si no se puede girar, el personaje sigue por su dirección actual hasta encontrar un muro.

Se puede invertir la dirección en un corredor. Los fantasmas humanos usan las mismas reglas de desplazamiento que la IA. No pueden cruzar paredes, detener el reloj ni activar poderes propios.

| Parámetro de nivel 1 | Individual normal | Multijugador |
| --- | --- | --- |
| Velocidad del protagonista | 5 casillas por segundo | 5,2 casillas por segundo |
| Velocidad normal de fantasma | 4,6 casillas por segundo | 4,5 casillas por segundo |
| Fantasma vulnerable | 3,2 casillas por segundo | 3,2 casillas por segundo |
| Fantasma que vuelve a la base | 8 casillas por segundo | 8 casillas por segundo |
| Duración inicial de poder | 6 segundos | 8 segundos |
| Protección después de perder vida | 2 segundos | 2 segundos |

Son valores de arranque para las pruebas. El ajuste multijugador es independiente del tradicional: cuatro personas pueden coordinarse mejor que cuatro IA. La protección al reaparecer impide capturas instantáneas en la salida. Durante esa protección no se pueden capturar fantasmas.

## 5. Puntos, poderes, frutas y vidas

| Elemento | Regla propuesta |
| --- | --- |
| Punto normal | 10 puntos; desaparece una sola vez |
| Poder | 50 puntos; hay cuatro por nivel; vuelve vulnerables a los fantasmas |
| Captura bajo poder | Cadena de 200, 400, 800 y 1.600 puntos dentro del mismo poder |
| Nuevo poder | Renueva la duración y reinicia la cadena de capturas |
| Fruta | Aparece al recoger aproximadamente un tercio y dos tercios de los puntos del nivel |
| Valor de fruta | 100, 300 o 500 puntos según el nivel inicial |
| Fruta no recogida | Desaparece tras 10 segundos de simulación |
| Vida inicial | Tres para el protagonista |
| Vida extra individual | Una al alcanzar 10.000 puntos; no se concede en multijugador |
| Fin de nivel | Se han recogido todos los puntos normales y poderes; la fruta no es obligatoria |

Un fantasma capturado vuelve automáticamente a la base. Su controlador ve «Volviendo a la base» y no puede dirigirlo hasta que reaparece. No pierde su personaje ni se elimina de la partida. La cadena de puntos se limita a las cuatro capturas previstas por poder.

Al perder una vida se conservan la puntuación y los objetos ya recogidos. Se cancelan el poder y la fruta activa, y todos los personajes vuelven a sus posiciones iniciales. La partida continúa tras una cuenta atrás. Al cambiar de nivel se conservan vidas y puntos, y se renuevan los objetos del nuevo mapa.

La IA tendrá estados de patrulla, persecución, vulnerabilidad y retorno. Los cambios de estado usan el reloj de simulación. La selección de rutas será reproducible con una semilla del servidor, para poder repetir una prueba fallida.

## 6. Contactos y resultados simultáneos

El servidor resuelve cada paso en este orden:

1. Aplica las direcciones legales y calcula los recorridos.
2. Recoge puntos, poderes y frutas cruzados por el protagonista.
3. Resuelve los contactos entre protagonista y fantasmas.
4. Aplica pérdida de vida o captura, y después evalúa el cambio de nivel y el resultado.

Se detectarán también los cruces entre dos personajes que intercambian casillas. Comparar sólo sus posiciones finales permitiría atravesarse sin contacto.

Si se recoge un poder al mismo tiempo que se toca un fantasma, el poder ya está activo al resolver el contacto. Si el último punto coincide con un contacto mortal, se pierde la vida. Con vidas restantes se continúa al siguiente nivel después de la reaparición; con cero vidas ganan los fantasmas. Estas reglas son iguales para todas las pantallas.

Un cierre por desconexión, expiración o cuota termina con «Partida interrumpida» y conserva las estadísticas mostradas. No produce una victoria ni una derrota.

## 7. Controles de computadora

| Tecla o acción | Función |
| --- | --- |
| Flechas o W/A/S/D | Dirección y giro anticipado |
| Enter | Confirmar preparación o iniciar desde una pantalla con foco |
| P o Escape | Pausar en individual; solicitar pausa en línea |
| M | Silenciar o activar el sonido local |
| Botón «Pantalla completa» | Ampliar el área de juego |
| Tab y Shift+Tab | Recorrer los controles del vestíbulo y los menús |

Las flechas dejan de desplazar la página únicamente cuando el área de juego tiene el foco. Al perder el foco se limpian las teclas retenidas. En línea se avisa a los demás y se trata la ausencia según el personaje; ocultar la pestaña no concede una pausa unilateral.

La pausa multijugador requiere acuerdo de las personas conectadas. Hay como máximo dos pausas de treinta segundos por partida. Las pausas automáticas por pérdida de conexión siguen las reglas de recuperación y no reinician sus plazos.

El tutorial explica girar, recoger un poder, capturar un fantasma y usar los túneles. Ofrece una demostración local sin crear sala. No se promete compatibilidad táctil ni una experiencia completamente accesible con lector de pantalla para el laberinto en movimiento.

## 8. Pantallas y navegación

```text
Entrada al juego
├── Tutorial y controles
├── Individual
│   ├── Dificultad, sonido y ayuda
│   ├── Partida → pausa local
│   └── Resultado → reiniciar / volver
└── Multijugador privado
    ├── Crear sala → apodo → elegir personaje
    └── Entrar con invitación → apodo → elegir plaza libre
        └── Vestíbulo → todos preparados → cuenta atrás
            └── Partida
                ├── Reconectando / pausa acordada
                └── Resultado → revancha / salir
```

| Pantalla | Contenido y acciones principales |
| --- | --- |
| Entrada | «Individual», «Crear sala», «Entrar con invitación», «Cómo jugar» y regreso al catálogo |
| Crear sala | Apodo de 2 a 20 caracteres; dificultad de IA; explicación del límite de sala |
| Entrada por invitación | Estado de sala y plazas disponibles; nunca el secreto de otra persona |
| Vestíbulo | Cinco tarjetas de personaje, persona o IA, listo/no listo y botón para copiar invitación |
| Partida | Laberinto central; puntos, vidas, nivel y poder; lista lateral de personas y conexión |
| Pausa o reconexión | Motivo, plazo restante y personaje reservado; controles de juego detenidos |
| Resultado | Equipo ganador o motivo de interrupción; puntuación, capturas y tiempo; revancha si queda presupuesto |
| Error de servicio | Mensaje claro y acceso al modo individual, sin simular una sala en línea |

El vestíbulo resuelve las selecciones de forma atómica. Si dos personas eligen a Bruma, sólo una obtiene la plaza. La otra ve «Bruma acaba de ser elegido; selecciona otro personaje». La cuenta atrás empieza cuando todos están preparados y el protagonista está presente.

La selección y las reglas se bloquean al comenzar la cuenta atrás. Una desconexión anterior al bloqueo cancela el inicio. Una desconexión posterior aplica las reglas de partida.

Para escritorio se plantea un laberinto de unos 650–750 píxeles de ancho y un panel lateral compacto. Debe caber en 1280×720 sin cortar controles esenciales. Las pantallas de entrada y ayuda se adaptan al móvil, pero muestran «Para jugar, usa una computadora con teclado».

## 9. Invitaciones, personajes fijos y reconexión

La invitación contendrá un identificador aleatorio largo, no un código secuencial fácil de adivinar. Puede llevarse en el fragmento del enlace y enviarse al servidor durante el acceso. El sitio no tendrá scripts de terceros y usará una política de referencia que evite filtrar invitaciones al salir.

Quien tenga la invitación puede solicitar una plaza libre. El acceso a una plaza ya asignada exige otro secreto, generado por el servidor y exclusivo de esa persona. Este secreto nunca se incluye en «Copiar invitación», las estadísticas ni los registros.

La recuperación se guarda en `sessionStorage`, limitada a la pestaña. Si el navegador no permite guardarla, se avisa que una recarga puede perder la plaza. Una conexión recuperada sustituye a la anterior y le retira inmediatamente el derecho a enviar entradas.

| Situación | Comportamiento |
| --- | --- |
| Fantasma ausente | Termina el movimiento aceptado hasta el próximo centro; tras 3 segundos entra la IA |
| Fantasma vuelve antes de 60 segundos | Recupera el mismo personaje en el siguiente centro de casilla, con confirmación del servidor |
| Fantasma supera 60 segundos | La IA conserva esa plaza hasta acabar la partida; no entra un sustituto humano |
| Protagonista pierde conexión | Pausa automática, hasta 60 segundos para recuperar su personaje |
| Protagonista no vuelve | Se cierra la partida sin vencedor |
| Todas las personas se desconectan | Se detiene inmediatamente la simulación y se permite recuperar durante el plazo restante |
| Anfitrión se desconecta | La administración pasa a una persona conectada; su personaje sigue su propia regla de ausencia |

Los plazos ya iniciados no se renuevan cuando otra persona entra o sale. Durante una pausa se congelan poderes, frutas, IA y reapariciones. El reloj absoluto de cierre de sala sigue avanzando.

El anfitrión puede gestionar el vestíbulo. Una vez iniciada la partida no puede expulsar a alguien, cambiar las reglas ni cerrarla unilateralmente. «Salir» abandona su plaza y no destruye el encuentro de los demás.

## 10. Arquitectura separada del portal

![Arquitectura propuesta: el modo individual funciona localmente y las salas privadas usan un Worker y un Durable Object por sala.](/home/ubuntu/computo/diseno/laberinto-multijugador/arquitectura.png)

*El portal actual permanece estático. El eventual enlace al juego se añadiría después de implementar, probar y autorizar su publicación.*

Se propone un cliente web ligero con TypeScript y Canvas 2D. El renderizado y los controles se ejecutan en el navegador. Las reglas de cuadrícula se comparten como módulo puro entre cliente y servidor, sin requerir un motor de física en Cloudflare.

El frontend se sirve con Workers Static Assets. Sólo `/api/*` y `/ws` ejecutan el Worker dinámico. Los recursos estáticos deben salir directamente de la infraestructura de assets; envolver todas las visitas en código del Worker consumiría solicitudes innecesarias. Las solicitudes a assets estáticos son gratuitas e ilimitadas según la documentación actual. [2]

El Worker valida origen, versión de protocolo, tamaño y acceso. Después dirige cada conexión WSS a un Durable Object de sala. Ese objeto simula el laberinto y arbitra los resultados. Cloudflare Free admite Durable Objects con backend SQLite. [1]

Un segundo tipo de Durable Object controla las reservas diarias y los cupos simultáneos. Sólo interviene al admitir, iniciar, liberar o expirar una sala. No recibe las direcciones de los jugadores ni publica un directorio de salas.

Esta es una arquitectura Cloudflare específica. No se presupone que el flujo multijugador estándar de proyectos Game de Manus la despliegue automáticamente. No se inicializa un proyecto de juego dentro del portal para obtener un panel, ni se compra un computador de nube.

## 11. Autoridad del servidor y respuesta inmediata

El cliente envía direcciones, nunca puntos, vidas, poderes o un resultado decidido por él. El servidor calcula también el movimiento, porque los contactos y objetos del laberinto son estado compartido.

El personaje propio responde inmediatamente mediante predicción local. Cada confirmación incluye la última entrada procesada. El cliente compara su posición con la autorizada y reaplica las entradas pendientes. Las correcciones pequeñas se suavizan; una reaparición, un túnel o un error mayor que una casilla se aplica inmediatamente.

Se propone simulación fija a 30 pasos por segundo y snapshots a 10 por segundo. Un evento importante, como vida perdida o nivel completado, se anuncia enseguida. El servidor no espera al siguiente snapshot para confirmar el resultado.

Los demás personajes se dibujan con una proyección limitada del estado más reciente. Nunca se proyectan a través de paredes ni más allá del siguiente giro desconocido. La extrapolación se limita inicialmente a 150 milisegundos.

Las direcciones se envían al cambiar, no a cada fotograma ni en cada repetición del teclado. Una ráfaga breve permite cambios rápidos. El presupuesto sostenido propuesto es de cuatro mensajes por segundo por persona, incluyendo mensajes normales de control. El protocolo debe probarse bajo latencia antes de dar ese valor por definitivo.

| Mensaje | Datos necesarios |
| --- | --- |
| `welcome` | Versión, personaje, reglas, mapa, semilla, época de recuperación y estado inicial |
| `input` | Secuencia creciente y dirección permitida |
| `ready` / `pause_request` | Identificador de acción para evitar duplicados |
| `snapshot` | Tick, revisiones, entradas confirmadas, posiciones y cambios de objetos |
| `event` | Identificador único y resultado confirmado del servidor |
| `resume` | Credencial propia; nunca un personaje elegido libremente |
| `error` / `closed` | Motivo y acción útil para el usuario |

Se rechazan entradas atrasadas, direcciones desconocidas y clientes incompatibles. El servidor determina el tiempo efectivo de cada entrada; no acepta relojes del cliente como prueba de una captura. Los efectos audiovisuales pueden anticiparse localmente, pero vidas y resultados sólo cambian con confirmación.

## 12. Hibernación, almacenamiento y reinicios

Durante el juego activo hay un temporizador de simulación. Ese temporizador impide la hibernación y mantiene el consumo de duración. Usar la API de WebSocket con hibernación no elimina el coste de una partida activa. [1] [4] [5]

En el vestíbulo, una pausa, el resultado o una sala vacía se detiene el temporizador. Se guarda el estado necesario y se usan WebSockets aceptados mediante la API de hibernación. Las alarmas se reservan para plazos de cierre y recuperación, no para ejecutar cada paso del juego. Los recordatorios de conexión deben usar auto-respuesta cuando sea apropiado. [4]

SQLite guarda metadatos mínimos, las plazas, hashes o credenciales protegidas de recuperación y un checkpoint. No se escriben posiciones a 30 Hz. Se propone un checkpoint cada quince segundos activos y al cambiar de fase. Las escrituras de alarmas y las eliminaciones también consumen cuota. [1]

Una reconexión del navegador a un servidor que sigue activo recupera el estado actual. Un reinicio real del objeto puede requerir volver al último checkpoint. La pantalla dirá «La sala se ha recuperado; se han restaurado hasta 15 segundos de juego» y todos aceptarán la misma época de estado. Si no existe un checkpoint compatible, se cierra sin vencedor.

Cloudflare puede reiniciar objetos por actualizaciones o decisiones del runtime. La persistencia debe ser incremental; no hay garantía de ejecutar un guardado final al apagarse. [5]

Al expirar una sala se invalidan las credenciales, se cierran conexiones y se elimina su almacenamiento temporal. La limpieza se prueba también después de un reinicio. No hay historial permanente de partidas ni tabla pública de récords.

## 13. Presupuesto de Cloudflare Free

Las cifras siguientes se consultaron en documentación oficial el 26 de diciembre de 2026. No se inspeccionó el plan ni el consumo actual de la cuenta de Roberto.

| Recurso | Cuota gratuita documentada | Uso en este diseño |
| --- | --- | --- |
| Worker dinámico | 100.000 solicitudes diarias; 10 ms de CPU por invocación | Acceso, validación y conexión; no física ni polling |
| Assets estáticos | Solicitudes gratuitas e ilimitadas | Cliente, estilos, mapas y sonidos |
| Durable Objects: solicitudes | 100.000 al día | Conexiones, mensajes, alarmas y control de cupos |
| Durable Objects: duración | 13.000 GB-s al día | Principalmente simulación activa |
| SQLite: lecturas | 5 millones de filas al día | Recuperación y metadatos |
| SQLite: escrituras | 100.000 filas al día | Checkpoints, plazas, alarmas y limpieza |
| Almacenamiento SQLite | 5 GB totales en Free | Datos temporales pequeños |

Las cuotas de recursos se comparten en la cuenta. Superar una cuota Free puede hacer fallar operaciones; los límites diarios de Durable Objects se restablecen a las 00:00 UTC. El plan Paid tiene un mínimo de US$5 al mes y no se activa como parte de este encargo. [1] [2]

### Cálculo conservador de una sala

Se usan cinco personas conectadas durante veinte minutos. Cada una tiene un presupuesto sostenido de cuatro mensajes por segundo y una ráfaga inicial de ocho mensajes.

```text
Mensajes de juego = 5 × (4 × 1.200 + 8) = 24.040 mensajes reales
Reserva completa de sala = 27.000 eventos de solicitud/mensaje
Margen por sala = 27.000 − 24.040 = 2.960 eventos
Duración activa = 0,128 GB × 1.200 s = 153,6 GB-s
```

El margen cubre acceso, vestíbulo, recuperación, alarmas y control de cupos. Es una reserva de diseño, no una medición. El límite acumulado incluye mensajes de todas las fases y conexiones recuperadas; recargar no reinicia el contador. Al acercarse al margen se reducen mensajes no esenciales y se avisa antes de cerrar.

La documentación aplica una conversión de 20 mensajes entrantes por una solicitud para facturación de cómputo de Durable Objects. Los mensajes salientes no se cobran como solicitudes. Esa conversión no modifica las métricas de mensajes reales. [1]

Para no basar la capacidad inicial en esa conversión, el piloto reserva cada mensaje entrante como un evento completo. Así, los 24.040 mensajes no se presentan como sólo 1.202 eventos disponibles en las métricas ni como una garantía de capacidad Free.

### Cálculo de tres reservas diarias

| Dimensión | Presupuesto inicial |
| --- | --- |
| Reserva de eventos | 81.000 al día, el 81% de la cuota nominal de solicitudes DO |
| Mensajes de juego a la tasa sostenida máxima | 72.120 mensajes reales al día |
| Duración activa | 460,8 GB-s al día |
| Duración con margen del 25% | 576 GB-s al día, aproximadamente el 4,43% de la cuota |
| Checkpoints periódicos | 240 escrituras de registro al día, antes de otros datos y alarmas |
| Objetivo interno de escrituras totales | Menos de 5.000 filas al día |
| Objetivo interno de solicitudes Worker | Menos de 5.000 al día de tráfico legítimo |

En este piloto el límite conservador de mensajes manda antes que la duración. El modo individual no consume estas reservas. Un menor número de humanos también reduce el tráfico entrante; la IA se simula dentro de la sala.

El margen que queda en la cuenta debe cubrir muPong, los laboratorios y cualquier otro servicio que comparta sus cuotas. Si el consumo existente es mayor, se reducen las reservas del nuevo juego antes de abrirlo. No se toma infraestructura ni una cuota propia de muPong como si estuvieran disponibles automáticamente.

Los rechazos por abuso también pueden consumir recursos de Cloudflare. Los límites de la aplicación ayudan a contener tráfico legítimo y conexiones ya admitidas, pero no garantizan disponibilidad de toda la cuenta frente a un ataque. Mantener Free evita contratar el plan Paid; no asegura servicio ilimitado.

## 14. Límites operativos del piloto

| Límite configurable | Propuesta |
| --- | --- |
| Reservas de sala nuevas | Tres por día UTC para todo el juego |
| Salas simultáneas admitidas | Dos, contando vestíbulo y partida |
| Conexiones jugadoras por sala | Cinco; una conexión con autoridad por plaza |
| Vestíbulo sin iniciar | Quince minutos |
| Simulación acumulada de sala | Veinte minutos, incluyendo revanchas |
| Tiempo absoluto desde primer inicio | Treinta minutos |
| Vida absoluta de sala desde creación | Sesenta minutos |
| Recuperación de personaje | Sesenta segundos, sin renovar un plazo ya iniciado |
| Mensaje cliente | Hasta 1 KiB; esquemas cerrados y sin campos arbitrarios |
| Tráfico sostenido por persona | Cuatro mensajes por segundo; ráfaga de ocho |
| Cola de salida por conexión | Hasta 64 KiB; descartar snapshots reemplazables antes de desconectar |
| Reintentos de reconexión | Espera creciente con variación aleatoria; hasta vencer el plazo |

El controlador de cupos reserva el presupuesto antes de aceptar una sala. Una reserva consumida no se devuelve automáticamente al salir, para evitar que crear y borrar salas eluda el presupuesto diario. Los cupos simultáneos se liberan al cerrar y mediante leases con vencimiento si ocurre un fallo.

Las salas no se alargan indefinidamente mediante pausas, reconexiones o revanchas. El modo individual sigue disponible cuando no hay cupos. La pantalla de entrada distingue «Salas ocupadas» de «Presupuesto diario agotado» y muestra cuándo se renuevan las reservas.

El contador del juego no representa el uso completo de la cuenta de Cloudflare. Antes de la apertura se comprobarán ambos. La primera prueba pública se limita a una sala y un grupo invitado; el máximo de dos simultáneas sólo se habilita después de la prueba de carga.

## 15. Seguridad y datos mínimos

Se validan pertenencia a la sala, personaje asignado, versión, secuencia y tamaño antes de mutar estado. Las consultas desconocidas se rechazan en el Worker antes de crear un objeto. Se verifican los orígenes HTTPS autorizados; CORS por sí solo no autoriza un WebSocket.

Los apodos se muestran como texto, sin interpretar HTML. Se limitan caracteres de control y longitud. La invitación sirve para acceder al vestíbulo; no permite recuperar personajes ni administrar otra sala. La credencial del anfitrión tampoco se mezcla con la invitación.

Las limitaciones de creación y entrada se aplican con las capacidades disponibles de Cloudflare y un presupuesto global. No se añaden servicios de pago para resolverlas. Un cliente modificado no puede asignarse puntos, alterar velocidades o enviar una posición como verdad del servidor.

No se recopilan correos, contraseñas, chat, perfiles ni analítica de comportamiento. Los diagnósticos no guardan invitaciones, secretos o contenido completo de mensajes. Se usan contadores agregados de consumo, errores y conexiones. Los registros operativos propios de Cloudflare se configuran de acuerdo con el plan disponible antes del despliegue.

## 16. Pruebas para considerar terminado el juego

### Reglas y experiencia local

Las pruebas verifican todos los puntos alcanzables, giros, túneles y contactos de cruce. Cubren cadenas de poder, fruta caducada, pérdida de vida, último punto y resultado. La misma semilla y entradas deben producir el mismo estado.

La partida individual debe funcionar sin llamadas a `/api/` ni `/ws`. Se comprueban las tres dificultades, silencio, pausa, cambio de foco y reinicio. El tutorial debe permitir aprender sin abrir sala.

### Multijugador y fallos

Se prueban dos y cinco clientes aislados. Deben coincidir mapa, objetos, vidas, fases y resultado. Dos solicitudes simultáneas nunca obtienen el mismo personaje. Una conexión antigua pierde autoridad al recuperar la plaza.

Se simulan 100 y 200 milisegundos de ida y vuelta, con variación de latencia. Girar y frenar deben responder de inmediato en el personaje propio. Se comprueban correcciones, capturas simultáneas y un único efecto por evento.

Las pruebas incluyen desconexión de cada rol, todas las personas ausentes, cambio de anfitrión y vencimiento de recuperación. También prueban reinicio del objeto, checkpoint atrasado, versión incompatible, invitación inválida, mensajes malformados y aislamiento entre salas.

### Cuotas y despliegue

Se mide una sala completa y después dos simultáneas. Se revisan solicitudes Worker, mensajes reales DO, duración y filas escritas en las métricas de Cloudflare. Se incluye el consumo de otras aplicaciones de la cuenta.

Se comprueba que el modo activo mantiene el consumo esperado y que las fases inactivas eliminan los temporizadores. Se prueban alarmas y borrado de datos. Un cierre por límite debe ser visible y no contar como derrota.

Después de un despliegue autorizado se juega desde dos computadoras distintas contra la URL HTTPS y WSS pública. Una prueba en localhost o dos pestañas locales no acredita juego por Internet. La publicación se bloquea si el presupuesto, la reconexión o la autoridad de resultados fallan.

### Navegación y preservación

Entrada, vestíbulo y resultados deben funcionar con teclado, foco visible y contraste suficiente. El sonido no será obligatorio para comprender estados. No habrá flashes rápidos y se respetará movimiento reducido en menús y efectos.

Se compara el portal antes y después: los archivos de `sitio/`, sus motores, las tres fichas vigentes y los laboratorios deben permanecer sin cambios durante el desarrollo independiente. Una futura ficha se añadirá por el generador del catálogo, nunca editando sólo su HTML de salida.

## 17. Orden de implementación posterior

| Etapa | Entregable y condición de cierre |
| --- | --- |
| 1. Núcleo local | Un mapa original, controles, IA, puntos, poderes, fruta y vidas con pruebas reproducibles |
| 2. Individual completo | Tres mapas iniciales, progresión, dificultades, tutorial y pantallas finales |
| 3. Sala privada | Worker, DO SQLite, invitación, selección exclusiva y personajes fijos |
| 4. Sincronización | Autoridad de servidor, predicción, eventos, pausas y reconexión |
| 5. Piloto Free | Cupos, expiración, mediciones y juego real entre computadoras |
| 6. Integración autorizada | Publicar el juego en un destino verificado y añadir su ficha al catálogo |

El primer destino previsto es un hostname nuevo de `workers.dev`, independiente de los existentes. No se declara una URL disponible ni se reserva un subdominio ahora. Usar después un dominio propio requiere un encargo de conexión separado.

La implementación conservará su código y configuración en un directorio o repositorio de juego independiente. La documentación permanece respaldada en el repositorio de computo.org. No se altera la configuración de publicación del portal para alojar el servidor del juego.

## Referencias

Las cinco fuentes son documentación técnica oficial de Cloudflare en inglés, consultada el 26 de diciembre de 2026. Los límites y precios proceden de esas páginas; las reglas del juego y los valores de piloto son propuestas propias. Las páginas son documentación actualizable, sin fecha de publicación editorial fija.

[1]: https://developers.cloudflare.com/durable-objects/platform/pricing/ "Cloudflare Docs — Durable Objects: Pricing; cuotas Free, duración, WebSockets y SQLite"
[2]: https://developers.cloudflare.com/workers/platform/pricing/ "Cloudflare Docs — Workers: Pricing; assets estáticos, solicitudes, CPU y plan Paid"
[3]: https://developers.cloudflare.com/durable-objects/platform/limits/ "Cloudflare Docs — Durable Objects: Limits; límites técnicos y almacenamiento"
[4]: https://developers.cloudflare.com/durable-objects/best-practices/websockets/ "Cloudflare Docs — Use WebSockets; API de hibernación, reconexión y attachments"
[5]: https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/ "Cloudflare Docs — Lifecycle of a Durable Object; temporizadores, reinicios y persistencia incremental"
