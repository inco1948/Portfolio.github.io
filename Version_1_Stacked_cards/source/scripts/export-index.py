"""Turn a Vite build (dist/) into one self-contained HTML page that opens by double-click.

Usage: python3 scripts/export-index.py dist ../index.html
Inlines the built JS and CSS, and embeds every image (and the cover video) under assets/ that the code references.
"""
import base64, glob, os, re, sys

dist, out = sys.argv[1], sys.argv[2]
html = open(os.path.join(dist, 'index.html')).read()
js_path = glob.glob(os.path.join(dist, 'assets', 'index-*.js'))[0]
css_path = glob.glob(os.path.join(dist, 'assets', 'index-*.css'))[0]
js, css = open(js_path).read(), open(css_path).read()
assert '</script' not in js.lower()

types = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4'}
for ref in sorted(set(re.findall(r'assets/[\w./-]+\.(?:png|jpe?g|webp|gif|svg|mp4)', js))):
    data = open(os.path.join(dist, ref), 'rb').read()
    uri = 'data:%s;base64,%s' % (types[os.path.splitext(ref)[1].lower()], base64.b64encode(data).decode())
    js = js.replace('/' + ref, uri).replace(ref, uri)
    print('embedded', ref)

jn, cn = os.path.basename(js_path), os.path.basename(css_path)
html = html.replace('<script type="module" crossorigin src="./assets/%s"></script>' % jn, '')
html = html.replace('<link rel="stylesheet" crossorigin href="./assets/%s">' % cn, '<style>' + css + '</style>')
html = html.replace('</body>', '<script type="module">' + js + '</script>\n  </body>')
assert jn not in html and cn not in html
open(out, 'w').write(html)
print('wrote', out, len(html))
