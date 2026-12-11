#!/usr/bin/env python3
"""Genera HTML estático. La lectura final no requiere Python ni JavaScript."""
from html import escape
from pathlib import Path
import json
import re
from herramientas.componentes import ROOT, SITE, PAGES, breadcrumbs, link, relative, save_page
from herramientas.contenido import load_chapter, slug, toc

CHAPTERS = [
    {'key': 'mecanica', 'file': 'origenes-computacion-mecanica.md', 'number': '01', 'label': 'Orígenes de la computación mecánica', 'period': 'Siglos XVII–XIX · con reconstrucciones posteriores', 'short_period': 'Del cálculo manual a Babbage', 'summary': 'Varillas, ruedas y tarjetas. Cómo se mecanizó la aritmética y surgió la idea de cambiar las instrucciones de una máquina.', 'theme': 'Orígenes del cálculo'},
    {'key': 'valvulas', 'file': 'era-electromecanica-valvulas.md', 'number': '02', 'label': 'De los relés a las primeras computadoras de válvulas', 'period': '1888–1951 · tabulación, relés y electrónica', 'short_period': 'De la electricidad al programa almacenado', 'summary': 'Contactos eléctricos, válvulas y memorias. Las distintas rutas que llevaron del tratamiento de datos a las primeras computadoras electrónicas.', 'theme': 'Evolución de las computadoras'},
]
TOPICS = [
    ('Orígenes del cálculo', 'Instrumentos, numeración y primeras máquinas para calcular.', 'mecanica', 'tint-mint'),
    ('Evolución de las computadoras', 'Relés, válvulas y nuevas formas de organizar el cálculo.', 'valvulas', 'tint-violet'),
    ('Componentes y arquitectura', 'Cómo se representan, guardan y transforman los datos.', None, ''),
    ('Software y programación', 'Algoritmos, lenguajes y formas de expresar instrucciones.', None, ''),
    ('Redes e Internet', 'Comunicación entre máquinas y construcción de redes.', None, ''),
    ('Inteligencia artificial y robótica', 'Modelos, automatización y máquinas que actúan.', None, ''),
    ('Aplicaciones de la computación', 'Usos científicos, administrativos y cotidianos.', None, ''),
    ('Computación y sociedad', 'Personas, trabajo, acceso y decisiones tecnológicas.', None, ''),
]


def chapter_cards(page, chapters):
    cards = []
    for info in CHAPTERS:
        key = info['key']
        available = key in chapters
        word_count = f'{chapters[key]["word_count"]:,}'.replace(',', '.') if available else ''
        status = '<span class="status">Lectura completa</span>' if available else '<span class="status status-pending">En preparación</span>'
        action = f'<a class="text-link" href="{link(page, key)}">Leer el capítulo {info["number"]} <span aria-hidden="true">→</span></a>' if available else '<p>Este capítulo se incorporará al cerrar la revisión.</p>'
        meta = f'{escape(info["short_period"])} · {word_count} palabras' if available else escape(info['short_period'])
        cards.append(f'''<article class="chapter-card"><div class="chapter-top"><span class="chapter-number" aria-hidden="true">{info['number']}</span>{status}</div><h3>{escape(info['label'])}</h3><p class="card-meta">{meta}</p><p>{escape(info['summary'])}</p>{action}</article>''')
    return '<div class="chapter-grid">' + ''.join(cards) + '</div>'


def topic_cards(page, chapters):
    cards = []
    for i, (title, summary, key, tint) in enumerate(TOPICS, start=1):
        available = key in chapters if key else False
        status = '<span class="status">Capítulo disponible</span>' if available else '<span class="status status-pending">Contenido pendiente</span>'
        action = f'<a class="text-link" href="{link(page, key)}">Entrar al tema <span aria-hidden="true">→</span></a>' if available else '<span class="card-meta">Ruta editorial prevista</span>'
        cards.append(f'<article class="topic-card {tint if available else ""}"><span class="topic-number">TEMA {i:02d}</span><h3>{escape(title)}</h3><p>{escape(summary)}</p>{status}{action}</article>')
    return '<div class="topic-grid">' + ''.join(cards) + '</div>'


def home(chapters):
    page = PAGES['inicio']
    main = f'''<main id="contenido" class="page-main container">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy"><p class="eyebrow">Historia de la computación, en español</p><h1 id="hero-title">Antes de la pantalla,<br><span class="highlight">muchas ideas.</span></h1><p>Un recorrido por las máquinas, las personas y los procedimientos que hicieron posible la computación. Empieza por una pregunta: ¿qué significa que una máquina calcule?</p><div class="button-row"><a class="button" href="{link(page, 'mecanica')}">Comenzar por los orígenes <span aria-hidden="true">→</span></a><a class="text-link" href="{link(page, 'cronologia')}">Recorrer los años</a></div></div>
        <figure class="hero-art"><img src="assets/img/roberto-guia.webp" alt="Roberto, nuestro guía, con gorra verde y una R roja en una nube blanca" width="640" height="640" fetchpriority="high"><figcaption class="hero-caption"><span>Roberto, tu guía</span><span>Una pregunta a la vez.</span></figcaption></figure>
      </section>
      <div class="fact-strip" aria-label="Estado de esta edición"><div><strong>{len(chapters):02d} capítulos</strong><span>Lecturas completas con referencias</span></div><div><strong>8 áreas temáticas</strong><span>Un mapa editorial para seguir creciendo</span></div><div><strong>HTML + CSS</strong><span>Maqueta estática, sin publicación</span></div></div>
      <section class="section" id="capitulos" aria-labelledby="chapters-title"><div class="section-heading"><div><p class="eyebrow">Empieza a leer</p><h2 id="chapters-title">Dos etapas, muchas conexiones.</h2></div><p>Cada capítulo incluye mecanismos explicados, cronología, glosario y actividades con respuestas.</p></div>{chapter_cards(page, chapters)}</section>
      <section class="section" aria-labelledby="topics-title"><div class="section-heading"><div><p class="eyebrow">El mapa del portal</p><h2 id="topics-title">Elige una pregunta.</h2></div><a class="text-link" href="{link(page, 'temas')}">Ver todos los temas <span aria-hidden="true">→</span></a></div>{topic_cards(page, chapters)}</section>
      <section class="section split" id="metodo" aria-labelledby="method-title"><div><p class="eyebrow">Fuentes y método</p><h2 id="method-title">Las afirmaciones tienen una historia detrás.</h2><p>La redacción es original. Los hechos se documentan con fuentes institucionales y especializadas que puedes consultar al final de cada capítulo.</p><p>Distinguimos un diseño de una máquina construida, y una demostración de su uso habitual. Tampoco reducimos la historia a una única «primera computadora».</p><a class="text-link" href="{link(page, 'mecanica') + '#referencias'}">Consultar las referencias del capítulo 1 <span aria-hidden="true">→</span></a></div><aside class="note-panel"><p class="eyebrow">Cómo utilizar esta edición</p><h3>Lee, compara y vuelve a preguntar.</h3><p>El índice de cada capítulo enlaza a sus secciones. Las tablas se pueden desplazar horizontalmente si falta espacio. Las infografías se pueden abrir a tamaño completo.</p><p>No hay una búsqueda simulada ni cuentas de usuario. Para encontrar una palabra, usa la función «Buscar en la página» de tu navegador.</p></aside></section>
      <section class="section" id="derechos" aria-labelledby="rights-title"><div class="split"><div><p class="eyebrow">Derechos y reutilización</p><h2 id="rights-title">Consultar una fuente no es copiarla.</h2></div><div><p>Este proyecto es independiente. No está afiliado a los museos citados. No reproduce sus textos, fotografías ni diseños editoriales.</p><p>Las infografías son originales y Roberto procede del personaje aportado por el propietario. La licencia general del portal deberá decidirse antes de una publicación. Los materiales de terceros conservan sus condiciones.</p><p>Esta entrega es una maqueta de trabajo. No implementa el CMS, la base de datos ni el circuito de publicación de la arquitectura propuesta.</p></div></div></section>
    </main>'''
    save_page('inicio', 'Antes de la pantalla, muchas ideas', 'Historia de la computación en español: dos capítulos completos, recorridos temáticos y cronología documentada.', main)


def themes(chapters):
    page = PAGES['temas']
    main = breadcrumbs(page, 'Historia por temas') + f'''<main id="contenido" class="page-main container"><header class="page-intro"><p class="eyebrow">Recorrido temático · 8 áreas</p><h1>La misma historia,<br><span class="highlight">distintas preguntas.</span></h1><p>Los temas conectan contenidos. Cada capítulo conserva una sola página; no se duplica por aparecer en varios recorridos.</p></header>{topic_cards(page, chapters)}<section class="section"><div class="section-heading"><div><p class="eyebrow">Disponible en esta edición</p><h2>Lecturas para empezar.</h2></div><p>Las áreas pendientes muestran el plan del portal, no páginas vacías ni contenido ficticio.</p></div>{chapter_cards(page, chapters)}</section></main>'''
    save_page('temas', 'Historia por temas', 'Ocho áreas temáticas y los capítulos disponibles de computo.org.', main)


def best_anchor(chapter, row):
    text = slug(row['title'])
    aliases = [('napier', 'napier'), ('schickard', 'schickard'), ('pascal', 'pascal'), ('leibniz', 'leibniz'), ('thomas', 'thomas'), ('lovelace', 'lovelace'), ('scheutz', 'scheutz'), ('hollerith', 'hollerith'), ('colossus', 'colossus'), ('eniac', 'eniac'), ('edsac', 'edsac'), ('univac', 'univac'), ('z3', 'z3'), ('baby', 'baby'), ('mark-i', 'mark'), ('analitica', 'analitica'), ('reconstruccion', 'reconstrucciones')]
    for needle, target in aliases:
        if needle in text:
            found = next((h['id'] for h in chapter['headings'] if target in slug(h['text'])), None)
            if found:
                return found
    return row['anchor']


def chronology(chapters):
    page = PAGES['cronologia']
    groups = [('mecanica', 'Cálculo mecánico', '1614–1849'), ('valvulas', 'Electricidad, relés y válvulas', '1888–1951'), ('reconstrucciones', 'Volver a construir el pasado', '1991–2002')]
    nav = ''.join(f'<a href="#{key}">{escape(label)}</a>' for key, label, _ in groups)
    body = []
    for group, label, span in groups:
        key = 'mecanica' if group == 'reconstrucciones' else group
        if key not in chapters:
            continue
        chapter = chapters[key]
        rows = []
        for row in chapter['chronology']:
            years = [int(x) for x in re.findall(r'\b\d{4}\b', row['date'])]
            modern = bool(years and min(years) >= 1991)
            if group == 'mecanica' and (modern or ('1890' in row['date'] and 'valvulas' in chapters)):
                continue
            if group == 'reconstrucciones' and not modern:
                continue
            href = link(page, key, best_anchor(chapter, row))
            detail = f'<p>{escape(row["detail"])}</p>' if row['detail'] else ''
            rows.append(f'<li class="timeline-item"><article class="timeline-card"><div class="timeline-date"><span>{escape(row["date"])}</span></div><div><h3>{escape(row["title"])}</h3>{detail}<a class="text-link" href="{href}">Leer el contexto y sus fuentes <span aria-hidden="true">→</span></a></div></article></li>')
        body.append(f'<section class="section" id="{group}"><div class="section-heading"><div><p class="eyebrow">{span}</p><h2>{escape(label)}</h2></div></div><ol class="timeline">{"".join(rows)}</ol></section>')
    main = breadcrumbs(page, 'Historia por años') + f'''<main id="contenido" class="page-main container"><header class="page-intro"><p class="eyebrow">Recorrido temporal</p><h1>Una fecha es<br><span class="highlight">el comienzo de una pregunta.</span></h1><p>Una publicación, una patente y una máquina en funcionamiento son hitos diferentes. Esta selección enlaza con la explicación y las fuentes de cada capítulo.</p></header><nav class="timeline-nav" aria-label="Periodos de la cronología">{nav}</nav>{''.join(body)}<aside class="note-panel"><h2>Selección, no historia exhaustiva.</h2><p>Los intervalos conservan la precisión de las fuentes. Las reconstrucciones modernas aparecen separadas de los proyectos originales. El portal ampliará este índice cuando incorpore más contenidos revisados.</p></aside></main>'''
    save_page('cronologia', 'Historia por años', 'Cronología documentada de la computación mecánica, electromecánica y de válvulas.', main)


def articles(chapters):
    for info in CHAPTERS:
        key = info['key']
        if key not in chapters:
            continue
        page, chapter = PAGES[key], chapters[key]
        other = 'valvulas' if key == 'mecanica' else 'mecanica'
        other_label = 'Siguiente: de los relés a las válvulas' if key == 'mecanica' else 'Anterior: los orígenes mecánicos'
        navigation = f'<a href="{link(page, "inicio", "capitulos")}">Todos los capítulos</a>'
        if other in chapters:
            navigation += f'<a href="{link(page, other)}">{other_label} <span aria-hidden="true">→</span></a>'
        download = relative(page, 'descargas/' + info['file'])
        main = breadcrumbs(page, info['label'], ('temas', 'Historia por temas')) + f'''<main id="contenido" class="page-main container"><header class="article-header"><p class="eyebrow">Capítulo {info['number']} · {escape(info['theme'])}</p><h1>{escape(chapter['title'])}</h1><p class="article-deck">{escape(info['summary'])}</p><div class="article-meta"><span>{escape(info['period'])}</span><span>{format(chapter['word_count'], ',').replace(',', '.')} palabras · lectura completa</span><span>Manus AI · 11 dic 2026</span></div><div class="button-row"><a class="text-link" href="{download}" download>Descargar el texto Markdown</a><a class="text-link" href="{link(page, 'cronologia')}">Situar en la cronología</a></div></header><div class="article-layout">{toc(chapter)}<article class="article-prose" aria-label="Texto completo del capítulo">{chapter['html']}<nav class="chapter-navigation" aria-label="Navegación entre capítulos">{navigation}</nav></article></div></main>'''
        save_page(key, chapter['title'], info['summary'], main, active='lecturas')
        portable = re.sub(r'(!\[[^\]]*\]\()[^)]+(\))', lambda m: m.group(1) + '../assets/img/' + Path(m.group(0).split('](', 1)[1][:-1]).stem + '.webp' + m.group(2), chapter['raw'])
        (SITE / 'descargas' / info['file']).write_text(portable, encoding='utf-8')


def template_page():
    page = PAGES['plantilla']
    example = escape('<article class="article-prose">\n  <h2 id="pregunta">Una pregunta concreta</h2>\n  <p>Explicación original con su evidencia.</p>\n</article>')
    main = breadcrumbs(page, 'Plantilla de artículo') + f'''<main id="contenido" class="page-main container"><header class="page-intro"><p class="eyebrow">Recurso para edición y desarrollo</p><h1>Una plantilla.<br><span class="highlight">Contenido con estructura.</span></h1><p>Este ejemplo documenta el módulo editorial. No es un capítulo histórico ni una página publicada del portal.</p></header><div class="article-layout"><aside class="article-sidebar"><details open><summary>En esta plantilla</summary><nav aria-label="Índice de la plantilla"><ol><li><a href="#estructura">Estructura semántica</a></li><li><a href="#reutilizacion">Cómo reutilizar</a></li><li><a href="#evidencia">Fuentes y evidencias</a></li><li><a href="#limites">Qué no implementa</a></li></ol></nav></details></aside><article class="article-prose"><h2 id="estructura">Estructura semántica</h2><p>Una cabecera presenta título, tema, periodo y estado editorial. Un índice enlaza a identificadores estables. El cuerpo conserva encabezados, tablas, ejemplos y fuentes en el HTML inicial.</p><pre><code>{example}</code></pre><h2 id="reutilizacion">Cómo reutilizar</h2><p>Edita el Markdown de <code>contenidos/</code> y regenera las páginas con <code>herramientas/generar.py</code>. La plantilla común está en <code>plantillas/base.html</code>; cabecera, pie y rutas se componen en <code>herramientas/componentes.py</code>. El navegador no ejecuta estos archivos Python.</p><p>También puedes editar directamente el HTML entregado. Una regeneración posterior sobrescribirá esas modificaciones: mantén una única fuente de verdad.</p><h2 id="evidencia">Fuentes y evidencias</h2><p>Las citas numéricas enlazan a una lista con títulos y URL completas. Cada figura incluye alternativa textual y pie. Las tablas tienen encabezados de columna y un contenedor desplazable por teclado.</p><p>Consulta una aplicación real de la plantilla en <a href="{link(page, 'mecanica')}">el capítulo mecánico completo</a>.</p><h2 id="limites">Qué no implementa</h2><p>Los módulos del sitio estático son de presentación y composición. El CMS, las revisiones privadas, los permisos de publicación, la base de datos y la búsqueda de servidor de la arquitectura recomendada siguen siendo trabajo futuro.</p><aside class="template-note"><p>Los textos pendientes deben señalarse como tales. No añadas una búsqueda que no busque, un formulario sin destino ni enlaces a fichas inexistentes.</p></aside></article></div></main>'''
    save_page('plantilla', 'Plantilla modular de artículo', 'Estructura y uso de la plantilla editorial estática de computo.org.', main)


def main():
    chapters = {}
    (SITE / 'descargas').mkdir(parents=True, exist_ok=True)
    for info in CHAPTERS:
        source = ROOT / 'contenidos' / info['file']
        if source.is_file():
            chapters[info['key']] = load_chapter(source, PAGES[info['key']])
    if 'mecanica' not in chapters:
        raise SystemExit('Falta el capítulo mecánico original.')
    home(chapters)
    themes(chapters)
    chronology(chapters)
    articles(chapters)
    template_page()
    routes = [{'path': '/' if key == 'inicio' else '/' + path, 'title': ('computo.org' if key == 'inicio' else key)} for key, path in PAGES.items() if key not in ('mecanica', 'valvulas') or key in chapters]
    (SITE / 'manus-routes.json').write_text(json.dumps({'routes': routes}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (SITE / 'robots.txt').write_text('User-agent: *\nDisallow: /\n', encoding='utf-8')
    print(f'Generadas {len(routes)} páginas estáticas, {len(chapters)} capítulos y sus referencias.')
    for key, chapter in chapters.items():
        print(f'  {key}: {chapter["word_count"]} palabras, {len(chapter["headings"])} secciones, {len(chapter["refs"])} fuentes, {len(chapter["chronology"])} hitos')


if __name__ == '__main__':
    main()
