"""Builds the site pages from src/. Run: python3 build.py
Edit src/partials (header, footer) and src/pages, never the generated HTML."""
from PIL import Image, ImageOps
import json, os, re

V = {"css": 29, "lang": 29, "menu": 5, "form": 6}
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
{preload}  <link rel="preload" href="/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css?v={css}">
</head>
<body>
"""
header, footer = read("src/partials/header.html"), read("src/partials/footer.html")
NAV = {"faq": "/faq/", "confidentialite": "/confidentialite/", "services": "/services/", "realisations": "/realisations/", "avis": "/avis/", "soumission": "/soumission/"}

HERO = """  <link rel="preload" as="image" href="%s" type="image/webp" media="(max-width:720px)" fetchpriority="high">
  <link rel="preload" as="image" href="%s" type="image/webp" media="(min-width:720.1px)" fetchpriority="high">
"""

def webp(src, width, quality=62):
    """Return (url, w, h) of a WebP copy at most `width` px wide, creating it if missing or stale."""
    base = os.path.splitext(os.path.basename(src))[0]
    rel = "images/w/%s-%d.webp" % (base, width)
    a, b = os.path.join(ROOT, "images", os.path.basename(src)), os.path.join(ROOT, rel)
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(a):
        os.makedirs(os.path.dirname(b), exist_ok=True)
        im = ImageOps.exif_transpose(Image.open(a)).convert("RGB")
        if im.width > width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(b, "WEBP", quality=quality, method=6)
    with Image.open(b) as im:
        return "/" + rel, im.width, im.height

def optimize_images(html, page):
    """Photos in pages: small WebP copies, srcset, and explicit width/height."""
    sizes = "(max-width:720px) 100vw, 560px" if page == "services.html" else "(max-width:720px) 50vw, 420px"
    def one(m):
        tag = m.group(0)
        src = re.search(r'src="/images/([^"?]+\.jpg)(\?[^"]*)?"', tag)
        if not src or "srcset=" in tag:
            return tag
        ver = src.group(2) or ""
        (s1, w1, _), (sm, wm, _), (s2, w2, h2) = [webp(src.group(1), w) for w in (400, 600, 800)]
        return tag.replace(src.group(0), 'src="%s%s" srcset="%s%s %dw, %s%s %dw, %s%s %dw" sizes="%s" width="%d" height="%d"' % (s2, ver, s1, ver, w1, sm, ver, wm, s2, ver, w2, sizes, w2, h2))
    return re.sub(r"<img\b[^>]*>", one, html)

HERO = HERO % (webp("hero.jpg", 800, 55)[0], webp("hero.jpg", 1200, 60)[0])

for name in sorted(os.listdir(os.path.join(ROOT, "src/pages"))):
    raw = read("src/pages/" + name)
    m = re.match(r"<!--(.*?)-->\n", raw)
    meta, body = json.loads(m.group(1)), raw[m.end():]
    body = optimize_images(body, name)
    h = header
    if meta["nav"]:
        h = h.replace('<a href="%s" data-i18n' % NAV[meta["nav"]], '<a href="%s" aria-current="page" data-i18n' % NAV[meta["nav"]], 1)
    scripts = '  <script src="/lang.js?v={lang}"></script>\n  <script src="/menu.js?v={menu}"></script>\n'
    if meta.get("form"):
        scripts += '  <script src="/form.js?v={form}"></script>\n'
    html = (HEAD.format(css=V["css"], preload=(HERO if name == "index.html" else ""), canon=("" if meta["path"] == "index.html" else meta["path"].replace("index.html", "")), robots=("\n  <meta name=\"robots\" content=\"noindex\">" if meta["path"] == "404.html" else ""), **meta) + h + "\n  <main id=\"top\" tabindex=\"-1\">\n" + body + "  </main>\n\n"
            + footer + scripts.format(**V) + "</body>\n</html>\n")
    if meta["path"] == "404.html":
        html = html.replace('  <link rel="canonical" href="https://servicesfiz.com/404.html">\n', "")
    out = os.path.join(ROOT, meta["path"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(html)
    print("built", meta["path"])
