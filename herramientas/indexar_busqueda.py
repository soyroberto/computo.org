"""Construye la búsqueda estática local después de generar todas las páginas.

Uso: python3 -m herramientas.indexar_busqueda [--site DIRECTORIO]
Instalación editorial: python3 -m pip install -r requirements-edicion.txt
No inicia servidores, no modifica HTML ni necesita Node o acceso a red al indexar.
Documentación oficial: https://pagefind.app/docs/installation/
Opciones: https://pagefind.app/docs/config-options/
"""
from argparse import ArgumentParser
from html.parser import HTMLParser
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'sitio'
PAGEFIND_VERSION = '1.6.0'
ARTICLE_GLOB = 'historia/articulos/*.html'


class _BodyMarker(HTMLParser):
    """Detecta atributos reales, no menciones en comentarios o ejemplos HTML."""

    def __init__(self):
        super().__init__()
        self.found = False

    def handle_starttag(self, tag, attrs):
        if any(name == 'data-pagefind-body' for name, _ in attrs):
            self.found = True

    handle_startendtag = handle_starttag


def _check_dependencies():
    for package in ('pagefind', 'pagefind-bin-extended'):
        try:
            installed = version(package)
        except PackageNotFoundError as exc:
            raise RuntimeError(
                f'Falta {package}. Ejecuta python3 -m pip install '
                '-r requirements-edicion.txt.'
            ) from exc
        if installed != PAGEFIND_VERSION:
            raise RuntimeError(
                f'{package} debe ser {PAGEFIND_VERSION}, no {installed}. '
                'Ejecuta python3 -m pip install -r requirements-edicion.txt.'
            )


def build_index(site_dir: str | Path = SITE) -> Path:
    """Indexa los artículos marcados y devuelve la ruta absoluta a pagefind/.

    Llamar una sola vez, después de escribir todas las páginas, y sin builds
    concurrentes. Sólo lee historia/articulos/*.html del sitio indicado.
    data-pagefind-body delimita el texto; data-pagefind-ignore excluye citas,
    bibliografía y navegación. No elimina ni modifica meta robots/noindex.

    Construye con la CLI oficial del wrapper Python en un directorio temporal.
    Sólo sustituye el bundle anterior si la CLI termina correctamente y el
    manifiesto contiene todas las páginas marcadas, en español. La sustitución
    elimina TODO el bundle anterior (incluidos fragmentos huérfanos); no guardar
    archivos propios dentro de pagefind/. Un fallo de indexación conserva el
    bundle anterior y propaga el error para detener la generación/publicación.
    """
    site = Path(site_dir).expanduser().resolve()
    if not site.is_dir():
        raise NotADirectoryError(f'No existe el directorio del sitio: {site}')
    output = site / 'pagefind'
    if output.is_symlink() or (output.exists() and not output.is_dir()):
        raise ValueError(f'El destino debe ser un directorio normal: {output}')

    marked_pages = 0
    for page in sorted(site.glob(ARTICLE_GLOB)):
        parser = _BodyMarker()
        parser.feed(page.read_text(encoding='utf-8'))
        parser.close()
        marked_pages += int(parser.found)
    if not marked_pages:
        # Pagefind indexaría páginas completas si no hubiera ninguna marca.
        raise ValueError(
            f'No hay artículos con data-pagefind-body en {site / ARTICLE_GLOB}. '
            'Genera primero las páginas con el marcado de búsqueda.'
        )
    _check_dependencies()

    # No heredar PAGEFIND_SERVE, rutas, selectores ni otro binario del entorno.
    # El cwd temporal impide cargar por sorpresa pagefind.yml del repositorio.
    environment = {
        key: value for key, value in os.environ.items()
        if not key.startswith('PAGEFIND_')
    }
    with TemporaryDirectory(prefix='.pagefind-build-', dir=site.parent) as tmp:
        work = Path(tmp)
        bundle = work / 'pagefind'
        command = [
            sys.executable, '-m', 'pagefind',
            '--site', str(site),
            '--output-path', str(bundle),
            '--glob', ARTICLE_GLOB,
        ]
        subprocess.run(command, cwd=work, env=environment, check=True, timeout=120)
        entry = json.loads((bundle / 'pagefind-entry.json').read_text(encoding='utf-8'))
        languages = entry.get('languages', {})
        if (entry.get('version') != PAGEFIND_VERSION
                or set(languages) != {'es'}
                or languages['es'].get('page_count') != marked_pages):
            raise RuntimeError(
                f'Índice inesperado: se esperaban {marked_pages} artículos en es '
                f'con Pagefind {PAGEFIND_VERSION}; manifiesto: {entry!r}'
            )
        for asset in ('pagefind.js', 'wasm.es.pagefind'):
            if not (bundle / asset).is_file():
                raise RuntimeError(f'El bundle no contiene el recurso local {asset}')

        # La API de Pagefind puede absorber fallos de descarga de un bloque y
        # devolver cero coincidencias. La interfaz verifica estos archivos antes
        # de la primera consulta para no confundir un error de red con un vacío.
        core = ['pagefind-entry.json',
                f'pagefind.{languages["es"]["hash"]}.pf_meta', 'wasm.es.pagefind']
        indexes = sorted(path.relative_to(bundle).as_posix()
                         for path in (bundle / 'index').glob('*.pf_index'))
        if not indexes:
            raise RuntimeError('El índice no contiene bloques de búsqueda.')
        for name in core + indexes:
            asset = bundle / name
            if not asset.is_file() or asset.is_symlink() or asset.stat().st_size == 0:
                raise RuntimeError(f'Recurso del índice ausente o vacío: {name}')
        manifest = {'version': 1, 'pagefind_version': PAGEFIND_VERSION,
                    'core': core, 'indexes': indexes}
        (bundle / 'computo-assets.json').write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

        previous = work / 'anterior'
        if output.exists():
            output.rename(previous)
        try:
            bundle.rename(output)
        except OSError:
            if previous.exists():
                previous.rename(output)
            raise
        # TemporaryDirectory elimina el índice anterior y cualquier huérfano.
    return output


def main() -> int:
    parser = ArgumentParser(description='Genera el bundle local de Pagefind.')
    parser.add_argument('--site', type=Path, default=SITE,
                        help='Directorio HTML generado (por defecto: sitio/ del proyecto).')
    args = parser.parse_args()
    try:
        output = build_index(args.site)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as exc:
        print(f'No se pudo generar la búsqueda: {exc}', file=sys.stderr)
        return 1
    print(f'Búsqueda estática generada en {output}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
