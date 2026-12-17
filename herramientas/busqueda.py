"""Página de búsqueda opcional; el índice y la interfaz se sirven localmente."""
from hashlib import sha256
from herramientas.componentes import ROOT, PAGES, breadcrumbs, link, relative, save_page


def generate_search(chapter_count):
    page = PAGES['buscar']
    script_version = sha256((ROOT / 'sitio/assets/js/busqueda.mjs').read_bytes()).hexdigest()[:12]
    body = f'''<header class="page-intro"><p class="eyebrow">Biblioteca · {chapter_count} capítulos completos</p><h1>Busca una palabra.<br><span class="highlight">Encuentra su historia.</span></h1><p>Personas, máquinas, lenguajes e ideas. Busca en el texto de los capítulos y salta a la sección que te interesa.</p></header>
    <section class="search-panel" aria-labelledby="search-heading">
      <h2 id="search-heading">Buscar en los capítulos</h2>
      <form id="search-form" role="search" action="{link(page, 'buscar')}" method="get">
        <label for="search-query">¿Qué quieres encontrar?</label>
        <div class="search-controls"><input id="search-query" name="q" type="search" maxlength="160" placeholder="Por ejemplo: memoria, Turing o Apollo" aria-describedby="search-help" autocomplete="off" spellcheck="false"><button class="button" type="submit">Buscar</button><button class="button button-secondary" id="search-clear" type="button" hidden>Limpiar</button></div>
        <p id="search-help">Busca palabras completas, con o sin tilde. Si escribes varias, el capítulo debe contenerlas todas. Usa comillas para una frase en ese orden. No se sustituyen palabras que no existen por otras parecidas; no es un asistente de IA.</p>
      </form>
      <div class="search-examples" id="search-examples" hidden><span>Prueba con:</span><button type="button" data-query="memoria">memoria</button><button type="button" data-query="Turing">Turing</button><button type="button" data-query="Apollo">Apollo</button><button type="button" data-query="criptografía">criptografía</button></div>
      <p id="search-status" role="status" aria-live="polite" aria-atomic="true">Escribe una palabra para empezar.</p>
      <noscript><p class="note-panel tint-peach">El buscador necesita JavaScript. Puedes <a href="{link(page, 'lecturas')}">recorrer los capítulos</a>, <a href="{link(page, 'temas')}">explorar los temas</a> o buscar dentro de cada lectura con la función «Buscar en la página» del navegador.</p></noscript>
    </section>
    <section class="search-results" id="search-results" aria-labelledby="results-heading" aria-busy="false">
      <h2 id="results-heading" tabindex="-1">Resultados</h2>
      <ol id="search-list" class="search-list"></ol>
      <button id="search-more" class="button button-secondary" type="button" hidden>Mostrar más capítulos</button>
    </section>
    <aside class="search-note"><h2>Del resultado a la explicación.</h2><p>Cada resultado muestra el capítulo y hasta tres secciones con coincidencias. Abre una sección para leer el contexto, las ilustraciones y sus fuentes. La bibliografía completa sigue disponible en cada artículo y en <a href="{link(page, 'referencias')}">Referencias</a>.</p><p>Pagefind busca en tu navegador con archivos de este sitio, sin servicios de IA ni almacenamiento de tus consultas por esta interfaz. No introduzcas información sensible: si compartes una búsqueda, sus palabras aparecen en la URL. La búsqueda no incluye el contenido interno de los laboratorios externos.</p><p class="card-meta">Motor de búsqueda: Pagefind · <a href="{relative(page, 'assets/licencias/pagefind.txt')}">Licencia MIT</a></p></aside>'''
    assets = f'''  <link rel="stylesheet" href="{relative(page, 'assets/css/busqueda.css')}">
  <script type="module" src="{relative(page, 'assets/js/busqueda.mjs')}?v={script_version}"></script>'''
    save_page('buscar', 'Buscar en la historia del cómputo', 'Búsqueda de texto completo en los capítulos de computo.org, con fragmentos y enlaces a sus secciones.', breadcrumbs(page, 'Buscar') + '<main id="contenido" class="page-main container search-page">' + body + '</main>', page_assets=assets)
