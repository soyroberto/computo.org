"""Catálogo estático: describe juegos externos sin ejecutar sus motores."""
from html import escape

from .componentes import PAGES, breadcrumbs, link, save_page

GAMES = (
    {
        'key': 'catmine',
        'title': 'Catmine',
        'kind': 'Lógica · Buscaminas con gatos',
        'tint': 'tint-mint',
        'url': 'https://catmine-kvkjcu.manus.space/',
        'description': 'Revela casillas, interpreta las pistas y marca dónde crees que se esconden los gatos. Elige entre las dificultades Beginner, Intermediate y Expert.',
        'controls': 'Clic izquierdo para revelar una casilla; clic derecho para marcarla.',
        'compatibility': 'Recomendado en computadora con ratón. El soporte táctil y móvil no está verificado.',
    },
    {
        'key': 'pong-clasico',
        'title': 'Pong clásico',
        'kind': 'Reflejos · Persona o demostración',
        'tint': 'tint-peach',
        'url': 'https://sgqstfcb.manus.space/',
        'description': 'Juega contra un oponente controlado por el programa o mira una partida IA contra IA. Ajusta la dificultad, el tipo de pelota y el sonido.',
        'controls': 'Flechas arriba y abajo (↑ / ↓) para mover la paleta, según la interfaz actual. Start Game inicia la partida.',
        'compatibility': 'Recomendado en computadora con teclado. No se promete control táctil en móviles.',
    },
    {
        'key': 'mupong',
        'title': 'muPong',
        'kind': 'En compañía · Invitación por enlace',
        'tint': 'tint-violet',
        'url': 'https://pong-invite-multiplayer.roberto-9c5.workers.dev/',
        'description': 'Invita a un amigo con un enlace y juega usando un apodo, sin crear una cuenta. También conserva los modos contra IA y de demostración entre oponentes automáticos.',
        'controls': 'En el modo online: K para subir, J para bajar y P para pausar.',
        'compatibility': 'Escritorio por ahora: computadora con teclado. El modo online necesita conexión y otro participante; no incluye controles móviles.',
    },
)


def game_cards():
    cards = []
    for number, game in enumerate(GAMES, 1):
        title = escape(game['title'])
        url = escape(game['url'], quote=True)
        cards.append(f'''<article class="game-card note-panel {game['tint']}" id="{game['key']}" aria-labelledby="titulo-{game['key']}">
  <div class="chapter-top"><span class="topic-number">JUEGO {number:02d}</span><span class="status">Aplicación externa</span></div>
  <p class="eyebrow">{escape(game['kind'])}</p>
  <h2 id="titulo-{game['key']}">{title}</h2>
  <p>{escape(game['description'])}</p>
  <dl class="game-details">
    <dt>Controles</dt><dd>{escape(game['controls'])}</dd>
    <dt>Compatibilidad</dt><dd>{escape(game['compatibility'])}</dd>
  </dl>
  <div class="game-action"><a class="button" href="{url}" aria-label="Jugar a {title}">Jugar <span aria-hidden="true">↗</span></a>
  <p class="game-url">{url}</p></div>
</article>''')
    return '<div class="game-grid">' + '\n'.join(cards) + '</div>'


def generate_catalog():
    page = PAGES['juegos']
    body = '''<header class="page-intro"><p class="eyebrow">Juegos de Roberto + Manus · Tres formas de jugar</p>
<h1>Elige un juego.<br><span class="highlight">Prueba sus reglas.</span></h1>
<p>Busca gatos, devuelve la pelota o invita a un amigo. Este catálogo reúne tres juegos independientes: cada botón abre la aplicación completa en su alojamiento original.</p></header>'''
    body += '<nav class="timeline-nav" aria-label="Elegir un juego">' + ''.join(
        f'<a href="#{game["key"]}">{escape(game["title"])}</a>' for game in GAMES) + '</nav>'
    body += game_cards()
    body += f'''<section class="section" id="historia"><h2>De la historia a la partida.</h2>
<div class="split"><div><p>Pong clásico y muPong son recreaciones contemporáneas, no emulaciones de la máquina de Atari de 1972. El capítulo de videojuegos explica cómo se relacionan controles, reglas, estado e imagen.</p>
<a class="text-link" href="{link(page, 'videojuegos')}">Leer la historia de los videojuegos <span aria-hidden="true">→</span></a></div>
<aside class="note-panel tint-blue"><h3>Antes de abrir un juego</h3><p>El catálogo se puede leer y recorrer sin JavaScript. Los juegos son aplicaciones separadas y pueden necesitar JavaScript y conexión. Sus controles y compatibilidad se describen arriba; que el catálogo se adapte al móvil no garantiza que un juego admita controles táctiles.</p><p>No necesitas iniciar ninguna partida para continuar leyendo el portal.</p></aside></div></section>'''
    save_page('juegos', 'Juegos: Catmine, Pong clásico y muPong',
              'Tres juegos de Roberto + Manus: buscaminas con gatos, Pong clásico y muPong por invitación. Controles, compatibilidad y enlaces a las aplicaciones completas.',
              breadcrumbs(page, 'Juegos') + '<main id="contenido" class="page-main container">' + body + '</main>')
