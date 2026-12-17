"""Transformación de Markdown a HTML completo sin dependencias de lectura."""
from html import escape
from pathlib import Path
import re
import unicodedata
import markdown
from bs4 import BeautifulSoup
from PIL import Image
from herramientas.componentes import SITE, CATALOG, relative
from .bibliografia import metadata_for

REF_RE = re.compile(r'^\[(\d+)\]:\s+(\S+)\s+"([^"]+)"\s*$', re.MULTILINE)


def prepare_markdown(raw, ref_ids):
    """Evita que Markdown interprete [1] [2] como un enlace de referencia."""
    body = REF_RE.sub('', raw)
    parts = re.split(r'(```.*?```|`[^`\n]*`)', body, flags=re.DOTALL)
    for index in range(0, len(parts), 2):
        def replace(match):
            number = match.group(1)
            if number not in ref_ids:
                return match.group(0)
            return f'<a class="citation" href="#fuente-{number}" aria-label="Fuente {number}">[{number}]</a>'
        parts[index] = re.sub(r'(?<!!)\[(\d+)\](?![(:])', replace, parts[index])
    return ''.join(parts)


def slug(value):
    value = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', value).strip('-') or 'seccion'


def load_chapter(path, page):
    """Conserva todo el contenido; solo reorganiza su presentación semántica."""
    raw = Path(path).read_text(encoding='utf-8')
    refs = REF_RE.findall(raw)
    ref_ids = {r[0] for r in refs}
    if len(ref_ids) != len(refs):
        raise ValueError(f'Referencias duplicadas en {path}')
    info = next((item for item in CATALOG if item['file'] == Path(path).name), None)
    metadata = {str(item['id']): item for item in metadata_for(info, refs)} if info else {}
    body = prepare_markdown(raw, ref_ids)
    soup = BeautifulSoup(markdown.markdown(body, extensions=['tables', 'fenced_code', 'sane_lists']), 'html.parser')
    h1 = soup.find('h1')
    if h1 is None:
        raise ValueError(f'Capítulo sin título: {path}')
    title = h1.get_text(' ', strip=True)
    h1.decompose()  # El título íntegro se imprime en la cabecera del artículo.
    headings = []
    used = set()
    for h in soup.find_all(['h2', 'h3', 'h4']):
        candidate = slug(h.get_text(' ', strip=True))
        identity, i = candidate, 2
        while identity in used:
            identity, i = f'{candidate}-{i}', i + 1
        used.add(identity)
        h['id'] = identity
        if h.name == 'h2':
            headings.append({'id': identity, 'text': h.get_text(' ', strip=True)})
    for a in soup.find_all('a', href=True):
        text, href = a.get_text(strip=True), str(a['href'])
        if text in ref_ids:
            a['href'] = '#fuente-' + text
            a['class'] = 'citation'
            a['aria-label'] = 'Fuente ' + text
            a.string = '[' + text + ']'
        elif href.startswith('/home/ubuntu/'):
            a['href'] = relative(page, 'descargas/' + Path(href).name)
    for citation in soup.select('a.citation'):
        citation['data-pagefind-ignore'] = 'all'
    for image in list(soup.find_all('img')):
        source = str(image.get('src', ''))
        managed = source.startswith('/manus-storage/public/')
        target = source if managed else 'assets/img/' + Path(source).stem + '.webp'
        asset = SITE / target
        if managed:
            image['src'] = target
            image['width'], image['height'] = '2048', '1152'
        else:
            if not asset.is_file():
                raise FileNotFoundError(f'Recurso ausente: {asset}')
            image['src'] = relative(page, target)
            with Image.open(asset) as im:
                image['width'], image['height'] = str(im.width), str(im.height)
        image['loading'], image['decoding'] = 'lazy', 'async'
        parent = image.parent
        if parent is not None and parent.name == 'p':
            caption_node = parent.find_next_sibling()
            figure = soup.new_tag('figure', attrs={'class': 'infographic'})
            parent.replace_with(figure)
            figure.append(image.extract())
            opener = soup.new_tag('a', href=target if managed else relative(page, target), attrs={'class': 'figure-open'})
            opener.string = 'Abrir la infografía a tamaño completo'
            figure.append(opener)
            if caption_node and caption_node.name == 'p' and caption_node.find('em'):
                caption = soup.new_tag('figcaption')
                for item in list(caption_node.contents):
                    caption.append(item.extract())
                figure.append(caption)
                caption_node.decompose()
    for table in soup.find_all('table'):
        previous = table.find_previous(['h2', 'h3'])
        label = previous.get_text(' ', strip=True) if previous is not None else 'comparación'
        wrapper = soup.new_tag('div', attrs={'class': 'table-wrap', 'tabindex': '0', 'role': 'region', 'aria-label': 'Tabla: ' + label})
        table.wrap(wrapper)
        for th in table.find_all('th'):
            th['scope'] = 'col'
    first = soup.find('p')
    if first and ('Autor' in first.get_text() or 'computo.org' in first.get_text()):
        note = soup.new_tag('details', attrs={'class': 'editorial-note'})
        note['data-pagefind-ignore'] = 'all'
        summary = soup.new_tag('summary')
        summary.string = 'Ficha editorial y estado del contenido'
        note.append(summary)
        first.replace_with(note)
        note.append(first)
    reference_heading = next((h for h in soup.find_all('h2') if 'referencias' in h.get_text().lower()), None)
    if reference_heading is None:
        reference_heading = soup.new_tag('h2', id='referencias')
        reference_heading.string = 'Referencias'
        soup.append(reference_heading)
        headings.append({'id': 'referencias', 'text': 'Referencias'})
    old_identity = reference_heading.get('id')
    reference_heading['id'] = 'referencias'
    reference_heading['data-pagefind-ignore'] = 'all'
    for heading in headings:
        if heading['id'] == old_identity:
            heading['id'] = 'referencias'
    ol = soup.new_tag('ol', attrs={'class': 'references-list'})
    ol['data-pagefind-ignore'] = 'all'
    for number, url, ref_title in refs:
        li = soup.new_tag('li', id='fuente-' + number, value=number)
        a = soup.new_tag('a', href=url)
        a.string = ref_title
        li.append(a)
        address = soup.new_tag('span', attrs={'class': 'source-url'})
        address.string = url
        li.append(address)
        item = metadata.get(number)
        if item:
            fields = [('Institución', item.get('institution')), ('Idioma', item.get('language')),
                      ('Publicación', item.get('published')), ('Consulta', item.get('accessed'))]
            meta = soup.new_tag('span', attrs={'class': 'source-meta'})
            meta.string = ' · '.join(label + ': ' + str(value) for label, value in fields if value)
            li.append(meta)
        ol.append(li)
    reference_heading.insert_after(ol)
    chronology = []
    chrono_h = next((h for h in soup.find_all('h2') if 'cronolog' in h.get_text().lower()), None)
    if chrono_h:
        table = chrono_h.find_next('table')
        if table:
            for tr in table.select('tbody tr'):
                cells = tr.find_all('td')
                if len(cells) >= 2:
                    detail = ' '.join(c.get_text(' ', strip=True) for c in cells[2:])
                    detail = re.sub(r'\[\d+\]', '', detail).strip()
                    identity = 'hito-' + str(len(chronology) + 1)
                    tr['id'] = identity
                    date = re.sub(r'\[\d+\]', '', cells[0].get_text(' ', strip=True)).strip()
                    event = re.sub(r'\[\d+\]', '', cells[1].get_text(' ', strip=True)).strip()
                    chronology.append({'date': date, 'title': event, 'detail': detail, 'anchor': identity})
    return {'title': title, 'html': str(soup), 'headings': headings, 'chronology': chronology, 'word_count': len(raw.split()), 'raw': raw, 'refs': refs}


def toc(chapter):
    links = ''.join(f'<li><a href="#{escape(h["id"])}">{escape(h["text"])}</a></li>' for h in chapter['headings'])
    return f'<aside class="article-sidebar"><details open><summary>En este capítulo</summary><nav aria-label="Índice del capítulo"><ol>{links}</ol></nav></details></aside>'
