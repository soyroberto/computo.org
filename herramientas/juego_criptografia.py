"""Actividad local opcional: la única ruta del portal con módulos JavaScript."""
from string import Template
from herramientas.componentes import ROOT, PAGES, breadcrumbs, link, relative, save_page


def generate_game():
    page = PAGES['juego_cripto']
    template = Template((ROOT / 'plantillas/criptografia.html').read_text(encoding='utf-8'))
    body = template.substitute(chapter_link=link(page, 'criptografia'),
                               labs_link=link(page, 'laboratorios'))
    styles = relative(page, 'assets/css/cripto-juego.css')
    module = relative(page, 'assets/js/cripto-juego.mjs')
    assets = f'  <link rel="stylesheet" href="{styles}">\n  <script type="module" src="{module}"></script>'
    return save_page('juego_cripto', 'Sala de claves · Juego de criptografía',
                     'Tres misiones educativas de César, sustitución y SHA-256 con respuesta inmediata, pistas y práctica sin límite.',
                     breadcrumbs(page, 'Sala de claves', ('laboratorios', 'Laboratorios')) + body,
                     active='laboratorios', page_assets=assets)
