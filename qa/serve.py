# serves the worktree; /old/... is 0.1.100: the files that differ come from qa/old100, the rest from the worktree
import http.server, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OLD = os.path.join(ROOT, 'qa', 'old100')
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        if p.startswith('/old/'):
            q = super().translate_path(path[4:])
            o = os.path.join(OLD, os.path.relpath(q, ROOT))
            if os.path.isdir(q): return o if os.path.isfile(os.path.join(o, 'index.html')) else q
            return o if os.path.isfile(o) else q
        return super().translate_path(path)
    def log_message(self, *a): pass
os.chdir(ROOT)
H.extensions_map.update({'.js': 'text/javascript', '.mjs': 'text/javascript'})
http.server.ThreadingHTTPServer(('127.0.0.1', 8141), H).serve_forever()
