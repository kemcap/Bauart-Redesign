# Audit: Sicherheit

Stand 19.12.2026 · Geprüft: Kopfzeilen (über den `.htaccess`-Adapter), Formular, Skripte, Abhängigkeiten,
Upload-Weg. Getestet auf lokalem Apache und auf der Vorschau https://www.bauart-nrw.de/redesign/.
Am Live-Server (WordPress) wurde nichts geändert.

## Ausgangslage

Die neue Seite ist rein statisch: kein PHP, keine Datenbank, kein Login, keine Plugins. Damit fallen die
häufigsten WordPress-Angriffe weg. Die alte WordPress-Seite verrät derzeit ihre PHP-Version (`X-Powered-By: PHP/8.5.14`);
das betrifft nur die Alt-Seite und erledigt sich mit dem Umzug.

## Kopfzeilen (Vorschau und Produktion)

| Kopfzeile | Wert | Stand |
|---|---|---|
| HTTPS-Zwang (Produktion) | 301 auf `https://www.bauart-nrw.de/…` | vorhanden |
| Strict-Transport-Security | `max-age=31536000` | vorhanden; `includeSubDomains`/`preload` bewusst nicht, solange nicht klar ist, ob alle Subdomains (z. B. Mail, SSH-Name) HTTPS können |
| Content-Security-Policy | nur eigene Quellen; Google Analytics nur in Produktion | **verschärft**, siehe unten |
| X-Frame-Options | `SAMEORIGIN` | **neu** (zusätzlich zu `frame-ancestors 'self'`) |
| Cross-Origin-Opener-Policy | `same-origin` | **neu** |
| X-Content-Type-Options | `nosniff` | vorhanden |
| Referrer-Policy | `strict-origin-when-cross-origin` | vorhanden |
| Permissions-Policy | Kamera, Mikrofon, Standort, Zahlung, USB aus | **erweitert** |
| upgrade-insecure-requests | nur Produktion | **neu** |
| Verzeichnislisten | `Options -Indexes` | vorhanden |
| Versteckte Dateien | `.htaccess`, `.deploy-manifest.json` usw. gesperrt (403) | **neu** (das Upload-Verzeichnis war vorher abrufbar) |

## Korrigiert

1. **Skripte ohne `'unsafe-inline'`**: Die übernommenen Gutenberg-Module in 12 Ratgeber-Beiträgen enthalten Inline-Skripte. Statt alle Inline-Skripte zu erlauben, berechnet der Build jetzt für jedes einen SHA-256-Hash und erlaubt nur genau diese. Test: alle 48 Seiten ohne CSP-Fehler; ein eingeschleustes fremdes Inline-Skript wird blockiert. Stile behalten `'unsafe-inline'` (style-Attribute im Gutenberg-HTML), das ist deutlich weniger kritisch.
2. **CSP für Google Analytics** an Googles Anleitung angepasst (`*.googletagmanager.com`), damit GA4 nach Einwilligung nicht an der CSP scheitert.
3. **Upload prüft den Server-Schlüssel**: Das Upload-Skript schickte das SFTP-Passwort, ohne zu prüfen, ob es wirklich mit dem one.com-Server spricht. Jetzt ist der Fingerabdruck `SHA256:iDgAh/1dj9HyXk3nOztS6nK7jJI1IyR2uUrxDCF9kI8` (ssh-ed25519) im Workflow hinterlegt; weicht er ab, bricht der Upload vor dem Login ab. Der Fingerabdruck ist öffentlich und kein Geheimnis.
4. **Abhängigkeiten**: `npm audit` meldete 6 Lücken (3 hoch) in Build-Werkzeugen (sharp/libvips, image-size, glob, minimatch). Aktualisiert auf eleventy-img 7.1.1 und html-validate 11.29.0: **0 Lücken**. Die erzeugten Seiten sind identisch bis auf die Reihenfolge von Attributen. Die Lücken betrafen nur den Build, nie Besucher (auf dem Server läuft kein Node).
5. **Formularfelder begrenzt** (`maxlength`: Name 120, E-Mail 254, Telefon 40, Ort 120, Zeitraum 80, Beschreibung 5000 Zeichen).

## Geprüft, in Ordnung

- Kein `innerHTML`, `eval` oder Ähnliches in eigenem JavaScript; Statusmeldungen nur per `textContent`.
- Keine Zugangsdaten im Repository (`scripts/check.mjs` prüft das bei jedem Build); SFTP-Daten nur als GitHub-Secrets.
- Workflows mit `permissions: contents: read`, Upload hart auf `webroots/www/redesign` begrenzt.
- Externe Links mit `target="_blank"` haben `rel="noopener"`.

## Offen für die Formular-Anbindung

- Serverseitige Prüfung aller Felder (Länge, E-Mail-Format), nie nur im Browser.
- Spam-Schutz: Honeypot-Feld plus Zeitprüfung; bei Bedarf ein datensparsamer Dienst (z. B. Friendly Captcha), dann CSP und Datenschutz ergänzen.
- Begrenzung der Anfragen pro Minute, Versand nur an eine feste Empfängeradresse (keine Kopie an die eingegebene Adresse, sonst Spam-Schleuder).
- Bei Foto-Upload: nur Bilddateien, Größenlimit, Dateien außerhalb des Webroots ablegen.
- CSP `form-action`/`connect-src` um den gewählten Dienst erweitern.

## Zur Entscheidung

1. **HSTS mit `includeSubDomains`** erst nach Cloudflare-Einrichtung, wenn alle Subdomains bekannt sind.
2. **Cloudflare** bringt zusätzlich Schutz vor Lastangriffen und Bot-Filter; Kopfzeilen danach erneut prüfen.
