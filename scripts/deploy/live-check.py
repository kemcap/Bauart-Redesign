"""Prüft die Live-Seite nach jedem Deploy. Bricht mit Fehler ab, wenn etwas nicht stimmt."""
import json, secrets, sys, time, urllib.request, urllib.error

ORIGIN = "https://www.bauart-nrw.de"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None  # Weiterleitungen selbst prüfen, nicht folgen
opener = urllib.request.build_opener(NoRedirect)

def http(path, body=None):
    headers = {"Cache-Control": "no-cache", "User-Agent": "BAUART-Livecheck/1.0"}
    if body is not None:
        headers.update({"Content-Type": "application/json", "Origin": ORIGIN})
    url = ORIGIN + path + ("&" if "?" in path else "?") + "v=" + secrets.token_hex(4)
    req = urllib.request.Request(url, data=body, headers=headers)
    try:
        with opener.open(req, timeout=20) as r:
            return r.status, r.headers, r.read(400000)
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read(400000)

def check():
    code, h, b = http("/")
    assert code == 200 and b"data-indexing" in b, f"Startseite {code}"
    assert "noindex" not in (h.get("X-Robots-Tag") or "").lower() and b'name="robots" content="noindex' not in b, "Startseite noindex"
    csp = h.get("Content-Security-Policy") or ""
    for src in ("googletagmanager.com", "google-analytics.com", "challenges.cloudflare.com"):
        assert src in csp, f"CSP ohne {src}"
    code, h, b = http("/kontakt/")
    assert code == 200 and b'data-endpoint="/api/contact.php"' in b, f"Kontakt {code}"
    code, h, b = http("/api/contact.php", b"{}")
    assert code in (400, 422) and json.loads(b).get("status") in ("invalid_json", "invalid_fields"), f"Kontakt-Backend {code}"
    for p in ("/.kontakt-privat/config.php", "/alt/wp-config.php"):
        assert http(p)[0] == 403, f"Schutz fehlt: {p}"
    code, h, b = http("/sitemap.xml")
    assert code == 200 and b"/redesign/" not in b, f"Sitemap {code}"
    code, h, b = http("/2026/06/04/wasserschaden-in-der-wohnung-was-jetzt-zu-tun-ist/")
    assert code == 301 and "/ratgeber/wasserschaden-in-der-wohnung-was-jetzt-zu-tun-ist/" in h.get("Location", ""), f"Weiterleitung {code}"

last = None
for i in range(3):
    try:
        check(); print("LIVE_OK"); sys.exit(0)
    except Exception as e:
        last = e; time.sleep(6)
sys.exit(f"Live-Prüfung fehlgeschlagen: {last}")
