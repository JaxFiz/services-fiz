"""Builds the site pages from src/. Run: python3 build.py
Edit src/partials (header, footer) and src/pages, never the generated HTML."""
import json, os, re

V = {"css": 18, "lang": 19, "menu": 2, "form": 4}
ROOT = os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()

HEAD = """<!DOCTYPE html>
<html lang="fr" data-title-en="{en}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">{robots}
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/images/icon.png">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="https://servicesfiz.com/images/logo.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css?v={css}">
</head>
<body>
"""
header, footer = read("src/partials/header.html"), read("src/partials/footer.html")
NAV = {"services": "/services/", "realisations": "/realisations/", "avis": "/avis/", "soumission": "/soumission/"}

for name in sorted(os.listdir(os.path.join(ROOT, "src/pages"))):
    raw = read("src/pages/" + name)
    m = re.match(r"<!--(.*?)-->\n", raw)
    meta, body = json.loads(m.group(1)), raw[m.end():]
    h = header
    if meta["nav"]:
        h = h.replace('<a href="%s" data-i18n' % NAV[meta["nav"]], '<a href="%s" aria-current="page" data-i18n' % NAV[meta["nav"]], 1)
    scripts = '  <script src="/lang.js?v={lang}"></script>\n  <script src="/menu.js?v={menu}"></script>\n'
    if meta.get("form"):
        scripts += '  <script src="/form.js?v={form}"></script>\n'
    html = (HEAD.format(css=V["css"], robots=("\n  <meta name=\"robots\" content=\"noindex\">" if meta["path"] == "404.html" else ""), **meta) + h + "\n  <main id=\"top\">\n" + body + "  </main>\n\n"
            + footer + scripts.format(**V) + "</body>\n</html>\n")
    out = os.path.join(ROOT, meta["path"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(html)
    print("built", meta["path"])
