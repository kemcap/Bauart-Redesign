"""Einmaliger freigegebener Livegang; WordPress bleibt als geschütztes Archiv erhalten."""
import base64, hashlib, os, posixpath as pp, secrets, socket, stat, time
import urllib.request, urllib.error, json
from pathlib import Path
import paramiko

ROOT="webroots/www"
PREVIEW=ROOT+"/redesign"
ARCHIVE=ROOT+"/alt"
STAGE=PREVIEW+"/.live-stage-"+secrets.token_hex(6)
ORIGIN="https://www.bauart-nrw.de"
DIST=Path("dist")
DENY=b'Require all denied\n<IfModule mod_headers.c>\nHeader always set X-Robots-Tag "noindex, nofollow, noarchive"\n</IfModule>\n'

def connect():
    for attempt in range(4):
        try:
            addr=socket.getaddrinfo(os.environ["SFTP_HOST"].strip(),22,socket.AF_INET,socket.SOCK_STREAM)[0][4]
            t=paramiko.Transport(socket.create_connection(addr,timeout=20))
            t.connect()
            fp="SHA256:"+base64.b64encode(hashlib.sha256(t.get_remote_server_key().asbytes()).digest()).decode().rstrip("=")
            if fp!=os.environ["SFTP_HOSTKEY"].strip():
                t.close()
                raise RuntimeError("Server-Schlüssel falsch")
            t.auth_password(os.environ["SFTP_USER"].strip(),os.environ["SFTP_PASSWORD"])
            return t,paramiko.SFTPClient.from_transport(t)
        except OSError:
            if attempt==3: raise
            time.sleep(5*(attempt+1))

def exists(p):
    try: sf.lstat(p); return True
    except FileNotFoundError: return False

def put(p,data):
    with sf.open(p,"wb") as f: f.write(data)

def http(path, body=None):
    headers={"Cache-Control":"no-cache","User-Agent":"BAUART-Livecheck/1.0"}
    if body is not None: headers.update({"Content-Type":"application/json","Origin":ORIGIN})
    req=urllib.request.Request(ORIGIN+path+("?v=" if "?" not in path else "&v=")+secrets.token_hex(5),data=body,headers=headers)
    try:
        with urllib.request.urlopen(req,timeout=20) as r: return r.status,r.headers,r.read(300000)
    except urllib.error.HTTPError as e: return e.code,e.headers,e.read(300000)

def protected(url):
    code,h,b=http(url)
    if code!=403: raise RuntimeError(f"Zugriffsschutz nicht bestätigt ({code}): {url}")

def copy_tree(src,dst):
    sf.mkdir(dst,0o755)
    entries=sf.listdir_attr(src)
    entries.sort(key=lambda x:x.filename!=".htaccess")
    for e in entries:
        if e.filename.startswith("rate") or e.filename.startswith("receipts") or e.filename.endswith(".lock"): continue
        s,d=pp.join(src,e.filename),pp.join(dst,e.filename)
        if stat.S_ISDIR(e.st_mode): copy_tree(s,d)
        elif stat.S_ISREG(e.st_mode):
            with sf.open(s,"rb") as a,sf.open(d,"wb") as b:
                while True:
                    chunk=a.read(65536)
                    if not chunk: break
                    b.write(chunk)
            sf.chmod(d,0o600 if e.filename=="config.php" else 0o644)
        else: raise RuntimeError("Unerwarteter Dateityp im privaten Backend")

assert DIST.joinpath("index.html").is_file()
assert DIST.joinpath(".htaccess").is_file()
assert DIST.joinpath("api/contact.php").is_file()
assert os.environ.get("CONTACT_TURNSTILE_SITEKEY")
t,sf=connect()
archived=[]; installed=[]
try:
    entries={e.filename:e for e in sf.listdir_attr(ROOT)}
    if "alt" in entries: raise RuntimeError("Archiv /alt/ existiert bereits")
    for n in ("wp-admin","wp-content","wp-includes","index.php","wp-config.php",".htaccess","redesign"):
        if n not in entries: raise RuntimeError("Erwarteter WordPress-Eintrag fehlt: "+n)
    preserved={"redesign",".well-known","cgi-bin","onewebmedia"}
    new_names={p.name for p in DIST.iterdir()}|{".kontakt-privat"}
    if new_names & preserved: raise RuntimeError("Konflikt mit geschütztem Eintrag")
    move=[]
    for n,e in entries.items():
        if n in preserved: continue
        if stat.S_ISREG(e.st_mode) or (n in {"wp-admin","wp-content","wp-includes"} and stat.S_ISDIR(e.st_mode)): move.append(n)
        elif stat.S_ISDIR(e.st_mode) and n not in new_names:
            print("Unbeteiligter Ordner bleibt erhalten: "+n,flush=True)
        else: raise RuntimeError("Unbekannter Wurzeleintrag – zuerst prüfen: "+n)
    for p in ("core.php","config.php","turnstile.php","vendor/autoload.php",".htaccess"): sf.stat(PREVIEW+"/.kontakt-privat/"+p)
    print("Vorprüfung: WordPress vorhanden, Archiv frei, Kontakt-Backend vorhanden",flush=True)
    sf.mkdir(STAGE,0o755); put(STAGE+"/.htaccess",DENY); put(STAGE+"/probe.txt",b"private")
    protected("/redesign/"+pp.basename(STAGE)+"/probe.txt")
    sf.remove(STAGE+"/probe.txt")
    sf.mkdir(ARCHIVE,0o755); put(ARCHIVE+"/.htaccess",DENY); put(ARCHIVE+"/robots.txt",b"User-agent: *\nDisallow: /\n")
    put(ARCHIVE+"/probe.txt",b"private"); protected("/alt/probe.txt"); sf.remove(ARCHIVE+"/probe.txt")
    print("Geschütztes Staging und Archiv angelegt",flush=True)
    for p in sorted(DIST.rglob("*")):
        rel=p.relative_to(DIST).as_posix()
        target=STAGE+"/"+(".production-htaccess" if rel==".htaccess" else rel)
        if p.is_dir(): sf.mkdir(target,0o755)
        elif p.is_file():
            sf.put(str(p),target,confirm=True)
            if sf.stat(target).st_size!=p.stat().st_size: raise RuntimeError("Upload-Größe stimmt nicht")
    copy_tree(PREVIEW+"/.kontakt-privat",STAGE+"/.kontakt-privat")
    put(STAGE+"/api/.kontakt-pfad.php",b"<?php return dirname(__DIR__) . '/.kontakt-privat';\n")
    print("Produktionsdateien komplett vorbereitet",flush=True)
    for n in sorted(move,key=lambda x:(x==".htaccess",x)):
        target=ARCHIVE+("/.htaccess.wordpress-backup" if n==".htaccess" else "/robots.wordpress-backup.txt" if n=="robots.txt" else "/"+n)
        if exists(target): raise RuntimeError("Archivkonflikt: "+n)
        sf.rename(ROOT+"/"+n,target); archived.append((n,target))
    for n in sorted(new_names-{".htaccess"},key=lambda x:(x=="index.html",x)):
        if exists(ROOT+"/"+n): raise RuntimeError("Zielkonflikt: "+n)
        sf.rename(STAGE+"/"+n,ROOT+"/"+n); installed.append(n)
    sf.rename(STAGE+"/.production-htaccess",ROOT+"/.htaccess"); installed.append(".htaccess")
    print("Hauptdomain umgestellt – HTTP-Kontrolle",flush=True)
    def health():
        code,h,b=http("/")
        if code!=200 or b"data-indexing" not in b or "noindex" in h.get("X-Robots-Tag","").lower(): raise RuntimeError("Startseite nicht korrekt")
        code,h,b=http("/ratgeber/fassade-streichen-kosten-pro-m2/")
        if code!=200 or b"f-cost" not in b: raise RuntimeError("Ratgeber nicht aktuell")
        code,h,b=http("/kontakt/")
        if code!=200 or b'data-endpoint="/api/contact.php"' not in b or b"data-sitekey" not in b: raise RuntimeError("Kontaktseite nicht korrekt")
        code,h,b=http("/api/contact.php",b"{}")
        if code not in (400,422) or json.loads(b).get("status") not in ("invalid_json","invalid_fields"): raise RuntimeError("Kontakt-Backend nicht erreichbar")
        protected("/.kontakt-privat/config.php")
        protected("/alt/wp-config.php")
        protected("/alt/wp-admin/")
        code,h,b=http("/sitemap.xml")
        if code!=200 or b"/redesign/" in b or b"https://www.bauart-nrw.de/" not in b: raise RuntimeError("Sitemap nicht korrekt")
    last=None
    for i in range(3):
        try: health(); last=None; break
        except Exception as exc: last=exc; time.sleep(5)
    if last: raise last
    print("LIVE_OK: Hauptdomain, Ratgeber, Kontakt-Backend, Sitemap und Archivschutz bestätigt",flush=True)
except Exception:
    if archived or installed:
        print("Fehler – Rollback auf WordPress",flush=True)
        try:
            for n in reversed(installed): sf.rename(ROOT+"/"+n,STAGE+("/.production-htaccess" if n==".htaccess" else "/"+n))
            for n,target in reversed(archived): sf.rename(target,ROOT+"/"+n)
            print("ROLLBACK_OK: WordPress-Dateien wiederhergestellt",flush=True)
        except Exception:
            print("ROLLBACK_FEHLER: manuelle Wiederherstellung aus /alt/ erforderlich",flush=True)
    raise
finally:
    sf.close(); t.close()
