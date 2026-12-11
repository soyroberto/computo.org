#!/usr/bin/env python3
"""Development-only static server. Not part of the production runtime."""
# SPDX-License-Identifier: GPL-2.0-or-later
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import base64
import json
from pathlib import Path
import subprocess
from urllib.parse import urlsplit

parser = argparse.ArgumentParser()
parser.add_argument('--directory', type=Path, required=True)
parser.add_argument('--port', type=int, default=3000)
args = parser.parse_args()

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path in ('/linux/api/web', '/linux/api/sites'):
            # Only Preview: reconstruct browser origin from its Referer. Target
            # allowlist and byte/time limits remain in the production JS module.
            ref = urlsplit(self.headers.get('Referer', ''))
            origin = f'{ref.scheme}://{ref.netloc}' if ref.scheme in ('http', 'https') and ref.netloc else f'http://127.0.0.1:{args.port}'
            payload = json.dumps({'url': origin + self.path, 'headers': dict(self.headers)})
            try:
                run = subprocess.run(['node', str(Path(__file__).with_name('dev-gateway.mjs'))], input=payload, text=True, capture_output=True, timeout=20, check=True)
                result = json.loads(run.stdout)
                body = base64.b64decode(result['body'])
                self.send_response(result['status'])
                for key, value in result['headers'].items():
                    self.send_header(key, value)
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except (subprocess.SubprocessError, ValueError):
                self.send_error(502, 'Pasarela de desarrollo no disponible')
            return
        if urlsplit(self.path).path == '/manus-routes.json':
            routes = json.loads((args.directory / 'manus-routes.json').read_text())['routes']
            routes = [*routes, {'path':'/linux/', 'title':'Terminal Linux — laboratorio de computo.org'}]
            body = (json.dumps({'routes':routes}, ensure_ascii=False)+'\n').encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

ThreadingHTTPServer(('0.0.0.0', args.port), partial(Handler, directory=str(args.directory))).serve_forever()
