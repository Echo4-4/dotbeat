# DotBeat dev server: python server.py  ->  http://localhost:8000
# Serves this folder and the demo catalogue at /api/data. The catalogue lives in
# js/data.js so the front end also works without this server (file://).
import json, http.server, socketserver, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
STATIC = ROOT
DATA_JS = os.path.join(ROOT, "js", "data.js")

def load_data():
    with open(DATA_JS, encoding="utf-8") as f:
        src = f.read()
    m = re.search(r"/\*DATA-START\*/(.*)/\*DATA-END\*/", src, re.S)
    return json.loads(m.group(1))

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=STATIC, **k)
    def do_GET(s):
        if s.path.split("?")[0].rstrip("/").endswith("/api/data"):
            try:
                b = json.dumps(load_data()).encode(); code = 200
            except Exception as e:  # never leave the client hanging
                b = json.dumps({"error": str(e)}).encode(); code = 500
            s.send_response(code); s.send_header("Content-Type", "application/json")
            s.send_header("Content-Length", str(len(b))); s.send_header("Cache-Control", "no-store"); s.end_headers(); s.wfile.write(b)
        else:
            super().do_GET()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", port), H) as d:
        print(f"DotBeat on http://localhost:{port}"); d.serve_forever()
