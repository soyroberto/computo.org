"""Componentes de compilación: no se ejecutan en el navegador."""
from html import escape
from pathlib import Path
from string import Template
import json
import posixpath

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'sitio'
CATALOG = json.loads((ROOT / 'contenidos/catalogo.json').read_text(encoding='utf-8'))
PAGES = {
    'inicio': 'index.html',
    'temas': 'historia/temas/index.html',
    'cronologia': 'historia/por-anos/index.html',
    'lecturas': 'historia/articulos/index.html',
    'referencias': 'referencias/index.html',
    'laboratorios': 'laboratorios/index.html',
    'juego_cripto': 'laboratorios/criptografia/index.html',
    'juegos': 'juegos/index.html',
    'linux': 'linux/index.html',
    'plantilla': 'plantillas/articulo.html',
    'buscar': 'buscar/index.html',
}
PAGES.update({item['key']: 'historia/articulos/' + Path(item['file']).stem + '.html' for item in CATALOG})


def relative(page, target):
    """Enlaces explícitos que también funcionan al abrir un archivo local."""
    return posixpath.relpath(target, posixpath.dirname(page) or '.')


def link(page, key, fragment=''):
    return relative(page, PAGES[key]) + (('#' + fragment) if fragment else '')


def header(page, active):
    labels = [('inicio', 'Inicio'), ('temas', 'Por temas'), ('cronologia', 'Por años'), ('lecturas', 'Capítulos'), ('referencias', 'Referencias'), ('laboratorios', 'Laboratorios'), ('juegos', 'Juegos'), ('linux', 'Linux'), ('buscar', 'Buscar')]
    nav = []
    for key, label in labels:
        href = relative(page, 'linux/') if key == 'linux' else link(page, key)
        current = ' aria-current="page"' if key == active else ''
        nav.append(f'        <a href="{href}"{current}>{label}</a>')
    return f'''  <!-- Componente: cabecera / navegación principal -->
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="{link(page, 'inicio')}" aria-label="computo.org, inicio"><span class="brand-mark" aria-hidden="true">[c]</span>computo<span>.org</span></a>
      <nav class="main-nav" aria-label="Navegación principal">
{chr(10).join(nav)}
      </nav>
    </div>
  </header>'''


def footer(page):
    return f'''  <!-- Componente: pie / método y estado editorial -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div><h2>COMPUTO.ORG</h2><p>Historia de la computación en español.<br>Explicaciones claras. Fuentes a la vista.</p><p><span class="status">Edición de trabajo · portal en ampliación</span></p></div>
        <div><h2>RECORRIDOS</h2><ul><li><a href="{link(page, 'temas')}">Explorar por temas</a></li><li><a href="{link(page, 'cronologia')}">Explorar por años</a></li><li><a href="{link(page, 'lecturas')}">Leer los capítulos</a></li><li><a href="{link(page, 'referencias')}">Consultar las referencias</a></li></ul></div>
        <div><h2>LEER Y EXPERIMENTAR</h2><ul><li><a href="https://lab.computo.org/">Laboratorio espacial</a></li><li><a href="https://lab.computo.org/linux/">Laboratorio Linux</a></li><li><a href="{link(page, 'juegos')}">Juegos de Roberto + Manus</a></li><li><a href="{link(page, 'inicio', 'derechos')}">Derechos y reutilización</a></li><li><a href="{link(page, 'plantilla')}">Plantilla de artículo</a></li></ul></div>
      </div>
      <div class="footer-bottom"><span>Edición: 12 de diciembre de 2026 · Redacción: Manus AI</span><span>Sin CMS, cuentas ni seguimiento en el código entregado.</span></div>
    </div>
  </footer>'''


def breadcrumbs(page, label, middle=None):
    items = [f'<li><a href="{link(page, "inicio")}">Inicio</a></li>']
    if middle:
        items.append(f'<li><a href="{link(page, middle[0])}">{escape(middle[1])}</a></li>')
    items.append(f'<li aria-current="page">{escape(label)}</li>')
    return '<nav class="breadcrumbs container" aria-label="Ruta de navegación"><ol>' + ''.join(items) + '</ol></nav>'


def save_page(key, title, description, main, active=None, page_assets=''):
    page = PAGES[key]
    root = relative(page, '.')
    template = Template((ROOT / 'plantillas/base.html').read_text(encoding='utf-8'))
    html = template.substitute(title=escape(title), description=escape(description, quote=True), root=root, header=header(page, active or key), main=main, footer=footer(page), page_assets=page_assets)
    output = SITE / page
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding='utf-8')
    return output
