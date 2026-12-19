"""Lädt dist/ per SFTP in genau einen Zielordner auf dem one.com-Webspace.

Nur geänderte Dateien werden hochgeladen; Dateien, die im Build nicht mehr
vorkommen, werden entfernt – ausschließlich innerhalb des Zielordners.
Zugangsdaten kommen aus SFTP_HOST, SFTP_USER, SFTP_PASSWORD.
Aufruf: python3 scripts/deploy/sftp-sync.py dist webroots/www/redesign
"""
import hashlib, json, os, posixpath, sys
import paramiko

MANIFEST = ".deploy-manifest.json"
src, target = sys.argv[1], sys.argv[2].rstrip("/")
# Sicherung: nur der Vorschau-Ordner ist erlaubt, nie die Wurzel der Live-Seite.
if target != "webroots/www/redesign":
    sys.exit(f"Abbruch: Ziel {target!r} ist nicht freigegeben.")

local = {}
for dirpath, _, files in os.walk(src):
    for f in files:
        p = os.path.join(dirpath, f)
        rel = os.path.relpath(p, src).replace(os.sep, "/")
        with open(p, "rb") as fh:
            local[rel] = hashlib.sha256(fh.read()).hexdigest()

t = paramiko.Transport((os.environ["SFTP_HOST"].strip(), 22))
t.connect()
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

up = [r for r, h in sorted(local.items()) if remote.get(r) != h]
for rel in up:
    ensure_dir(posixpath.dirname(rel))
    sf.put(os.path.join(src, rel), f"{target}/{rel}")
gone = [r for r in sorted(remote) if r not in local]
for rel in gone:
    try:
        sf.remove(f"{target}/{rel}")
    except IOError:
        pass
with sf.open(f"{target}/{MANIFEST}", "w") as fh:
    fh.write(json.dumps(local, indent=0, sort_keys=True))
print(f"Hochgeladen: {len(up)}, entfernt: {len(gone)}, unverändert: {len(local) - len(up)}")
sf.close(); t.close()
