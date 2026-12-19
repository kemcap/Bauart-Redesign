"""Installiert den privaten Teil des Kontaktformulars per SFTP auf one.com (manuell, nur auf Freigabe).

Lädt backend/contact (core.php, turnstile.php, services.json, vendor/) und eine aus Secrets erzeugte
config.php in EINEN Ordner außerhalb der Webordner. Der öffentliche Einstieg /api/contact.php kommt mit dem
normalen Build; sein Pfad zum privaten Ordner steht in der Repo-Variable CONTACT_PRIVATE_DIR.

Umgebung: SFTP_HOST, SFTP_USER, SFTP_PASSWORD, SFTP_HOSTKEY (Pflicht),
          CONTACT_SMTP_USER, CONTACT_SMTP_PASSWORD, CONTACT_RECIPIENT,
          optional CONTACT_TURNSTILE_SECRET, CONTACT_ENABLED ("true" schaltet den Versand ein).
Aufruf:   python3 scripts/deploy/contact-install.py backend/contact bauart-kontakt-privat [--nur-pruefen]
"""
import base64, hashlib, os, posixpath, re, secrets, sys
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


src, target = sys.argv[1], sys.argv[2].strip().rstrip("/")
check_only = "--nur-pruefen" in sys.argv
# Lage: one.com erlaubt keine eigenen Ordner direkt in webroots/, und das Login-Verzeichnis ist für PHP
# nicht lesbar (Diagnose 19.12.). Deshalb liegt der private Ordner im Vorschau-Ordner, gesperrt per .htaccess.
# Sicherung: genau dieser eine Pfad, nie die Live-Seite.
if target not in ("webroots/www/.kontakt-privat", "webroots/www/redesign/.kontakt-privat"):
    sys.exit(f"Abbruch: Ziel {target!r} ist nicht erlaubt.")
OLD_HOME_DIR = "bauart-kontakt-privat"  # erster Versuch im Login-Verzeichnis, wird aufgeräumt

def php_str(v: str) -> str:
    return "'" + v.replace("\\", "\\\\").replace("'", "\\'") + "'"

env = os.environ
email = re.compile(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", re.I)
for k in ("CONTACT_SMTP_USER", "CONTACT_RECIPIENT"):
    if not check_only and not email.fullmatch(env.get(k, "").strip()):
        sys.exit(f"Abbruch: {k} fehlt oder ist keine E-Mail-Adresse.")
if not check_only and not env.get("CONTACT_SMTP_PASSWORD"):
    sys.exit("Abbruch: CONTACT_SMTP_PASSWORD fehlt.")
turnstile = env.get("CONTACT_TURNSTILE_SECRET", "").strip()
# Pflicht nur, wenn auch der Site-Key gesetzt ist: sonst fehlt das Widget im Formular und jede Anfrage scheitert.
if turnstile and not env.get("CONTACT_TURNSTILE_SITEKEY", "").strip():
    print("Hinweis: CONTACT_TURNSTILE_SECRET ist gesetzt, aber die Variable CONTACT_TURNSTILE_SITEKEY fehlt. Turnstile bleibt aus.")
    turnstile = ""
print("Turnstile:", "an" if turnstile else "aus")
config = f"""<?php
declare(strict_types=1);
// Erzeugt von scripts/deploy/contact-install.py – nicht von Hand ändern, nicht ins Repo.
return [
    'enabled' => {'true' if env.get('CONTACT_ENABLED') == 'true' else 'false'},
    'allowed_origins' => ['https://www.bauart-nrw.de'],
    'smtp_host' => 'send.one.com',
    'smtp_port' => 465,
    'smtp_username' => {php_str(env.get('CONTACT_SMTP_USER', '').strip())},
    'smtp_password' => {php_str(env.get('CONTACT_SMTP_PASSWORD', ''))},
    'recipient' => {php_str(env.get('CONTACT_RECIPIENT', '').strip())},
    'turnstile_required' => {'true' if turnstile else 'false'},
    'turnstile_secret' => {php_str(turnstile)},
    'turnstile_hostnames' => ['www.bauart-nrw.de', 'bauart-nrw.de'],
    'rate_secret' => {php_str(secrets.token_hex(32))},
];
"""

files = []
for name in ("core.php", "turnstile.php", "services.json"):
    files.append(name)
for dirpath, _, names in os.walk(os.path.join(src, "vendor")):
    for n in names:
        files.append(os.path.relpath(os.path.join(dirpath, n), src).replace(os.sep, "/"))
if not check_only and not any(f == "vendor/autoload.php" for f in files):
    sys.exit("Abbruch: vendor/autoload.php fehlt (vorher composer install).")

t = connect(env["SFTP_HOST"].strip())
t.connect()
key = t.get_remote_server_key()
fp = "SHA256:" + base64.b64encode(hashlib.sha256(key.asbytes()).digest()).decode().rstrip("=")
if fp != env.get("SFTP_HOSTKEY", "").strip():
    t.close()
    sys.exit(f"Abbruch: Server-Schlüssel {fp} stimmt nicht mit SFTP_HOSTKEY überein.")
t.auth_password(env["SFTP_USER"].strip(), env["SFTP_PASSWORD"])
sf = paramiko.SFTPClient.from_transport(t)
home = sf.normalize(".")
print(f"Login-Verzeichnis: {home}")
print("Inhalt:", ", ".join(sorted(sf.listdir("."))))
absolute = posixpath.join(home, target)
print(f"Privater Ordner wäre: {absolute}  (als Repo-Variable CONTACT_PRIVATE_DIR eintragen)")
if check_only:
    sf.close(); t.close()
    sys.exit(0)

def diagnose():
    # Einmalige Prüfung, was PHP auf dem Webserver sieht; Datei wird sofort wieder gelöscht.
    import urllib.request
    name = f"diag-{secrets.token_hex(8)}.php"
    probe = "<?php header('Content-Type: text/plain'); $p=dirname(__DIR__)." + php_str("/" + posixpath.basename(target)) + ";" + """
echo 'php=',PHP_VERSION,"\n";
echo 'open_basedir=',ini_get('open_basedir')?:'-',"\n";
echo 'dir=',realpath(__DIR__),"\n";
echo 'private_is_dir=',var_export(@is_dir($p),true),"\n";
foreach(['core.php','config.php','vendor/autoload.php','services.json'] as $f) echo $f,'=',var_export(@is_readable($p.'/'.$f),true),"\n";
echo 'private_writable=',var_export(@is_writable($p),true),"\n";
echo 'allow_url_fopen=',ini_get('allow_url_fopen'),"\n";
echo 'home_guess_exists=',var_export(@is_dir(dirname(realpath(__DIR__),4)),true),"\n";
"""
    with sf.open(f"{target.rsplit('/', 1)[0]}/api/{name}", "w") as fh:
        fh.write(probe)
    try:
        print(urllib.request.urlopen("https://www.bauart-nrw.de" + ("/redesign" if "/redesign/" in target else "") + f"/api/{name}", timeout=20).read().decode())
    finally:
        sf.remove(f"{target.rsplit('/', 1)[0]}/api/{name}")

if "--diagnose" in sys.argv:
    diagnose()
    sf.close(); t.close()
    sys.exit(0)

made = set()
def ensure_dir(d):
    parts = d.split("/")
    for i in range(1, len(parts) + 1):
        sub = "/".join(parts[:i])
        if sub in made:
            continue
        try:
            sf.stat(sub)
        except IOError:
            sf.mkdir(sub, 0o755)
        made.add(sub)

ensure_dir(target)
# Zweite Sperre neben der Lage außerhalb von webroots/www: Apache liefert hier nichts aus.
with sf.open(f"{target}/.htaccess", "w") as fh:
    fh.write("Require all denied\n")
for rel in files:
    ensure_dir(posixpath.dirname(f"{target}/{rel}"))
    sf.put(os.path.join(src, rel), f"{target}/{rel}")
with sf.open(f"{target}/config.php", "w") as fh:
    fh.write(config)
sf.chmod(f"{target}/config.php", 0o600)
# Zeiger für den öffentlichen Einstieg (nur im Vorschau-Ordner; versteckte Datei, per .htaccess gesperrt).
web = target.rsplit("/", 1)[0]
sf.stat(web)
try:
    sf.stat(f"{web}/api")
except IOError:
    sf.mkdir(f"{web}/api")
with sf.open(f"{web}/api/.kontakt-pfad.php", "w") as fh:
    # Relativ zum Einstieg webroots/www/redesign/api: eine Ebene hoch = webroots/www/redesign/
    fh.write("<?php return dirname(__DIR__) . " + php_str("/" + posixpath.basename(target)) + ";\n")
print(f"Zeiger geschrieben: {web}/api/.kontakt-pfad.php")
def rmtree(d):
    for e in sf.listdir_attr(d):
        p = f"{d}/{e.filename}"
        if e.st_mode is not None and (e.st_mode & 0o170000) == 0o040000:
            rmtree(p)
        else:
            sf.remove(p)
    sf.rmdir(d)
try:
    sf.stat(OLD_HOME_DIR)
    rmtree(OLD_HOME_DIR)
    print(f"Alten Ordner {OLD_HOME_DIR} im Login-Verzeichnis entfernt")
except IOError:
    pass
diagnose()
print(f"Installiert: {len(files)} Dateien + config.php nach {absolute} (Versand {'an' if env.get('CONTACT_ENABLED') == 'true' else 'aus'})")
sf.close(); t.close()
