"""Lädt dist/ per SFTP in genau einen Zielordner auf dem one.com-Webspace.

Nur geänderte Dateien werden hochgeladen; Dateien, die im Build nicht mehr
vorkommen, werden entfernt – ausschließlich innerhalb des Zielordners.
Zugangsdaten kommen aus SFTP_HOST, SFTP_USER, SFTP_PASSWORD; SFTP_HOSTKEY prüft den Server-Schlüssel.
Aufruf: python3 scripts/deploy/sftp-sync.py dist webroots/www   (Live-Seite)
Auf der Live-Wurzel werden geschützte Einträge (WordPress-Archiv /alt/, privates Kontakt-Backend,
alte Vorschau, one.com-Systemordner, Zeigerdatei des Formulars) nie beschrieben oder gelöscht.
"""
import base64, hashlib, json, os, posixpath, sys
import paramiko

def connect(host):
    # Nur IPv4: GitHub-Runner haben kein IPv6, sonst schlägt die Verbindung zeitweise mit "Network is unreachable" fehl.
    import socket, time
    last = None
    for attempt in range(4):
        try:
            addr = socket.getaddrinfo(host, 22, socket.AF_INET, socket.SOCK_STREAM)[0][4]
            sock = socket.create_connection(addr, timeout=20)
            return paramiko.Transport(sock)
        except OSError as e:
            last = e
            time.sleep(5 * (attempt + 1))
    raise SystemExit(f"Abbruch: keine Verbindung zum Server ({last})")


MANIFEST = ".deploy-manifest.json"
src, target = sys.argv[1], sys.argv[2].rstrip("/")
# Sicherung: nur diese zwei Ziele sind erlaubt (Kemal 19.12.: künftig direkt live).
if target not in ("webroots/www", "webroots/www/redesign"):
    sys.exit(f"Abbruch: Ziel {target!r} ist nicht freigegeben.")
PROTECTED = ("alt/", "redesign/", ".kontakt-privat/", "onewebmedia/", ".well-known/", "cgi-bin/", "api/.kontakt-pfad.php") if target == "webroots/www" else ()
def is_protected(rel):
    return any(rel == p.rstrip("/") or rel.startswith(p) for p in PROTECTED)

local = {}
for dirpath, _, files in os.walk(src):
    for f in files:
        p = os.path.join(dirpath, f)
        rel = os.path.relpath(p, src).replace(os.sep, "/")
        with open(p, "rb") as fh:
            local[rel] = hashlib.sha256(fh.read()).hexdigest()
clash = [r for r in local if is_protected(r)]
if clash:
    sys.exit(f"Abbruch: Build enthält geschützte Pfade: {clash[:5]}")

t = connect(os.environ["SFTP_HOST"].strip())
t.connect()
# Server-Schlüssel prüfen, bevor das Passwort gesendet wird (Schutz gegen untergeschobene Server).
# SFTP_HOSTKEY = Fingerabdruck "SHA256:…"; ist er nicht gesetzt, wird er nur angezeigt.
key = t.get_remote_server_key()
fp = "SHA256:" + base64.b64encode(hashlib.sha256(key.asbytes()).digest()).decode().rstrip("=")
print(f"Server-Schlüssel {key.get_name()} {fp}")
pinned = os.environ.get("SFTP_HOSTKEY", "").strip()
if pinned and pinned != fp:
    t.close()
    sys.exit("Abbruch: Server-Schlüssel stimmt nicht mit SFTP_HOSTKEY überein.")
if not pinned:
    print("Hinweis: SFTP_HOSTKEY ist nicht gesetzt, Server-Schlüssel wurde nicht geprüft.")
t.auth_password(os.environ["SFTP_USER"].strip(), os.environ["SFTP_PASSWORD"])
sf = paramiko.SFTPClient.from_transport(t)
sf.stat(target)  # Zielordner muss existieren

try:
    with sf.open(f"{target}/{MANIFEST}") as fh:
        remote = json.load(fh)
except IOError:
    remote = {}

made = set()
def ensure_dir(d):
    parts = d.split("/")
    for i in range(1, len(parts) + 1):
        sub = "/".join(parts[:i])
        if not sub or sub in made:
            continue
        try:
            sf.stat(f"{target}/{sub}")
        except IOError:
            sf.mkdir(f"{target}/{sub}")
        made.add(sub)

# .htaccess zuletzt hochladen, damit neue Regeln erst greifen, wenn alle Dateien da sind.
up = sorted((r for r, h in local.items() if remote.get(r) != h), key=lambda r: (r == ".htaccess", r))
for rel in up:
    ensure_dir(posixpath.dirname(rel))
    sf.put(os.path.join(src, rel), f"{target}/{rel}")
gone = [r for r in sorted(remote) if r not in local and not is_protected(r)]
for rel in gone:
    try:
        sf.remove(f"{target}/{rel}")
    except IOError:
        pass
with sf.open(f"{target}/{MANIFEST}", "w") as fh:
    fh.write(json.dumps(local, indent=0, sort_keys=True))
print(f"Hochgeladen: {len(up)}, entfernt: {len(gone)}, unverändert: {len(local) - len(up)}")
sf.close(); t.close()
