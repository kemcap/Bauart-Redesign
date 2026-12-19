# Audit: Links, Weiterleitungen, Sitemap, robots.txt, Canonicals

Stand 19.12.2026 · Grundlage: Vorschau-Build und Produktions-Build (`SITE_ENV=production`) dieses Branches.
Die Weiterleitungen wurden nicht nur gelesen, sondern mit der erzeugten `.htaccess` auf einem lokalen
Apache 2.4 durchgespielt (gleiche Software wie bei one.com). Am Live-Server wurde nichts geändert.

## Ergebnis in Kürze

- **Interne Links:** 4.204 Verweise auf 49 Seiten geprüft (href, src, srcset). Kein kaputter Link, kein fehlender Sprungpunkt (#…), keine absoluten Eigen-Links.
- **Canonicals:** jede Seite hat genau eins, es zeigt auf die eigene Adresse unter `https://www.bauart-nrw.de/`.
- **Sitemap:** 40 Einträge, alle existieren, alle indexierbar; nicht drin sind nur noindex-Seiten (404, Impressum, Datenschutz, 7 Themenseiten mit weniger als 3 Beiträgen). `npm run check` prüft das bei jedem Build.
- **robots.txt:** Vorschau `Disallow: /` plus noindex-Kopfzeile; Produktion `Disallow:` (alles erlaubt) mit `Sitemap: https://www.bauart-nrw.de/sitemap.xml`.
- **Weiterleitungen:** jetzt 91 Regeln, 139 Testfälle auf Apache grün (jede Regel, mit und ohne Schrägstrich am Ende, plus Sonderfälle).

## Korrigiert

| # | Befund | Korrektur |
|---|---|---|
| 1 | Alte Adressen ohne Schrägstrich am Ende (z. B. `/feed` oder `/2026/06/04/beitrag`) liefen auf 404 | Adapter erzeugt für Pfade mit `/` am Ende jetzt `^pfad/?$` |
| 2 | 82 alte Schlagwort-Seiten (`/tag/…`) hatten kein Ziel | Sammelregel `/tag/…` → `/ratgeber/` |
| 3 | `/category/allgemein/` stand in der alten Kategorie-Sitemap, hatte kein Ziel | → `/ratgeber/` |
| 4 | Kategorie-Feeds, weitere Blätterseiten (`/bauart-blog/page/3/` …), Autor-Unterseiten, Datumsarchive (`/2026/06/`) und Kommentar-Feeds alter Beiträge liefen auf 404 | Sammelregeln für `/category/`, `/bauart-blog/`, `/author/`, `/2026/`; sie stehen hinter den genauen Regeln |
| 5 | Alte Yoast-Sitemaps (`/sitemap_index.xml`, `/post-`, `/page-`, `/category-sitemap.xml`, `/wp-sitemap.xml`) sind vermutlich in der Search Console hinterlegt | → `/sitemap.xml` |
| 6 | WordPress-Kurzlinks für Seiten (`/?page_id=…`) fehlten, nur `?p=` war abgedeckt | 13 Regeln ergänzt |
| 7 | 7 Kategorien leiteten auf Themenseiten mit weniger als 3 Beiträgen (noindex) | Ziel ist jetzt die passende Seite mit Inhalt: Bodenlegen, Kernsanierung, Tapezieren, Innen-/Außenputz, Kosten-Kernsanierung-Beitrag, Malerarbeiten-Thema, Ratgeber |
| 8 | Live: alte `http://`- oder Ohne-www-Adressen brauchten zwei Sprünge (erst https/www, dann neue URL) | Weiterleitungen stehen in Produktion vor der https/www-Regel und haben ein absolutes Ziel, also ein Sprung |
| 9 | Karten-Link „Route“ auf der Kontaktseite war ein `goo.gl`-Kurzlink (Google hat diese Kurzlinks abgekündigt) | Offizielles Google-Maps-Format mit der Adresse aus `organization.json` |

Die Schreibweisen `²` und `%C2%B2` in den drei alten Beitrags-URLs werden beide richtig umgeleitet (lokal getestet).
Der Punkt bleibt trotzdem auf der Livegang-Liste, weil die echte Prüfung auf dem one.com-Server passiert.

Technisch neu: `redirects.json` kennt `"match": "prefix"` für Sammelregeln (Schema und `scripts/check.mjs` angepasst).

## Nicht prüfbar in dieser Umgebung

- **Externe Links (31):** Die Arbeitsumgebung sperrt die meisten fremden Seiten. Stichprobe über den Abrufdienst: 5 von 6 laden (gesetze-im-internet.de, gips.de Merkblatt, KfW BEG-Anpassungen, Verbraucherzentrale GModG, MyHammer); `kfw.de/458` verweigert automatische Abrufe. Vorschlag: externe Links nach Livegang einmal im Browser durchklicken, danach vierteljährlich.

## Zur Entscheidung

1. **Alte Bild-Adressen `/wp-content/uploads/…`**: Google-Bildersuche und fremde Seiten verlinken sie. Wenn WordPress nach `/alt/` zieht, laufen sie auf 404. Vorschlag: Sammelregel `/wp-content/uploads/…` → `/alt/wp-content/uploads/…` (solange `/alt/` existiert) oder bewusst 404. Hängt am Umzugsplan.
2. **Impressum auf noindex**: Üblich und unkritisch; für lokale Suche wäre indexierbar leicht besser (Firmenname + Adresse). Vorschlag: so lassen.
3. **Leere Ordner auf der Vorschau**: Das Hochladen löscht entfernte Dateien, aber keine leeren Ordner (`/redesign/farbtest/` liefert deshalb 403 statt 404). Nur Vorschau, kein SEO-Effekt.

Nachtrag (Audit Lokale SEO): Das Logo im Firmen-Markup zeigte auf eine nicht vorhandene Datei. Behoben; `scripts/check.mjs` prüft jetzt auch Adressen in strukturierten Daten und og:image.
