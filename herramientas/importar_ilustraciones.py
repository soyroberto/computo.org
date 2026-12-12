#!/usr/bin/env python3
"""Descarga una vez las imágenes gestionadas para una comprobación visual local.

No sondea ni espera generación. La descarga no demuestra que los píxeles sean
finales: revisar las imágenes antes de incorporarlas al catálogo local.
"""
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import argparse
import hashlib
import json
import os
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def download(item, directory, api_url, key):
    object_key = item['managed_url'].removeprefix('/manus-storage/')
    address = api_url.rstrip('/') + '/v1/storage/presign/get?' + urlencode({'path': object_key})
    request = Request(address, headers={'Authorization': 'Bearer ' + key})
    with urlopen(request, timeout=30) as response:
        result = json.load(response)
    if result.get('error') or not result.get('url'):
        raise RuntimeError('No se obtuvo la dirección de descarga: ' + str(result.get('error', item['id'])))
    # La dirección firmada no se imprime ni se guarda como referencia pública.
    with urlopen(result['url'], timeout=60) as response:
        data = response.read(20 * 1024 * 1024 + 1)
    if len(data) > 20 * 1024 * 1024:
        raise ValueError('La imagen supera el límite de importación.')
    with Image.open(BytesIO(data)) as image:
        image.verify()
    with Image.open(BytesIO(data)) as image:
        dimensions = list(image.size)
    target = directory / item['local_filename']
    target.write_bytes(data)
    return {'id': item['id'], 'path': str(target), 'bytes': len(data),
            'dimensions': dimensions, 'sha256': hashlib.sha256(data).hexdigest(),
            'visual_verification': 'pending'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--directory', default='/tmp/computo-ilustraciones-finales')
    args = parser.parse_args()
    api_url, key = os.environ.get('MANUS_API_URL'), os.environ.get('MANUS_API_KEY')
    if not api_url or not key:
        raise SystemExit('El API de almacenamiento del proyecto no está disponible.')
    directory = Path(args.directory).resolve()
    directory.mkdir(parents=True, exist_ok=True)
    items = json.loads((ROOT / 'investigacion/ilustraciones.json').read_text())
    with ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(lambda item: download(item, directory, api_url, key), items))
    (directory / 'descargas.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(results, ensure_ascii=False, indent=2))
    print('Comprobar los píxeles finales antes de incorporar; no repetir para sondear generación.')


if __name__ == '__main__':
    main()
