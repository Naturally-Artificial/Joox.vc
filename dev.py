#!/usr/bin/env python3
"""Joox.vc — the two chores a hand-written static site still has.

    python3 dev.py serve    preview at http://localhost:8126, answering clean
                            URLs (/privacy serves privacy.html) the way Netlify does
    python3 dev.py url      write SITE_URL below into every file that names the site

Standard library only. This is not a build step: the pages are hand-written
and Netlify publishes them exactly as committed.
"""

import http.server
import os
import re
import sys

# The one place the site's address lives. Change it here, run
# `python3 dev.py url`, and the canonical links, Open Graph tags, JSON-LD,
# robots.txt and sitemap.xml all follow.
SITE_URL = "https://joox.vc"

PORT = 8126
ROOT = os.path.dirname(os.path.abspath(__file__))
URL_FILES = ["index.html", "privacy.html", "robots.txt", "sitemap.xml", "llms.txt"]


def apply_url():
    """Replace whatever address the files carry now with SITE_URL."""
    new = SITE_URL.rstrip("/")
    with open(os.path.join(ROOT, "index.html"), encoding="utf-8") as f:
        found = re.search(r'<link rel="canonical" href="(https?://[^"/]+)/?">', f.read())
    if not found:
        sys.exit("index.html has no canonical link to read the current address from")
    old = found.group(1)
    if old == new:
        print("every file already says " + new)
        return
    for name in URL_FILES:
        path = os.path.join(ROOT, name)
        with open(path, encoding="utf-8") as f:
            text = f.read()
        count = text.count(old)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text.replace(old, new))
        print("%-12s %d replaced" % (name, count))
    print(old + " -> " + new)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        # the same 301s netlify.toml asks for, so a stray .html link shows up here
        if path == "/index.html" or (path.endswith(".html") and path != "/404.html"):
            self.send_response(301)
            self.send_header("Location", "/" if path == "/index.html" else path[:-5])
            self.end_headers()
            return
        # a clean URL is answered by the .html file of the same name
        if "." not in os.path.basename(path) and not path.endswith("/"):
            if os.path.isfile(os.path.join(ROOT, path.lstrip("/") + ".html")):
                self.path = path + ".html"
        super().do_GET()

    def send_error(self, code, message=None, explain=None):
        # an unknown address gets 404.html, as it does on Netlify
        page = os.path.join(ROOT, "404.html")
        if code == 404 and os.path.isfile(page):
            with open(page, "rb") as f:
                body = f.read()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().send_error(code, message, explain)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def serve():
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as httpd:
        print("Joox.vc preview at http://localhost:%d" % PORT)
        httpd.serve_forever()


if __name__ == "__main__":
    command = sys.argv[1] if len(sys.argv) > 1 else ""
    if command == "serve":
        serve()
    elif command == "url":
        apply_url()
    else:
        sys.exit(__doc__)
