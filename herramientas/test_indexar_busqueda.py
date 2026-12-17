"""Pruebas aisladas; nunca generan ni indexan sitio/ del repositorio.

Ejecutar: python3 -m unittest herramientas.test_indexar_busqueda -v
Requieren las dependencias editoriales y ejecutan el binario real de Pagefind.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch
import gzip
import json
import os
import subprocess
import sys

from herramientas.indexar_busqueda import ROOT, build_index


def _html(title, text):
    return f'''<!doctype html><html lang="es"><head>
<meta name="robots" content="noindex, nofollow"><title>Título navegador</title>
</head><body><nav data-pagefind-ignore>navegacionfantasma</nav>
<h1 data-pagefind-body data-pagefind-meta="title">{title}</h1>
<article data-pagefind-body><p>{text}<sup data-pagefind-ignore>citafantasma</sup></p>
<aside data-pagefind-ignore>bibliografiafantasma</aside></article>
<footer>piefantasma</footer></body></html>'''


def _fragments(bundle):
    # Formato del bundle generado por la versión fijada; no es una API pública.
    return [json.loads(gzip.decompress(path.read_bytes()).decode('utf-8')
                       .removeprefix('pagefind_dcd'))
            for path in sorted((bundle / 'fragment').glob('*.pf_fragment'))]


class BuildIndexTests(TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory(prefix='computo-búsqueda prueba-')
        self.addCleanup(self.temp.cleanup)
        self.site = Path(self.temp.name) / 'salida española'
        self.articles = self.site / 'historia/articulos'
        self.articles.mkdir(parents=True)
        self.article = self.articles / 'memoria.html'
        self.article.write_text(_html('Memoria magnética',
                                      'Los núcleos magnéticos conservan información.'),
                                encoding='utf-8')

    def test_real_index_and_complete_replacement(self):
        other = self.articles / 'redes.html'
        other.write_text(_html('Redes de computadoras',
                               'Los paquetes transportan información por Internet.'),
                         encoding='utf-8')
        (self.articles / 'index.html').write_text(
            '<html lang="es"><body>catalogofantasma</body></html>', encoding='utf-8')
        # Una página marcada fuera de las lecturas tampoco debe entrar.
        (self.site / 'buscar.html').write_text(
            _html('Buscador', 'buscadorfantasma'), encoding='utf-8')
        (self.site / 'conservar.txt').write_text('no tocar', encoding='utf-8')
        bundle = self.site / 'pagefind'
        (bundle / 'fragment').mkdir(parents=True)
        (bundle / 'fragment/obsoleto.pf_fragment').write_bytes(b'huerfano')
        (bundle / 'antiguo.js').write_text('huérfano', encoding='utf-8')

        # No debe heredar un servidor ni una ruta de salida ajena del entorno.
        with patch.dict(os.environ, {'PAGEFIND_SERVE': 'true',
                                     'PAGEFIND_OUTPUT_PATH': '/ruta/no/autorizada',
                                     'PAGEFIND_BINARY_PATH': '/bin/false'}):
            self.assertEqual(build_index(self.site), bundle.resolve())
        self.assertFalse((bundle / 'antiguo.js').exists())
        self.assertFalse((bundle / 'fragment/obsoleto.pf_fragment').exists())
        entry = json.loads((bundle / 'pagefind-entry.json').read_text())
        self.assertEqual(entry['version'], '1.6.0')
        self.assertEqual(set(entry['languages']), {'es'})
        self.assertEqual(entry['languages']['es']['page_count'], 2)
        assets = json.loads((bundle / 'computo-assets.json').read_text())
        self.assertEqual(assets['version'], 1)
        self.assertEqual(assets['pagefind_version'], entry['version'])
        self.assertEqual(assets['core'], ['pagefind-entry.json',
                         f'pagefind.{entry["languages"]["es"]["hash"]}.pf_meta', 'wasm.es.pagefind'])
        self.assertEqual(set(assets['indexes']), {
            path.relative_to(bundle).as_posix() for path in (bundle / 'index').glob('*.pf_index')})
        for name in assets['core'] + assets['indexes']:
            self.assertFalse(Path(name).is_absolute())
            self.assertNotIn('..', Path(name).parts)
            self.assertGreater((bundle / name).stat().st_size, 0)
        fragments = _fragments(bundle)
        self.assertEqual({part['url'] for part in fragments}, {
            '/historia/articulos/memoria.html', '/historia/articulos/redes.html'})
        memory = next(p for p in fragments if p['url'].endswith('/memoria.html'))
        self.assertEqual(memory['meta']['title'], 'Memoria magnética')
        self.assertIn('núcleos magnéticos', memory['content'])
        self.assertIn('Memoria magnética', memory['content'])
        self.assertNotIn('fantasma', json.dumps(fragments, ensure_ascii=False))
        self.assertIn('noindex, nofollow', self.article.read_text())
        for asset in ('pagefind.js', 'wasm.es.pagefind', 'pagefind-worker.js',
                      'pagefind-ui.js', 'pagefind-ui.css'):
            self.assertTrue((bundle / asset).is_file(), asset)
        self.assertFalse((bundle / 'playground').exists())

        # Una segunda ejecución debe retirar resultados y fragmentos antiguos.
        old_fragments = set((bundle / 'fragment').iterdir())
        other.unlink()
        self.article.write_text(_html('Memoria renovada',
                                      'La DRAM requiere refresco periódico.'), encoding='utf-8')
        build_index(self.site)
        current = _fragments(bundle)
        self.assertEqual(len(current), 1)
        self.assertEqual(current[0]['meta']['title'], 'Memoria renovada')
        self.assertNotIn('núcleos', current[0]['content'])
        self.assertFalse(old_fragments & set((bundle / 'fragment').iterdir()))
        renewed = json.loads((bundle / 'computo-assets.json').read_text())
        for name in renewed['core'] + renewed['indexes']:
            self.assertTrue((bundle / name).is_file())
        self.assertEqual((self.site / 'conservar.txt').read_text(), 'no tocar')
        self.assertFalse(list(self.site.parent.glob('.pagefind-build-*')))

    def test_failed_index_preserves_previous_bundle(self):
        bundle = self.site / 'pagefind'
        bundle.mkdir()
        old = bundle / 'anterior.js'
        old.write_bytes(b'original')
        with patch('herramientas.indexar_busqueda.subprocess.run',
                   side_effect=subprocess.CalledProcessError(1, ['pagefind'])):
            with self.assertRaises(subprocess.CalledProcessError):
                build_index(self.site)
        self.assertEqual(old.read_bytes(), b'original')
        self.assertFalse(list(self.site.parent.glob('.pagefind-build-*')))

    def test_no_markers_refuses_full_site_fallback(self):
        self.article.write_text('''<html lang="es"><body>
<!-- <p data-pagefind-body>Ejemplo comentado</p> -->
<pre>&lt;p data-pagefind-body&gt;Ejemplo escapado&lt;/p&gt;</pre>
<p>Sin marcado real</p></body></html>''', encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'No hay artículos'):
            build_index(self.site)
        self.assertFalse((self.site / 'pagefind').exists())

    def test_symlink_output_is_never_removed(self):
        outside = self.site.parent / 'no tocar'
        outside.mkdir()
        sentinel = outside / 'archivo.txt'
        sentinel.write_text('conservar', encoding='utf-8')
        (self.site / 'pagefind').symlink_to(outside, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, 'directorio normal'):
            build_index(self.site)
        self.assertEqual(sentinel.read_text(), 'conservar')

    def test_module_command_uses_explicit_temporary_site(self):
        result = subprocess.run(
            [sys.executable, '-m', 'herramientas.indexar_busqueda',
             '--site', str(self.site)], cwd=ROOT, check=True,
            capture_output=True, text=True, timeout=120)
        self.assertIn('Búsqueda estática generada en', result.stdout)
        self.assertEqual(len(_fragments(self.site / 'pagefind')), 1)


if __name__ == '__main__':
    main()
