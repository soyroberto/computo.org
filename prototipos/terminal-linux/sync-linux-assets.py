#!/usr/bin/env python3
"""Import the locally built minimal image; large Linux source parts stay in staging."""
# SPDX-License-Identifier: GPL-2.0-or-later
import argparse
import hashlib
import json
from pathlib import Path
import shutil

parser = argparse.ArgumentParser()
parser.add_argument('--source', type=Path, required=True)
args = parser.parse_args()
module = Path(__file__).resolve().parent
vendor = module / 'vendor'
source = args.source
image = source / 'linux-6.8.12-i486-bzImage.bin'
manifest = json.loads((source / 'manifest.json').read_text())
manifest.update(bytes=image.stat().st_size, mib=round(image.stat().st_size / 1024**2, 3), sha256=hashlib.sha256(image.read_bytes()).hexdigest(), config_busybox_sha256=hashlib.sha256((source / 'config-busybox.txt').read_bytes()).hexdigest(), config_linux_sha256=hashlib.sha256((source / 'config-linux.txt').read_bytes()).hexdigest())
# The base image was QEMU-tested; each final imported image is separately tested in v86.
manifest.pop('qemu_validated_ram_mb', None)
(source / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
sums = []
for file in sorted(source.rglob('*')):
    if file.is_file() and file.name != 'SHA256SUMS' and not file.name.startswith('validation'):
        sums.append(hashlib.sha256(file.read_bytes()).hexdigest() + '  ./' + file.relative_to(source).as_posix())
(source / 'SHA256SUMS').write_text('\n'.join(sums) + '\n')
linux = vendor / 'linux'
linux.mkdir(exist_ok=True)
for file in source.iterdir():
    if file.is_file() and not file.name.startswith('validation'):
        shutil.copy2(file, linux / file.name)
shutil.copytree(source / 'licenses', linux / 'licenses', dirs_exist_ok=True)
(linux / 'sources').mkdir(exist_ok=True)
for file in (source / 'sources').iterdir():
    if file.is_file() and '.part-' not in file.name:
        shutil.copy2(file, linux / 'sources' / file.name)
        shutil.copy2(file, vendor / 'sources' / file.name)
shutil.copy2(image, linux / 'bzImage')
assets = []
for asset_id, path, label in [('wasm','vendor/v86/v86.wasm','Emulador WebAssembly'), ('bios','vendor/v86/seabios.bin','BIOS'), ('vga','vendor/v86/vgabios.bin','BIOS de vídeo'), ('kernel','vendor/linux/linux-6.8.12-i486-bzImage.bin','Linux mínimo')]:
    data = (module / path).read_bytes()
    item = {'id':asset_id, 'path':path, 'label':label, 'size':len(data), 'sha256':hashlib.sha256(data).hexdigest()}
    if asset_id == 'kernel':
        item['version'] = 'Linux 6.8.12 · BusyBox 1.36.1 · musl 1.2.5'
    assets.append(item)
(vendor / 'assets.json').write_text(json.dumps(assets, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'imageBytes':image.stat().st_size, 'imageSha256':manifest['sha256'], 'bootAssets':len(assets)}, indent=2))
