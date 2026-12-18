"""Einmalig: Gestaltung aus dem abgestimmten Entwurf (index.html auf main) übernehmen.
CSS unverändert nach src/assets/css/design.css, eingebettete Bilder als Dateien nach src/assets/images/design/.
Aufruf: python3 -I tools/extract_design.py <entwurf.html> <repo>"""
import re, json, base64, sys, os
src, repo = sys.argv[1:3]
s = open(src).read()
css = '\n'.join(re.findall(r'<style>(.*?)</style>', s, re.S))
os.makedirs(f'{repo}/src/assets/css', exist_ok=True)
open(f'{repo}/src/assets/css/design.css', 'w').write('/* Gestaltung: unverändert aus dem abgestimmten Entwurf (index.html, main) übernommen. */\n' + css)
d = f'{repo}/src/assets/images/design'; os.makedirs(d, exist_ok=True)
assets = json.loads(re.search(r'const assets=(\{.*?\}), services=', s, re.S).group(1))
ext = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'}
for k, v in assets.items():
    mt, data = re.match(r'data:([^;]+);base64,(.*)', v, re.S).groups()
    open(f'{d}/{k}.{ext[mt]}', 'wb').write(base64.b64decode(data))
fl = re.search(r'class="footer-logo" height="382" src="(data:[^"]+)"', s).group(1)
mt, data = re.match(r'data:([^;]+);base64,(.*)', fl, re.S).groups()
open(f'{d}/footer-logo.{ext[mt]}', 'wb').write(base64.b64decode(data))
print(sorted(os.listdir(d)))
