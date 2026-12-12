"""Bibliografía estructurada de cada artículo y catálogo global por URL."""
from pathlib import Path
import json
from herramientas.componentes import ROOT


def metadata_for(info, refs):
    path = ROOT / 'referencias' / (Path(info['file']).stem + '.json')
    registered = json.loads(path.read_text(encoding='utf-8')) if path.is_file() else []
    by_id = {str(item['id']): item for item in registered}
    result = []
    for number, url, title in refs:
        item = by_id.get(number)
        if item is not None:
            if item['url'] != url or item['title'] != title:
                raise ValueError(f'Bibliografía no coincide con el Markdown: {info["file"]}, fuente {number}')
            item = dict(item)
        else:
            if info['key'] not in ('mecanica', 'valvulas'):
                raise ValueError(f'Faltan metadatos bibliográficos: {info["file"]}, fuente {number}')
            # No fingir una nueva apertura ni una licencia de las fuentes antiguas.
            institution = title.split(' — ', 1)[0].split(': ', 1)[0]
            item = {'id': int(number), 'url': url, 'title': title, 'institution': institution,
                    'language': '', 'published': '', 'accessed': '2026-12-11',
                    'source_type': 'Referencia de la edición original',
                    'supports': 'Consultar las citas del capítulo original.',
                    'rights': 'Referencia conservada; los materiales mantienen sus condiciones propias.'}
        result.append(item)
    return result


def collect_sources(chapters, catalog):
    unique = {}
    for info in catalog:
        chapter = chapters.get(info['key'])
        if not chapter:
            continue
        for item in metadata_for(info, chapter['refs']):
            usage = {'key': info['key'], 'article': chapter['title'], 'id': int(item['id']),
                     'accessed': item.get('accessed', ''), 'language': item.get('language', ''),
                     'supports': item.get('supports', '')}
            if item['url'] not in unique:
                unique[item['url']] = dict(item, usages=[])
            unique[item['url']]['usages'].append(usage)
    return sorted(unique.values(), key=lambda row: (row.get('institution', '').casefold(), row['title'].casefold(), row['url']))
