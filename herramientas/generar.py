#!/usr/bin/env python3
"""Generación del portal estático desde artículos y bibliografía."""
from html import escape
from pathlib import Path
import json
import re
from herramientas.componentes import ROOT, SITE, PAGES, CATALOG, breadcrumbs, link, relative, save_page
from herramientas.contenido import load_chapter, slug, toc
from .bibliografia import collect_sources, metadata_for
from .juego_criptografia import generate_game
from herramientas.busqueda import generate_search
from herramientas.indexar_busqueda import build_index
from herramientas.catalogo_juegos import generate_catalog

CHAPTERS = CATALOG
TOPICS = [
    ('Orígenes del cálculo', 'Instrumentos, numeración y primeras máquinas para calcular.', 'tint-mint'),
    ('Evolución de las computadoras', 'Del relé al microprocesador y a la computadora personal.', 'tint-violet'),
    ('Componentes y arquitectura', 'Semiconductores, memoria, paralelismo y cómputo cuántico.', 'tint-blue'),
    ('Software y programación', 'Lenguajes, sistemas operativos y software de vuelo.', 'tint-peach'),
    ('Redes e Internet', 'Paquetes, protocolos y la construcción de la Web.', 'tint-mint'),
    ('Inteligencia artificial y robótica', 'Modelos, aprendizaje y formas de automatizar tareas.', 'tint-violet'),
    ('Aplicaciones de la computación', 'Espacio, ciencia y centros de cálculo.', 'tint-blue'),
    ('Computación y sociedad', 'Personas, equipos, acceso y experiencias regionales.', 'tint-peach'),
]


def number(value):
    return format(value, ',').replace(',', '.')


def intro(eyebrow, title, description):
    return f'<header class="page-intro"><p class="eyebrow">{escape(eyebrow)}</p><h1>{title}</h1><p>{escape(description)}</p></header>'


def section(title, body, identity=''):
    anchor = f' id="{identity}"' if identity else ''
    return f'<section class="section"{anchor}><h2>{escape(title)}</h2>{body}</section>'


def chapter_cards(page, chapters, selected=None):
    cards = []
    for info in CHAPTERS:
        key = info['key']
        if key not in chapters or (selected is not None and key not in selected):
            continue
        chapter = chapters[key]
        cards.append(f'<article class="chapter-card"><div class="chapter-top"><span class="chapter-number" aria-hidden="true">{info["number"]}</span><span class="status">Lectura completa</span></div><h3>{escape(info["label"])}</h3><p class="card-meta">{escape(info["short_period"])} · {number(chapter["word_count"])} palabras · {len(chapter["refs"])} fuentes</p><p>{escape(info["summary"])}</p><a class="text-link" href="{link(page, key)}">Leer el capítulo {info["number"]} <span aria-hidden="true">→</span></a></article>')
    return '<div class="chapter-grid">' + ''.join(cards) + '</div>'


def topic_cards(page, chapters):
    cards = []
    for i, (title, summary, tint) in enumerate(TOPICS, 1):
        count = sum(info['key'] in chapters and title in info['themes'] for info in CHAPTERS)
        status = f'<span class="status">{count} lecturas disponibles</span>' if count else '<span class="status status-pending">Contenido pendiente</span>'
        action = f'<a class="text-link" href="{link(page, "temas", slug(title))}">Explorar el tema <span aria-hidden="true">→</span></a>' if count else '<span class="card-meta">Ruta editorial prevista</span>'
        cards.append(f'<article class="topic-card {tint if count else ""}"><span class="topic-number">TEMA {i:02d}</span><h3>{escape(title)}</h3><p>{escape(summary)}</p>{status}{action}</article>')
    return '<div class="topic-grid">' + ''.join(cards) + '</div>'


def lab_cards(page):
    return f'''<div class="chapter-grid lab-grid"><article class="note-panel"><p class="eyebrow">Laboratorio espacial</p><h3>El teclado del Apollo. Las decisiones de una nave.</h3><p>Prueba el DSKY con Virtual AGC y Luminary099. El vuelo docente y el panel Neptun son modelos educativos separados.</p><a class="button" href="https://lab.computo.org/">Abrir el laboratorio espacial <span aria-hidden="true">↗</span></a></article><article class="note-panel tint-violet"><p class="eyebrow">Laboratorio Linux</p><h3>Una terminal verde. Un Linux real.</h3><p>Aprende con el tutorial, explora los comandos y prueba imágenes y gráficas CSV. La sesión vive en RAM y se descarta al reiniciar.</p><a class="button" href="{relative(page, 'linux/')}">Abrir Linux <span aria-hidden="true">→</span></a><p><a class="text-link" href="https://lab.computo.org/linux/">Acceso directo al laboratorio Linux ↗</a></p></article><article class="note-panel tint-peach"><p class="eyebrow">Juego integrado · Respuesta inmediata</p><h3>Sala de claves. Descifra y comprueba.</h3><p>Tres misiones de César, sustitución y huellas SHA-256. Pistas, tutorial y práctica sin límite de tiempo; sin cuentas ni envío de mensajes.</p><a class="button" href="{link(page, 'juego_cripto')}">Jugar a Sala de claves <span aria-hidden="true">→</span></a></article></div>'''


def home(chapters, sources):
    page = PAGES['inicio']
    hero = f'''<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow">Historia de la computación, en español</p><h1 id="hero-title">Antes de la pantalla,<br><span class="highlight">muchas ideas.</span></h1><p>Máquinas, personas y procedimientos. Un recorrido para entender cómo funciona el cómputo, de dónde viene y qué preguntas siguen abiertas.</p><div class="button-row"><a class="button" href="{link(page, 'lecturas')}">Explorar los capítulos <span aria-hidden="true">→</span></a><a class="text-link" href="{link(page, 'cronologia')}">Recorrer los años</a></div></div><figure class="hero-art"><img src="assets/img/roberto-guia.webp" alt="Roberto, nuestro guía, con gorra verde y una R roja en una nube blanca" width="640" height="640" fetchpriority="high"><figcaption class="hero-caption"><span>Roberto, tu guía</span><span>Una pregunta a la vez.</span></figcaption></figure></section>'''
    stats = f'<div class="fact-strip" aria-label="Estado de esta edición"><div><strong>{len(chapters):02d} capítulos</strong><span>Lecturas completas en español</span></div><div><strong>{len(sources)} fuentes únicas</strong><span>Referencias por artículo y en un índice general</span></div><div><strong>2 laboratorios</strong><span>Espacio y Linux, ya disponibles</span></div></div>'
    labs = section('La historia también se puede explorar.', lab_cards(page), 'laboratorios')
    games = section('Tres juegos. Distintas maneras de pensar.', f'<div class="note-panel tint-violet games-entry"><div><p class="eyebrow">Juegos de Roberto + Manus</p><h3>Catmine, Pong clásico y muPong.</h3><p>Resuelve un buscaminas con gatos, juega contra la IA o invita a un amigo. El catálogo explica los controles y abre cada juego en su aplicación original, sin incrustarlo en el portal.</p></div><a class="button" href="{link(page, "juegos")}">Explorar los juegos <span aria-hidden="true">→</span></a></div>', 'juegos')
    featured = [key for key in ('mecanica', 'valvulas', 'ia', 'cuantica', 'nube', 'criptografia') if key in chapters]
    readings = section('Del cálculo mecánico a los nuevos modelos.', f'<p><a class="text-link" href="{link(page, "lecturas")}">Ver las {len(chapters)} lecturas →</a></p>' + chapter_cards(page, chapters, featured), 'capitulos')
    themes_body = section('Elige una pregunta.', topic_cards(page, chapters))
    method = section('Las afirmaciones tienen una historia detrás.', f'<div class="split"><div><p>La redacción es original. Cada artículo enlaza sus afirmaciones con documentos institucionales, académicos y especializados. Las fuentes extranjeras se leen y se sintetizan en español; no se reproducen sus textos.</p><p>Una publicación, un prototipo y un producto comercial son acontecimientos distintos. Las explicaciones conservan esas diferencias y los aportes de personas y equipos.</p><a class="button button-secondary" href="{link(page, "referencias")}">Abrir el índice general de referencias</a></div><aside class="note-panel"><h3>Lee, compara y vuelve a preguntar.</h3><p>Los capítulos incluyen índices, cronologías, glosarios y actividades. Los temas reúnen artículos sin duplicarlos. <a href="{link(page, "buscar")}">Busca palabras en todos los capítulos</a> para encontrar su explicación y saltar a una sección.</p><p>Las tablas se pueden desplazar y las infografías abrir a tamaño completo. No hay cuentas ni servicios de IA en el buscador.</p></aside></div>', 'metodo')
    rights = section('Consultar una fuente no es copiarla.', '<p>Este proyecto es independiente y no está afiliado a los museos citados. No reproduce sus textos, fotografías ni diseños editoriales. Las infografías son originales; Roberto procede del personaje aportado por el propietario.</p><p>Una referencia bibliográfica no concede permiso para reutilizar un recurso. Las condiciones de las fuentes se mantienen. La licencia general del portal deberá decidirse antes del lanzamiento definitivo.</p><p>Esta es una edición de trabajo del portal estático. El dominio principal aún no se ha migrado; los laboratorios públicos continúan en lab.computo.org.</p>', 'derechos')
    save_page('inicio', 'Historia del cómputo en español', 'Historia del cómputo: capítulos originales, cronología, referencias, juegos y acceso a los laboratorios espacial y Linux.', '<main id="contenido" class="page-main container">' + hero + stats + labs + games + readings + themes_body + method + rights + '</main>')


def themes(chapters):
    page = PAGES['temas']
    body = intro('Recorrido temático · 8 áreas', 'La misma historia,<br><span class="highlight">distintas preguntas.</span>', 'Cada artículo conserva una sola página aunque forme parte de varios recorridos.') + topic_cards(page, chapters)
    for title, summary, _ in TOPICS:
        selected = [info['key'] for info in CHAPTERS if info['key'] in chapters and title in info['themes']]
        if selected:
            body += section(title, '<p>' + escape(summary) + '</p>' + chapter_cards(page, chapters, selected), slug(title))
    save_page('temas', 'Historia por temas', 'Ocho áreas para recorrer la historia del cómputo, sus mecanismos, personas y aplicaciones.', breadcrumbs(page, 'Historia por temas') + '<main id="contenido" class="page-main container">' + body + '</main>')


def chapter_index(chapters):
    page = PAGES['lecturas']
    body = intro(f'Biblioteca de lecturas · {len(chapters)} capítulos', 'De los mecanismos<br><span class="highlight">a los sistemas.</span>', 'Lecturas completas, originales y documentadas. Puedes seguir la secuencia o entrar por el tema que te interesa. Los capítulos iniciales se conservan íntegros.') + chapter_cards(page, chapters)
    save_page('lecturas', 'Capítulos de historia del cómputo', 'Biblioteca de capítulos originales en español con referencias, cronologías, glosarios y ejercicios.', breadcrumbs(page, 'Capítulos') + '<main id="contenido" class="page-main container">' + body + '</main>')


def best_anchor(chapter, row):
    words = {word for word in slug(row['title']).split('-') if len(word) > 3}
    scores = [(len(words & set(slug(h['text']).split('-'))), h['id']) for h in chapter['headings'] if 'cronolog' not in h['id']]
    if scores:
        score, anchor = max(scores)
        if score >= 2:
            return anchor
    return row['anchor']


def dated_rows(chapters):
    result = []
    for info in CHAPTERS:
        chapter = chapters.get(info['key'])
        if not chapter:
            continue
        for row in chapter['chronology']:
            years = re.findall(r'(?<!\d)(?:1\d{3}|20\d{2})(?!\d)', row['date'])
            if years:
                result.append((int(years[0]), info['key'], row))
    return sorted(result, key=lambda item: (item[0], item[2]['date'], item[1]))


def chronology(chapters):
    page = PAGES['cronologia']
    periods = [('antes-1950', 'Hasta 1949', 0, 1949), ('1950-1975', '1950–1975', 1950, 1975), ('1976-1999', '1976–1999', 1976, 1999), ('2000-2014', '2000–2014', 2000, 2014), ('2015-2026', '2015–2026', 2015, 2026)]
    all_rows = dated_rows(chapters)
    body = intro(f'Recorrido temporal · {len(all_rows)} entradas', 'Una fecha es<br><span class="highlight">el comienzo de una pregunta.</span>', 'Cada acontecimiento enlaza a su explicación y documentación. Un mismo año puede aparecer en varios capítulos por razones diferentes.')
    body += '<nav class="timeline-nav" aria-label="Periodos de la cronología">' + ''.join(f'<a href="#{key}">{label}</a>' for key, label, _, _ in periods) + '</nav>'
    for group, label, low, high in periods:
        rows = []
        for year, key, row in all_rows:
            if low <= year <= high:
                chapter = chapters[key]
                rows.append(f'<li class="timeline-item"><article class="timeline-card"><div class="timeline-date"><span>{escape(row["date"])}</span></div><div><p class="card-meta">{escape(chapter["title"])}</p><h3>{escape(row["title"])}</h3><p>{escape(row["detail"])}</p><a class="text-link" href="{link(page, key, best_anchor(chapter, row))}">Leer el contexto y sus fuentes →</a></div></article></li>')
        body += section(label, f'<p>{len(rows)} acontecimientos documentados</p><ol class="timeline">{"".join(rows)}</ol>', group)
    body += '<aside class="note-panel"><h2>Fechas con contexto.</h2><p>Los intervalos conservan la precisión de cada artículo. Las reconstrucciones modernas se identifican como tales. Esta cronología es una selección documentada, no una lista de prioridades absolutas.</p></aside>'
    save_page('cronologia', 'Historia del cómputo por años', 'Cronología documentada de máquinas, software, Internet, IA, cuántica y espacio, con enlaces a los capítulos.', breadcrumbs(page, 'Historia por años') + '<main id="contenido" class="page-main container">' + body + '</main>')


def references_page(chapters, sources):
    page = PAGES['referencias']
    body = intro(f'Biblioteca de fuentes · {len(sources)} URL únicas', 'La historia,<br><span class="highlight">con sus referencias.</span>', 'Todas las fuentes de las lecturas, reunidas por institución o autor. Cada entrada enlaza al documento y a los artículos que lo citan. Una URL compartida aparece una sola vez.')
    body += f'<a class="button button-secondary" href="{relative(page, "descargas/referencias.json")}" download>Descargar el catálogo bibliográfico JSON</a>'
    article_links = ''.join(f'<li><a href="{link(page, info["key"], "referencias")}">{escape(chapters[info["key"]]["title"])}</a> · {len(chapters[info["key"]]["refs"])} fuentes</li>' for info in CHAPTERS if info['key'] in chapters)
    body += section('Referencias por artículo', '<ul class="reference-article-list">' + article_links + '</ul>', 'por-articulo')
    body += '<aside class="note-panel"><h2>Consulta, traducción y derechos</h2><p>Los artículos sintetizan información en español con redacción original. Las fuentes mantienen sus derechos; enlazarlas no autoriza a copiar sus textos o imágenes.</p><p>Las fechas de consulta de los capítulos originales se conservan. Los campos que entonces no se registraron se identifican como tales; no se presentan como una nueva verificación.</p><p>Para buscar un título o una institución utiliza «Buscar en la página» del navegador.</p></aside>'
    groups = {}
    for source in sources:
        groups.setdefault(source.get('institution') or 'Institución no registrada', []).append(source)
    anchors = {institution: 'institucion-' + str(i) for i, institution in enumerate(groups, 1)}
    nav = ''.join(f'<li><a href="#{anchors[institution]}">{escape(institution)}</a> ({len(items)})</li>' for institution, items in groups.items())
    body += section('Índice de instituciones y autores', '<ul class="institution-index">' + nav + '</ul>', 'instituciones')
    for institution, items in groups.items():
        cards = []
        for source in items:
            dates = sorted({use['accessed'] for use in source['usages'] if use.get('accessed')})
            usages = ''.join(f'<li><a href="{link(page, use["key"], "fuente-" + str(use["id"]))}">{escape(use["article"])} · referencia [{use["id"]}]</a></li>' for use in source['usages'])
            fields = [('Idioma', source.get('language') or 'No registrado en la edición original'), ('Consulta', ', '.join(dates)), ('Tipo de fuente', source.get('source_type', '')), ('Publicación', source.get('published') or 'Sin fecha registrada'), ('Contenido documentado', source.get('supports', '')), ('Uso del material', source.get('rights', ''))]
            details = ''.join(f'<dt>{escape(label)}</dt><dd>{escape(str(value))}</dd>' for label, value in fields)
            cards.append(f'<article class="source-card"><h3><a href="{escape(source["url"], quote=True)}">{escape(source["title"])}</a></h3><p class="card-meta">Consulta: {escape(", ".join(dates))}</p><p class="source-url">{escape(source["url"])}</p><details><summary>Datos bibliográficos y artículos que la utilizan</summary><dl>{details}</dl><ul class="source-usages">{usages}</ul></details></article>')
        body += section(institution, '<div class="source-list">' + ''.join(cards) + '</div>', anchors[institution])
    save_page('referencias', 'Referencias de historia del cómputo', 'Índice general de fuentes documentales, académicas e institucionales con metadatos y enlaces a cada artículo.', breadcrumbs(page, 'Referencias') + '<main id="contenido" class="page-main container">' + body + '</main>')
    (SITE / 'descargas/referencias.json').write_text(json.dumps(sources, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def articles(chapters):
    available = [info for info in CHAPTERS if info['key'] in chapters]
    article_targets = {Path(PAGES[item['key']]).name: PAGES[item['key']] for item in available}
    for index, info in enumerate(available):
        key = info['key']
        page, chapter = PAGES[key], chapters[key]
        navigation = f'<a href="{link(page, "lecturas")}">Todos los capítulos</a>'
        for offset, label in [(-1, 'Anterior'), (1, 'Siguiente')]:
            neighbor = index + offset
            if 0 <= neighbor < len(available):
                other = available[neighbor]
                navigation += f'<a href="{link(page, other["key"])}">{label}: {escape(other["label"])}</a>'
        download = relative(page, 'descargas/' + info['file'])
        ref_name = Path(info['file']).stem + '-referencias.json'
        body = f'<header class="article-header"><p class="eyebrow">Capítulo {info["number"]} · {escape(" / ".join(info["themes"]))}</p><h1>{escape(chapter["title"])}</h1><p class="article-deck">{escape(info["summary"])}</p><div class="article-meta"><span>{escape(info["period"])}</span><span>{number(chapter["word_count"])} palabras · {len(chapter["refs"])} fuentes</span><span>Manus AI · {info["date"]}</span></div><div class="button-row"><a class="text-link" href="{download}" download>Descargar el texto Markdown</a><a class="text-link" href="{relative(page, "descargas/" + ref_name)}" download>Descargar sus referencias</a><a class="text-link" href="{link(page, "referencias")}">Índice general de fuentes</a><a class="text-link" href="{link(page, "cronologia")}">Situar en la cronología</a></div></header>'
        if key == 'criptografia':
            body += f'<aside class="note-panel tint-peach"><h2>Prueba los mecanismos con mensajes ficticios.</h2><p>Sala de claves responde al instante en tu navegador. Sus cifrados clásicos son ejercicios; no ejecuta una IA ni rompe criptografía moderna. La actividad es opcional y este capítulo sigue disponible sin JavaScript.</p><a class="button" href="{link(page, "juego_cripto")}">Abrir el juego de criptografía →</a></aside>'
        body = body.replace('<h1>', '<h1 data-pagefind-body data-pagefind-meta="title">', 1)
        body += f'<div class="article-layout">{toc(chapter)}<article class="article-prose" data-pagefind-body aria-label="Texto completo del capítulo">{chapter["html"]}<nav class="chapter-navigation" aria-label="Navegación entre capítulos">{navigation}</nav></article></div>'
        related = [other for other in available if other['key'] != key and set(other['themes']) & set(info['themes'])][:3]
        connected = {'nube': ('redes', 'datos', 'memoria'), 'criptografia': ('ia', 'cuantica', 'redes'), 'videojuegos': ('personales', 'software', 'memoria')}
        if key in connected:
            related = [other for target in connected[key] for other in available if other['key'] == target]
        if related:
            links = ''.join(f'<li><a href="{link(page, other["key"])}">{escape(other["label"])}</a></li>' for other in related)
            body += section('Lecturas conectadas', '<ul>' + links + '</ul>')
        save_page(key, chapter['title'], info['summary'], breadcrumbs(page, info['label'], ('lecturas', 'Capítulos')) + '<main id="contenido" class="page-main container">' + body + '</main>', active='lecturas')
        def portable_image(match):
            target = match.group(2)
            if not target.startswith('/manus-storage/public/'):
                target = '../assets/img/' + Path(target).stem + '.webp'
            return match.group(1) + target + match.group(3)
        portable = re.sub(r'(!\[[^\]]*\]\()([^)]+)(\))', portable_image, chapter['raw'])
        def portable_internal_link(match):
            target, separator, anchor = match.group(2).partition('#')
            if target in article_targets:
                target = relative('descargas/' + info['file'], article_targets[target])
            elif target.startswith('../../descargas/'):
                target = relative('descargas/' + info['file'], target.removeprefix('../../'))
            return match.group(1) + target + separator + anchor + match.group(3)
        portable = re.sub(r'(?<!!)(\[[^\]]*\]\()([^)]+)(\))', portable_internal_link, portable)
        (SITE / 'descargas' / info['file']).write_text(portable, encoding='utf-8')
        (SITE / 'descargas' / ref_name).write_text(json.dumps(metadata_for(info, chapter['refs']), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def laboratories(chapters):
    page = PAGES['laboratorios']
    body = intro('Dos laboratorios publicados y un juego integrado', 'Prueba las ideas<br><span class="highlight">desde el navegador.</span>', 'Espacio y Linux abren aplicaciones separadas en lab.computo.org. Sala de claves se encuentra dentro de esta edición del portal. No requieren instalar software.') + lab_cards(page)
    body += section('Espacio: emulación y modelos educativos', '<p>El DSKY utiliza Virtual AGC con Luminary099. El entorno de vuelo docente está separado: no se presenta como un alunizaje controlado íntegramente por ese software. Neptun es un panel educativo, no una emulación de la CPU Argon-16.</p><p>El tutorial distingue teclas, estados y prácticas para comprender la operación. Los motores existentes no se alteran con esta ampliación editorial.</p>')
    body += section('Linux: aprende sin guardar una sesión', '<p>El sistema Linux real se ejecuta por emulación v86. Ofrece terminal verde, tutorial y un catálogo amplio de comandos, incluido banner. El visor adjunto permite imágenes y gráficas CSV; no es un sistema gráfico histórico VT100.</p><p>La red está apagada por defecto. El acceso educativo opcional permite sólo cuatro hosts autorizados mediante una pasarela HTTPS; no es Internet general ni incluye SSH. Los archivos viven en RAM y se descartan al reiniciar. Las exportaciones se descargan manualmente.</p>')
    body += section('Sala de claves: criptografía clásica e integridad', '<p>Los controles actualizan el descifrado o la huella inmediatamente. Son tres misiones locales, no una sala multijugador. Hay práctica sin límite y contrarreloj opcional con pausa. SHA-256 utiliza Web Crypto en una conexión HTTPS o localhost; los cifrados clásicos no sirven para proteger secretos reales.</p><p>El juego no envía mensajes, no almacena puntuaciones y no ejecuta un modelo de IA. La lectura principal funciona sin JavaScript. Los laboratorios externos no se modifican.</p>')
    connections = ''.join(f'<li><a href="{link(page, key)}">{escape(chapters[key]["title"])}</a></li>' for key in ('espacio', 'software', 'criptografia') if key in chapters)
    if connections:
        body += section('Lecturas para acompañar la práctica', '<ul>' + connections + '</ul>')
    save_page('laboratorios', 'Laboratorios y juego de criptografía', 'Acceso a los laboratorios espacial y Linux y al juego integrado Sala de claves; tutoriales y límites.', breadcrumbs(page, 'Laboratorios') + '<main id="contenido" class="page-main container">' + body + '</main>')


def template_page():
    page = PAGES['plantilla']
    body = intro('Recurso de edición', 'Una plantilla.<br><span class="highlight">Contenido con estructura.</span>', 'La fuente única es el Markdown del artículo, el catálogo de contenidos y su bibliografía JSON. El HTML permite leer sin Python ni JavaScript.')
    body += section('Estructura del capítulo', '<p>Título, ficha editorial, explicación por secciones, cronología, glosario, actividades y referencias. Cada cita numérica corresponde a una definición con URL y título.</p>', 'estructura')
    body += section('Cómo editar', '<p>Edita contenidos/ y referencias/. Regenera con <code>python3 -m herramientas.generar</code> y comprueba con <code>python3 -m herramientas.comprobar</code>. El catálogo mantiene rutas, temas y fechas. Editar sólo sitio/ pierde los cambios en la siguiente generación.</p>', 'reutilizacion')
    body += section('Evidencia y derechos', f'<p>Registrar institución, idioma, consulta y hechos respaldados. Consultar documentos extranjeros y sintetizarlos en español no implica republicar su prosa. Los recursos gráficos de terceros requieren sus propios permisos.</p><p>Consulta un ejemplo en <a href="{link(page, "mecanica")}">el capítulo mecánico</a> y la relación documental en <a href="{link(page, "referencias")}">el índice general de referencias</a>.</p>', 'evidencia')
    body += section('Alcance del portal', '<p>No se implementan CMS, cuentas, base de datos ni búsqueda de servidor. Los laboratorios son aplicaciones separadas. Esta plantilla es una guía editorial, no un capítulo histórico.</p>', 'limites')
    save_page('plantilla', 'Plantilla editorial del portal', 'Guía de estructura, referencias, derechos y generación de capítulos del portal estático.', breadcrumbs(page, 'Plantilla de artículo') + '<main id="contenido" class="page-main container">' + body + '</main>')


def linux_entry():
    page = PAGES['linux']
    body = intro('Laboratorio Linux', 'Abriendo la terminal Linux.', 'El laboratorio se abre en lab.computo.org/linux/. Si tu navegador no cambia de página, utiliza el enlace siguiente.')
    body += '<p><a class="button" href="https://lab.computo.org/linux/">Continuar al laboratorio Linux ↗</a></p><p>La sesión se ejecuta en RAM y se descarta al reiniciar. Este acceso no modifica el laboratorio.</p>'
    save_page('linux', 'Abrir el laboratorio Linux', 'Acceso a la terminal Linux educativa publicada en lab.computo.org/linux/.', breadcrumbs(page, 'Linux') + '<main id="contenido" class="page-main container">' + body + '</main>', page_assets='  <meta http-equiv="refresh" content="0; url=https://lab.computo.org/linux/">')


def main():
    chapters = {}
    (SITE / 'descargas').mkdir(parents=True, exist_ok=True)
    for info in CHAPTERS:
        source = ROOT / 'contenidos' / info['file']
        if source.is_file():
            chapters[info['key']] = load_chapter(source, PAGES[info['key']])
    if not {'mecanica', 'valvulas'} <= chapters.keys():
        raise SystemExit('Falta un capítulo original.')
    sources = collect_sources(chapters, CHAPTERS)
    design_source = ROOT / 'diseno/animacion-memoria'
    design_target = SITE / 'descargas/animacion-memoria'
    design_target.mkdir(parents=True, exist_ok=True)
    for filename in ('guion-tecnico.md', 'vinetas-ram.webp', 'vinetas-hdd.webp', 'manifiesto.json'):
        source = design_source / filename
        if source.is_file():
            (design_target / filename).write_bytes(source.read_bytes())
    home(chapters, sources)
    themes(chapters)
    chapter_index(chapters)
    chronology(chapters)
    references_page(chapters, sources)
    articles(chapters)
    laboratories(chapters)
    template_page()
    generate_game()
    linux_entry()
    generate_search(len(chapters))
    generate_catalog()
    base = {'inicio': 'Inicio', 'temas': 'Historia por temas', 'cronologia': 'Historia por años', 'lecturas': 'Capítulos', 'referencias': 'Referencias', 'laboratorios': 'Laboratorios', 'plantilla': 'Plantilla editorial', 'juego_cripto': 'Sala de claves · Juego de criptografía', 'linux': 'Abrir Linux', 'buscar': 'Buscar en los capítulos', 'juegos': 'Juegos: Catmine, Pong clásico y muPong'}
    routes = [{'path': '/' if key == 'inicio' else '/' + PAGES[key], 'title': title} for key, title in base.items()]
    routes += [{'path': '/' + PAGES[key], 'title': chapter['title']} for key, chapter in chapters.items()]
    (SITE / 'manus-routes.json').write_text(json.dumps({'routes': routes}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (SITE / 'robots.txt').write_text('User-agent: *\nDisallow: /\n', encoding='utf-8')
    build_index()
    print(f'Generadas {len(routes)} páginas, {len(chapters)} capítulos, {len(sources)} fuentes únicas y {len(dated_rows(chapters))} hitos.')
    for key, chapter in chapters.items():
        print(f'  {key}: {chapter["word_count"]} palabras, {len(chapter["headings"])} secciones, {len(chapter["refs"])} fuentes, {len(chapter["chronology"])} hitos')


if __name__ == '__main__':
    main()
