"""Sirve la app en local. Con --movil la abre también a tu WiFi."""
import http.server, os, socket, sys, functools
os.chdir(os.path.dirname(os.path.abspath(__file__)))
movil, puerto = '--movil' in sys.argv, int(os.environ.get('PUERTO', 8377))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def send_head(self):
        if '/.' in self.path: return self.send_error(404)
        return super().send_head()
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('0.0.0.0' if movil else '127.0.0.1', puerto), H)
print(f'Ordenador: http://localhost:{puerto}')
if movil:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as x: x.connect(('192.0.2.1', 9)); print(f'iPhone (misma WiFi): http://{x.getsockname()[0]}:{puerto}')
print('Ctrl+C para cerrar', flush=True)
try: s.serve_forever()
except KeyboardInterrupt: pass
