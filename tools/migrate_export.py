"""Einmalige Migration des Inhaltsexports der alten WordPress-Website in src/.
Aufruf: python3 -I tools/migrate_export.py <export-ordner> <repo-ordner>
Liest nur; schreibt Inhalte nach src/content/de/ und Bilder nach src/assets/images/.
"""
import json, os, re, shutil, sys, html, base64, unicodedata
EXP, REPO = sys.argv[1], sys.argv[2]
SRC = os.path.join(REPO, 'src')
CONTENT = os.path.join(SRC, 'content', 'de')
IMG = os.path.join(SRC, 'assets', 'images')
UP = os.path.join(IMG, 'uploads')
for d in [CONTENT, UP]:
    os.makedirs(d, exist_ok=True)

def yaml_str(v):
    return json.dumps(v, ensure_ascii=False)

def fm_write(path, meta, body):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    lines = ['---']
    for k, v in meta.items():
        if v is None:
            continue
        lines.append(f'{k}: {yaml_str(v)}')
    lines.append('---')
    open(path, 'w').write('\n'.join(lines) + '\n' + body.strip() + '\n')

def fm_read(path):
    t = open(path).read()
    m = re.match(r'---\n(.*?)\n---\n(.*)', t, re.S)
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(': ')
        try:
            meta[k] = json.loads(v)
        except Exception:
            meta[k] = v.strip('"')
    return meta, m.group(2)

def ascii_slug(s):
    s = s.replace('²', '2').replace('ß', 'ss')
    s = unicodedata.normalize('NFKD', s.replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('Ä', 'ae').replace('Ö', 'oe').replace('Ü', 'ue'))
    s = s.encode('ascii', 'ignore').decode().lower()
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s)).strip('-')

used_images = {}
def local_image(url):
    """wp-content-URL -> /assets/images/uploads/JJJJ/MM/datei (Originalgröße, wenn vorhanden)."""
    url = html.unescape(url)
    rel = url.split('/wp-content/uploads/')[1].split('?')[0]
    from urllib.parse import unquote
    rel = unquote(rel)
    src = os.path.join(EXP, 'bilder', rel)
    full = re.sub(r'-\d+x\d+(\.\w+)$', r'\1', src)
    if os.path.exists(full):
        src = full
    if not os.path.exists(src):
        raise SystemExit('Bild fehlt im Export: ' + rel)
    y, m = rel.split('/')[:2]
    name = os.path.basename(src)
    base, ext = os.path.splitext(name)
    name = ascii_slug(base) + ext.lower()
    dst_rel = f'{y}/{m}/{name}'
    dst = os.path.join(UP, dst_rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        shutil.copyfile(src, dst)
    used_images[dst_rel] = rel
    return '/assets/images/uploads/' + dst_rel

# ---------- Beiträge (Gutenberg-HTML mit eigenen Modulen) ----------
posts = json.load(open(os.path.join(EXP, 'rohdaten', 'rest-posts.json')))
cats = {c['id']: c for c in json.load(open(os.path.join(EXP, 'rohdaten', 'rest-kategorien.json')))}
url_map = {}   # alte URL -> neue URL
post_meta_md = {}
for f in os.listdir(os.path.join(EXP, 'beitraege')):
    meta, _ = fm_read(os.path.join(EXP, 'beitraege', f))
    post_meta_md[meta['wp_id'] if isinstance(meta['wp_id'], int) else int(meta['wp_id'])] = meta
for p in posts:
    from urllib.parse import unquote
    slug_old = unquote(p['slug'])
    slug = ascii_slug(slug_old)
    d = p['date'][:10].replace('-', '/')
    old = f'/{d}/{p["slug"]}/'
    new = f'/{d}/{slug}/'
    new = f'/ratgeber/{slug}/'
    url_map[old.lower()] = new
    url_map[unquote(old)] = new
    url_map[f'/{d}/{slug}/'] = new
    p['_new'] = new; p['_slug'] = slug
for p in posts:
    m = post_meta_md[p['id']]
    c = p['content']['rendered']
    # Bilder lokal, WordPress-srcset entfernen (Varianten erzeugt der Build)
    c = re.sub(r'\s(srcset|sizes)="[^"]*"', '', c)
    c = re.sub(r'(src)="(https://www\.bauart-nrw\.de/wp-content/uploads/[^"]+)"', lambda mm: f'{mm.group(1)}="{local_image(mm.group(2))}"', c)
    # interne Links relativ und auf neue URLs
    def fix_href(mm):
        h = html.unescape(mm.group(1))
        if h.startswith('https://www.bauart-nrw.de'):
            h = h[len('https://www.bauart-nrw.de'):] or '/'
        if h.startswith('/'):
            path, _, frag = h.partition('#')
            path = url_map.get(path.lower(), url_map.get(path, path))
            h = path + ('#' + frag if frag else '')
        return 'href="' + html.escape(h, quote=True) + '"'
    c = re.sub(r'href="([^"]+)"', fix_href, c)
    # Kontaktdaten nur aus den globalen Daten (D1)
    c = c.replace('href="tel:+4922615896404">02261 589 64 04', 'href="{{ organization.phoneHref }}">{{ organization.phoneDisplay }}')
    c = c.replace('0 22 61 589 64 04', '{{ organization.phoneDisplay }}')
    cat_names = []
    for cid in p['categories']:
        for n in cats[cid]['name'].split(','):
            n = html.unescape(n).strip()
            if n and n not in cat_names:
                cat_names.append(n)
    img = local_image(m['beitragsbild']) if m.get('beitragsbild') else None
    lz = re.search(r'Lesezeit: ca\. (\d+) Min', m.get('auszug', ''))
    excerpt = re.sub(r'^Lesezeit:.*?Stand: \S+ \d{4}\s*', '', m.get('auszug', '')).replace(' […]', ' …').replace('[…]', '…').strip()
    desc = m.get('seo_description') or ''
    if desc.startswith('Lesezeit') or not desc:
        desc = (excerpt[:155].rsplit(' ', 1)[0] + ' …') if len(excerpt) > 158 else excerpt
    meta = {
        'title': m['seo_title'].replace(' - Bauart NRW', ' – BAUART'),
        'heading': html.unescape(p['title']['rendered']),
        'description': desc,
        'lang': 'de',
        'translationKey': 'post-' + p['_slug'],
        'slug': p['_slug'],
        'legacyUrl': f"/{p['date'][:10].replace('-', '/')}/{p['slug']}/",
        'indexing': 'index',
        'date': p['date'][:10],
        'updated': p['modified'][:10],
        'image': img,
        'imageAlt': m.get('beitragsbild_alt') or '',
        'categories': cat_names,
        'tags': m.get('tags') or [],
        'excerpt': excerpt,
        'readingTime': int(lz.group(1)) if lz else None,
        'wpId': p['id'],
    }
    fm_write(os.path.join(CONTENT, 'ratgeber', f'{p["date"][:10]}-{p["_slug"]}.html'), meta, c)

# ---------- Seiten (Markdown aus dem Export, bereinigt) ----------
DECOR = re.compile(r'!\[[^\]]*\]\(https://www\.bauart-nrw\.de/wp-content/uploads/[^)]*(Element-\d+|painting_illustration|Wandfarbe-Pinsel|cropped-Bauart-Thumbnail|Bauart-Thumbnail|marina-|Alteration-shop)[^)]*\)')
SERVICE = {
  'anstrich-malerarbeiten': ('Malerarbeiten', 'paint', 'malerarbeiten'),
  'tapezieren': ('Tapezierarbeiten', 'paper', 'tapezierarbeiten'),
  'akustik-trockenbau': ('Akustik- und Trockenbau', 'dry', 'akustik-trockenbau'),
  'bodenlegen': ('Bodenlegen', 'worker', 'bodenlegen'),
  'waermedaemmung': ('Wärmedämmung', 'insul', 'waermedaemmung'),
  'fassadengestaltung-2': ('Fassadengestaltung', 'facade', 'fassadengestaltung'),
  'innenaussenputz': ('Innen- & Außenputz', 'plaster', 'innen-aussenputz'),
  'fliesen-verlegung': ('Fliesenverlegung', 'tile', 'fliesenverlegung'),
  'wasserschadensanierung': ('Wasserschadensanierung', 'water', 'wasserschadensanierung'),
}
def clean_page(body, page_name):
    body = body.split('\n## Schreiben Sie uns doch!')[0]
    body = re.sub(r'^# .*\n', '', body.lstrip(), count=1)
    body = DECOR.sub('', body)
    # Bild-Alt-Texte, die auf der alten Seite falsch kopiert waren, durch den Leistungsnamen ersetzen
    def img(mm):
        alt, url = mm.group(1), mm.group(2).split(' "')[0]
        if alt.lower() in ('', 'wärmedämmung', 'akustik und trockenbau') and page_name:
            alt = page_name
        return f'\n\n![{alt}]({local_image(url)})\n\n'
    body = re.sub(r'!\[([^\]]*)\]\((https://www\.bauart-nrw\.de/wp-content/uploads/[^)]+)\)', img, body)
    # Schritte "#### 01 - Titel" -> "### Titel"
    body = re.sub(r'^#### \d\d ?- ?(.+?):?\s*$', r'### \1', body, flags=re.M)
    # Dachzeilen "#### Text" vor "## Überschrift" -> Absatz in Kursiv (Layout zeigt ihn als Dachzeile)
    body = re.sub(r'^#### (.+?):?\s*\n\n(?=## )', lambda mm: f'*{mm.group(1).strip().rstrip(":")}*\n\n', body, flags=re.M)
    body = re.sub(r'^#### (.+?)\s*$', r'### \1', body, flags=re.M)
    body = body.replace('So wirds gemacht', "So wird's gemacht").replace('Farbem mit', 'Farben mit')
    body = re.sub(r'\[(.*?)\]\(https://www\.bauart-nrw\.de(/[^)]*)\)', r'[\1](\2)', body)
    body = re.sub(r'\n{3,}', '\n\n', body)
    return body.strip()

def first_sentences(body, n=155):
    for para in body.split('\n\n'):
        para = para.strip()
        if para and not para.startswith(('#', '!', '*', '-', '1.')):
            t = re.sub(r'\*\*|\[|\]\([^)]*\)', '', para)
            return (t[:n].rsplit(' ', 1)[0] + ' …') if len(t) > n + 3 else t
    return ''

order = ['anstrich-malerarbeiten', 'tapezieren', 'akustik-trockenbau', 'bodenlegen', 'waermedaemmung', 'fassadengestaltung-2', 'innenaussenputz', 'fliesen-verlegung', 'wasserschadensanierung']
for i, slug in enumerate(order):
    meta, body = fm_read(os.path.join(EXP, 'seiten', slug + '.md'))
    name, asset, key = SERVICE[slug]
    h1 = re.search(r'^# \*\*(.+?)\*\*', body, re.M).group(1).strip()
    b = clean_page(body, name)
    desc = meta.get('seo_description') or first_sentences(b)
    fm_write(os.path.join(CONTENT, 'leistungen', slug + '.md'), {
        'title': meta['seo_title'].replace(' - Bauart NRW', ' – BAUART') if 'Bauart NRW' in meta['seo_title'] else meta['seo_title'] + ' – BAUART',
        'description': desc,
        'lang': 'de', 'translationKey': 'service-' + key, 'permalink': f'/{slug}/', 'indexing': 'index',
        'heading': h1, 'serviceKey': key, 'order': i + 1,
    }, b)

# Über uns
meta, body = fm_read(os.path.join(EXP, 'seiten', 'ueber-uns.md'))
b = body.split('\n## Schreiben Sie uns doch!')[0]
b = re.sub(r'^# .*\n+\*\*\*.*?\*\*\*\n', '', b.lstrip(), count=1)
b = DECOR.sub('', b)
b = re.sub(r'\n12\n\n### Jahre Erfahrung\n\n18\n\n### Angestellte\n\n200\+\n\n### Erledigte Aufträge\n', '\n', b)
b = re.sub(r'^#### (.+?)\s*\n\n(?=## )', r'*\1*\n\n', b, flags=re.M)
b = re.sub(r'\n{3,}', '\n\n', b).strip()
fm_write(os.path.join(CONTENT, 'ueber-uns.md'), {
    'title': 'Über uns – BAUART', 'description': meta['seo_description'], 'lang': 'de', 'translationKey': 'about',
    'permalink': '/ueber-uns/', 'indexing': 'index', 'heading': 'Wer ist BauArt?', 'lead': 'Wir sind Profis, durch und durch.'}, b)

# Impressum (aus der alten Kontaktseite)
meta, body = fm_read(os.path.join(EXP, 'seiten', 'kontakt.md'))
imp = body[body.index('## Impressum'):body.index('## Schreiben Sie uns doch!')]
imp = imp.replace('## Impressum/ Kontaktdaten:\n', '').replace('(/datenschutzerklaerung/)', '(/datenschutzerklaerung/)')
fm_write(os.path.join(CONTENT, 'impressum.md'), {
    'title': 'Impressum – BAUART', 'description': 'Impressum der BAUART Projekte GmbH, Gummersbach.', 'lang': 'de', 'translationKey': 'imprint',
    'permalink': '/impressum/', 'indexing': 'noindex', 'heading': 'Impressum',
    'releaseBlocker': 'Text unverändert von der alten Website. Vor dem Livegang rechtlich prüfen (u. a. EU-Streitschlichtung, Webdesign- und Bildnachweise).'}, re.sub(r'\n{3,}', '\n\n', imp).strip())

# Datenschutz (alter Text, muss neu erstellt werden)
meta, body = fm_read(os.path.join(EXP, 'seiten', 'datenschutzerklaerung.md'))
ds = body[body.index('## Datenschutzerklärung') + len('## Datenschutzerklärung'):body.index('## Schreiben Sie uns doch!')]
fm_write(os.path.join(CONTENT, 'datenschutzerklaerung.md'), {
    'title': 'Datenschutzerklärung – BAUART', 'description': 'Datenschutzerklärung der BAUART Projekte GmbH.', 'lang': 'de', 'translationKey': 'privacy',
    'permalink': '/datenschutzerklaerung/', 'indexing': 'noindex', 'heading': 'Datenschutzerklärung',
    'releaseBlocker': 'Dieser Text beschreibt die alte WordPress-Website und muss für die neue Website neu erstellt werden.'}, re.sub(r'\n{3,}', '\n\n', ds).strip())

# ---------- Weiterleitungen (U7, U8): eine Datei für alle alten URLs ----------
import csv
rows = list(csv.DictReader(open(os.path.join(EXP, 'url-liste-weiterleitungen.csv')), delimiter=';'))
post_by_file = {}
for p in posts:
    post_by_file[unquote(p['slug'])] = p
existing_cat_slugs = set()
for p in posts:
    for cid in p['categories']:
        for n in cats[cid]['name'].split(','):
            n = html.unescape(n).strip()
            if n: existing_cat_slugs.add(ascii_slug(n))
page_new = {'/bauart-blog/': '/ratgeber/'}
redirects = []
for r in rows:
    old, typ, datei = r['alte_url'], r['typ'], r['neue_datei']
    to, status, note = None, 301, ''
    if typ in ('beitrag', 'beitrag-kurzlink'):
        stem = datei[11:-3]
        to = f'/ratgeber/{ascii_slug(stem)}/'
    elif typ in ('seite', 'seite-kurzlink'):
        stem = datei[:-3]
        cur = {'startseite': '/', 'bauart-blog': '/ratgeber/'}.get(stem, f'/{stem}/')
        if typ == 'seite' and old == cur:
            continue  # URL bleibt erhalten
        to = cur
    elif typ == 'kategorie':
        slug = old.strip('/').split('/')[-1]
        to = f'/ratgeber/thema/{slug}/' if slug in existing_cat_slugs else ('/ratgeber/thema/foerderung/' if slug == 'ratgeber-foerderung' else '/ratgeber/')
    elif typ in ('autor', 'blog-seite'):
        to = '/ratgeber/'
    elif old == '/feed/':
        to = '/feed.xml'
    elif old == '/comments/feed/':
        to, status, note = None, 410, 'Kommentarfunktion entfällt'
    if old.startswith('/?p='):
        redirects.append({'from': '/', 'query': old[2:], 'to': to, 'status': status})
    else:
        redirects.append({'from': unquote(old), 'to': to, 'status': status, **({'note': note} if note else {})})
os.makedirs(os.path.join(SRC, '_data'), exist_ok=True)
json.dump(redirects, open(os.path.join(SRC, '_data', 'redirects.json'), 'w'), ensure_ascii=False, indent=2)
json.dump(url_map, open(os.path.join(REPO, 'tools', 'url-map.json'), 'w'), ensure_ascii=False, indent=1)
print('Beiträge', len(posts), 'Bilder', len(used_images))
