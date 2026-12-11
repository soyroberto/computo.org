#!/usr/bin/env python3
"""Assemble existing space assets + Linux; no network, DNS or deployment writes."""
# SPDX-License-Identifier: GPL-2.0-or-later
import argparse
import hashlib
import html
import json
from pathlib import Path, PurePosixPath
import shutil
from zipfile import ZipFile

parser = argparse.ArgumentParser()
parser.add_argument('--space-zip', required=True, type=Path)
parser.add_argument('--output', required=True, type=Path)
parser.add_argument('--source-parts', type=Path)
args = parser.parse_args()
module = Path(__file__).resolve().parent
args.output.mkdir(parents=True, exist_ok=True)
originals = []
with ZipFile(args.space_zip) as archive:
    for name in archive.namelist():
        if name.endswith('/'):
            continue
        parts = PurePosixPath(name).parts
        assert parts[0] == 'laboratorio-espacial' and '..' not in parts
        target = args.output.joinpath(*parts[1:])
        target.parent.mkdir(parents=True, exist_ok=True)
        data = archive.read(name)
        target.write_bytes(data)
        originals.append((target, hashlib.sha256(data).hexdigest()))
assert len(originals) == 140
# Explicit user-authorized navigation changes; all other spatial bytes stay original.
space = module.parent / 'laboratorio-espacial'
overrides = {'index.html', 'src/styles.css'}
for relative in sorted(overrides):
    shutil.copy2(space / relative, args.output / relative)
linux = args.output / 'linux'
if linux.exists():
    shutil.rmtree(linux)
shutil.copytree(module, linux, ignore=shutil.ignore_patterns('node_modules', '__pycache__', 'plan.md', 'TODO.md', 'evidence'))
if args.source_parts:
    for part in args.source_parts.iterdir():
        if part.is_file():
            shutil.copy2(part, linux / 'vendor' / 'linux' / 'sources' / part.name)
for file, sha in originals:
    if file.relative_to(args.output).as_posix() not in overrides:
        assert hashlib.sha256(file.read_bytes()).hexdigest() == sha, file

source_index = linux / 'vendor' / 'sources' / 'index.html'
groups = []
for title, directory, prefix in [('Emulador, BIOS y terminal', linux / 'vendor' / 'sources', ''), ('Fuentes correspondientes de Linux mínimo', linux / 'vendor' / 'linux' / 'sources', '../linux/')]:
    rows = []
    for file in sorted(directory.iterdir()):
        if not file.is_file() or file.name == 'index.html':
            continue
        name = html.escape(file.name)
        href = html.escape(prefix + ('sources/' if prefix else '') + file.name, quote=True)
        size = f'{file.stat().st_size / 1024**2:.3f} MiB'
        sha = hashlib.sha256(file.read_bytes()).hexdigest()
        rows.append(f'<tr><td><a href="{href}">{name}</a></td><td>{size}</td><td><code>{sha}</code></td></tr>')
    groups.append(f'<h2>{title}</h2><div class="scroll"><table><thead><tr><th>Archivo</th><th>Tamaño</th><th>SHA-256</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>')
source_index.write_text('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fuentes del terminal Linux · computo.org</title><style>body{max-width:1180px;margin:40px auto;padding:0 20px;background:#f8f4e7;color:#25352f;font:14px/1.7 system-ui}h1,h2{font-family:Georgia,serif}h1{font-size:36px}a{color:#266249}.scroll{overflow:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid #d6d8c8}code{font-size:10px}td:first-child{white-space:nowrap}</style><a href="../../">← Volver a la terminal</a><h1>Fuentes para explorar y reconstruir.</h1><p>Estas descargas acompañan los binarios de la terminal. No se necesitan para usarla. Linux conserva GPLv2; BusyBox GPLv2; musl y xterm MIT; v86 BSD-2-Clause; las BIOS LGPLv3.</p><p>Descarga las siete partes Linux y concaténalas en orden: <code>cat linux-6.8.12.tar.xz.part-* &gt; linux-6.8.12.tar.xz</code>. SHA-256 completo: <code>19b31956d229b5b9ca5671fa1c74320179682a3d8d00fc86794114b21da86039</code>. Consulta la <a href="../linux/README.md">receta de reconstrucción</a>, <a href="../linux/SHA256SUMS.sources">sumas de fuentes</a> y <a href="../../NOTICE.md">avisos de licencia</a>.</p>' + ''.join(groups) + '</html>\n')
# The original spatial route manifest is deliberately not modified.
# Linux has its own route manifest. Preview can enter /linux/ directly.
print(json.dumps({'spatialFilesPreserved': len(originals) - len(overrides), 'spatialNavigationUpdated': sorted(overrides), 'linuxFiles': sum(p.is_file() for p in linux.rglob('*')), 'output': str(args.output)}, indent=2))
