#!/usr/bin/env python3
"""Development-only static server. Not part of the production runtime."""
# SPDX-License-Identifier: GPL-2.0-or-later
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

parser = argparse.ArgumentParser()
parser.add_argument('--directory', type=Path, required=True)
parser.add_argument('--port', type=int, default=3000)
args = parser.parse_args()

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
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
