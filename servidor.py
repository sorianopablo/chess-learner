"""Sirve la app en local. Con --movil la abre también a tu WiFi."""
import http.server, os, socket, socketserver, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), os.environ.get('CARPETA', '.')))
movil, puerto = '--movil' in sys.argv, int(os.environ.get('PUERTO', 8377))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def send_head(self):
        if '/.' in self.path: return self.send_error(404)
        return super().send_head()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer):
    def server_bind(self):  # sin la búsqueda DNS del nombre del equipo, que puede tardar muchos segundos
        socketserver.TCPServer.server_bind(self); self.server_name, self.server_port = self.server_address[:2]
s = S(('0.0.0.0' if movil else '127.0.0.1', puerto), H)
print(f'Ordenador: http://localhost:{puerto}')
if movil:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as x: x.connect(('192.0.2.1', 9)); print(f'iPhone (misma WiFi): http://{x.getsockname()[0]}:{puerto}')
print('Ctrl+C para cerrar', flush=True)
try: s.serve_forever()
except KeyboardInterrupt: pass
