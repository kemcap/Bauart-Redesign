# Entscheidungen – BAUART Website

Format: Datum · Regel-ID · Entscheidung · Grund. Verworfene Ansätze stehen unten.

## Grundsatz
- 2026-12-18 · Geltungsbereich · **Live-Website**, keine Demo. · Vorgabe Kemal; ersetzt die WordPress-Seite.
- 2026-12-18 · A2 · Eleventy 3.1.8 mit Nunjucks als ES-Modul, Node 22. · Standard.
- 2026-12-18 · V4.3 · Gestaltung ist ein originalgetreuer Nachbau von `index.html` (GitHub Pages, Variante C „warm-flow“). `design.css` ist das Original-CSS unverändert; Unterseiten nutzen nur dessen Bausteine. · Kemal: „Nachbau, nichts erfinden“.
- 2026-12-18 · V4.3 · Das Kundenbriefing (PDF) wird für diesen Bau **ignoriert**. · Ausdrückliche Anweisung Kemal.
- 2026-12-18 · Sprachen · Nur Deutsch, ohne Sprachpräfix; Struktur sprachfähig (`src/content/<lang>/`, `ui.<lang>.json`, `translationKey`). · Vorgabe.

## Inhalte und URLs
- 2026-12-18 · U7, U8 · Ratgeber-Artikel ziehen von `/JJJJ/MM/TT/slug/` nach **`/ratgeber/slug/`** um; jede alte URL (auch `?p=ID`, Kategorien, Autor, Feeds) bekommt dauerhaft eine 301 in `src/_data/redirects.json`. `/comments/feed/` liefert 410. Liste mit Abgleich: `tools/url-map.json`. · Kemal hat zugestimmt; Neuaufbau, danach Sitemap in der Search Console einreichen.
- 2026-12-18 · U1 · Leistungsseiten, Über uns, Kontakt, Datenschutz behalten ihre alten URLs (z. B. `/anstrich-malerarbeiten/`, `/fassadengestaltung-2/`). · Ranking und Links erhalten.
- 2026-12-18 · U1 · Impressum bekommt die eigene URL `/impressum/` (früher Teil von `/kontakt/`). · Klarere Struktur, `/kontakt/` bleibt bestehen.
- 2026-12-18 · D2, D4 · Ratgeber-Artikel bleiben als **HTML aus Gutenberg** (inkl. artikeleigener `<style>`- und `<script>`-Module, Akkordeons, FAQ). Nur bereinigt: `srcset`, absolute Links, Telefonnummer (→ `organization`), Adresse (→ `organization`). `<style>` wird beim Build in den `<head>` verschoben. · Kemal: HTML/CSS/JS der Blog-Designs übernehmen.
- 2026-12-18 · D1 · Kontaktdaten in Artikeln und Rechtstexten als Nunjucks-Variablen. · Eine Quelle.
- 2026-12-18 · K9 · Kennzahlen aus „Über uns“ (12/18/200+) entfernt, keine neuen erfunden. Fehlende Seitenbeschreibungen wurden aus dem vorhandenen Text gebildet, nicht neu erfunden.
- 2026-12-18 · D1 · Kachel „Kernsanierung“ verweist auf den Ratgeber-Artikel, weil es keine Leistungsseite gibt. · Wie im Entwurf zehn Kacheln.
- 2026-12-18 · Inhalte · Offensichtliche Tippfehler in Leistungsseiten korrigiert („So wird's gemacht“, „Farben mit“), sonst Texte unverändert.

## Technik
- 2026-12-18 · R10 · Hosting-Adapter `apache-htaccess` (one.com, Apache-kompatibel – noch zu bestätigen). Er erzeugt nur `.htaccess` (Weiterleitungen, Kopfzeilen, Cache). Kein Transport, keine Zugangsdaten. · Transportweg ist offen; zunächst manueller Upload von `dist/` durch eine Person.
- 2026-12-18 · R4 · Jeder Build ist Vorschau und `noindex` (Meta, `robots.txt`, `X-Robots-Tag`), außer `SITE_ENV=production`. · Vorschau darf nie indexiert werden.
- 2026-12-18 · S2 · CSP mit `'unsafe-inline'` für Skripte und Stile. · Die übernommenen Gutenberg-Module enthalten Inline-Code; Nonces sind bei statischer Auslieferung ohne Server-Logik nicht möglich.
- 2026-12-18 · A7, S4 · Kontaktformular als Modul ohne Backend (`endpoint: null`): sendet nichts, nennt Telefon und E-Mail. · Formularlösung noch nicht entschieden.
- 2026-12-18 · Q6 · **Abweichung:** keine automatische Barrierefreiheitsprüfung in `check` (`checks.a11yAutomated: false`). Grund: axe/pa11y brauchen einen Browser-Download, der im Build nicht vorgesehen ist. Ersatz bis dahin: html-validate (inkl. ARIA-Regeln) und manuelle Prüfung je Vorlagentyp. Betroffen: alle Seiten.
- 2026-12-18 · Q9 · Bilder: Varianten 480/960/1600 px als WebP + Original, Maße automatisch. Die Fotos sind Stock-/KI-Bilder aus dem Bestand.
- 2026-12-18 · A10 · `src/system/` für sitemap.xml, robots.txt, feed.xml; `tools/` für einmalige Migrationsskripte.
- 2026-12-18 · U6 · Themenseiten `/ratgeber/thema/<slug>/` sind indexierbar und stehen in der Sitemap.
- 2026-12-19 · R10 · **Abweichung:** Transport per SFTP aus GitHub Actions (`.github/workflows/vorschau.yml`, `scripts/deploy/sftp-sync.py`, Python/paramiko). Jeder Push auf den Neubau-Branch lädt die Vorschau nach `webroots/www/redesign` (= bauart-nrw.de/redesign/, noindex). Das Skript schreibt nur in diesen Ordner. Zugangsdaten nur als Repository-Secrets. Livegang ist ein eigener, manueller Schritt nur durch Kemal und noch nicht eingerichtet. · Kemal: einfaches Deployment ohne komplizierte Standards.
- 2026-12-19 · R10 · `PATH_PREFIX` (z. B. `/redesign/`) baut die Seite für einen Unterordner; im Unterordner entfallen die Weiterleitungen der Live-Seite. Ohne Variable bleibt alles wie bisher. · Vorschau neben der laufenden WordPress-Seite.
- 2026-12-19 · K10 · **Abweichung:** Der CI-Job `protected-paths` blockiert nicht mehr (`continue-on-error`), kein Label `freigabe` nötig. · Kemal: keine Labels oder Pflichtprüfungen, die den Ablauf aufhalten.

- 2026-12-19 · V4.3 · Farben der Gutenberg-Module in den Ratgeber-Artikeln auf die Farbwelt des Designs abgebildet (Blau → Grün #465b48, Rot → Dunkelgrün #344338, Hellgrün → Linienton, Flächen → Beige). Struktur unverändert. Skript: `tools/ratgeber-farben.py`. · Kemal: Artikel sollen ruhiger und im neuen Design erscheinen.
- 2026-12-19 · V4.3 · Startseite: Leistungs-Laufband (nur CSS) unter dem Hero; Hero + Laufband = 100svh. Einblicke: Kartenbeschriftung oben, abgelegte Karten gleiten zur Seite und blenden aus. · Kemal.
- 2026-12-19 · K9 · Impressum und Datenschutz als Entwurf mit heutigem Stand; nur Fakten der neuen Website, keine erfundenen Angaben. · Kemal.

## Verworfen
- 2026-12-18 · Eigener Entwurf „angelehnt“ an das Design (Source Serif/Inter) – verworfen, kein Nachbau.
- 2026-12-18 · Einarbeitung des Kundenbriefings in die Startseite – verworfen auf Anweisung.
- 2026-12-18 · Statische Vorlagen (`vorlagen/`, Python-Generator) – durch den Eleventy-Bau ersetzt; im Git-Verlauf erhalten.
- 2026-12-18 · Blog-URLs mit Datum beibehalten – verworfen zugunsten `/ratgeber/slug/`.
- 2026-12-19 · Tracking · Kemal: Die Website nutzt bewusst Google Analytics 4 und die Google Search Console. Neues Modul `src/modules/consent` (nach dem Vorbild der CreAid-Media Tracking Engine V1.0): Opt-in-Banner, Consent Mode v2 (Werbung immer verweigert), GA4 lädt erst nach Einwilligung und nur im Produktions-Build auf www.bauart-nrw.de; Auswahl 180 Tage im localStorage, Widerruf über „Cookie-Einstellungen“ im Footer. Aufbau, Texte und Button-Gestaltung 1:1 wie auf creaid-media.de (Kemal: „bitte nichts abändern“); „Akzeptieren“ ist dort optisch hervorgehoben – Hinweis auf das Risiko ungleicher Gestaltung wurde gegeben, Kemal hat entschieden. CSP erlaubt Google-Hosts nur im Produktions-Build. GA4-ID und Search-Console-Code stehen als [PLATZHALTER] in config.json und blockieren den Produktions-Build. · Abweichung von der ursprünglichen Festlegung „keine Cookies, kein Tracking“.
- 2026-12-19 · U7, U8 · Weiterleitungen ergänzt: Sammelregeln (`"match": "prefix"`) für `/tag/`, `/category/`, `/author/`, `/bauart-blog/`, `/2026/`, alte Yoast-Sitemaps, `?page_id=`; Pfade greifen auch ohne Schrägstrich am Ende; in Produktion absolutes Ziel vor der https/www-Regel (ein Sprung). Kategorien mit noindex-Themenseite zeigen auf die passende Seite mit Inhalt. · Audit Links (docs/AUDIT-LINKS.md), Kemal hat direkte Korrektur von Technik/Struktur/Links erlaubt.
- 2026-12-19 · Sicherheit · CSP ohne `'unsafe-inline'` für Skripte: die Inline-Skripte der Gutenberg-Module werden beim Build gehasht (SHA-256) und einzeln erlaubt; Stile behalten `'unsafe-inline'` (style-Attribute). Neu: X-Frame-Options, COOP, versteckte Dateien gesperrt, in Produktion upgrade-insecure-requests. SFTP-Upload prüft den Server-Schlüssel (SFTP_HOSTKEY). eleventy-img 7.1.1 und html-validate 11.29.0 (npm audit: 0 Lücken; Ausgabe identisch bis auf Attribut-Reihenfolge). · Audit Sicherheit (docs/AUDIT-SICHERHEIT.md).
- 2026-12-19 · Gestaltung · Glas-Glanz (Knöpfe, Fußzeile alle ~3 s versetzt und nur sichtbar; Ticker an die Scrollposition gekoppelt) und feine Putz-Textur aus SVG-Rauschen auf allen farbigen Flächen mit leichter Gegenbewegung beim Scrollen; nur transform/opacity, aus bzw. statisch bei „Bewegung reduzieren“. Für das CSS-Budget wurden die ungenutzten Entwurfsvarianten a/b/d/e aus design.css entfernt (ca. 10 KB, Seiten pixelgleich geprüft). · Kemal 19.12.
- 2026-12-19 · A7, S4 · Kemal: Kontaktformular „wie bei CreAid Media“. Übernommen: gleichursprünglicher PHP-Endpunkt `/api/contact.php` (öffentlich nur der Einstieg), Anwendung + `config.php` + PHPMailer in einem privaten Ordner außerhalb der Webordner, Versand per SMTP (one.com `send.one.com:465`), Prüfung von Ursprung, Content-Type, Größe, Feldern und Leistungsliste, Honeypot `website`, Anfragen-Limit (3 je IP / 30 gesamt in 10 Min., IP nur als HMAC), Doppelsendeschutz 10 Min., Erfolg erst nach SMTP-Annahme, optional Cloudflare Turnstile. Angepasst: BAUART-Felder (Kundentyp, Objektort, Zeitraum), Leistungsliste aus `services.json` (scripts/contact-services.mjs, geprüft in check.mjs), kein HubSpot. Installation manuell über Workflow „Kontaktformular installieren“; bis dahin `endpoint: null`. Code: `backend/`, Tests `php backend/tests/contact-test.php`.
