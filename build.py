"""Builds the site pages from src/. Run: python3 build.py
Edit src/partials (header, footer) and src/pages, never the generated HTML."""
import json, os, re

V = {"css": 27, "lang": 28, "menu": 3, "form": 5}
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
  <meta name="google-site-verification" content="y_EIUikFyU1pYCReM6Mhshrt7b2fOhYNYaIdu9jdhvE">
  <meta name="msvalidate.01" content="206501D6B9902B2357B1922BDF676F2A">
  <link rel="canonical" href="https://servicesfiz.com/{canon}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Services Fiz">
  <meta property="og:locale" content="fr_CA">
  <meta property="og:locale:alternate" content="en_CA">
  <meta property="og:url" content="https://servicesfiz.com/{canon}">
  <meta property="og:image" content="https://servicesfiz.com/images/partage.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Services Fiz, entretien de piscines et de spas à Québec et Lévis">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0b2d5b">
  <link rel="preload" href="/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css?v={css}">
</head>
<body>
"""
header, footer = read("src/partials/header.html"), read("src/partials/footer.html")
NAV = {"faq": "/faq/", "confidentialite": "/confidentialite/", "services": "/services/", "realisations": "/realisations/", "avis": "/avis/", "soumission": "/soumission/"}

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
    html = (HEAD.format(css=V["css"], canon=("" if meta["path"] == "index.html" else meta["path"].replace("index.html", "")), robots=("\n  <meta name=\"robots\" content=\"noindex\">" if meta["path"] == "404.html" else ""), **meta) + h + "\n  <main id=\"top\">\n" + body + "  </main>\n\n"
            + footer + scripts.format(**V) + "</body>\n</html>\n")
    if meta["path"] == "404.html":
        html = html.replace('  <link rel="canonical" href="https://servicesfiz.com/404.html">\n', "")
    out = os.path.join(ROOT, meta["path"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(html)
    print("built", meta["path"])
