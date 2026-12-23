# AGENTS.md – BAUART Projekte GmbH, Website

## Zweck
Website der BAUART Projekte GmbH (Renovierung und Innenausbau, Gummersbach), Nachfolger der
WordPress-Seite www.bauart-nrw.de. Projekttyp: **Live-Website** (keine Demo).
Gestaltung = Entwurf in `index.html` im Wurzelverzeichnis (GitHub Pages, Variante C „warm-flow“).
Dieser Entwurf ist die Designreferenz und nicht Teil des Builds. Nichts Eigenes gestalten.

## Standard-Version
CreAid Website Architecture Standard **v1.0** – Kopie in `docs/standard/`. Bei Widerspruch gilt der Standard.
Vor jeder Änderung: diese Datei, `site.config.json` und `docs/DECISIONS.md` lesen, `npm run doctor` ausführen.

## Befehle
| Befehl | Wirkung |
|---|---|
| `npm ci` | Abhängigkeiten exakt aus der Lockdatei (Node 22, siehe `.nvmrc`) |
| `npm run dev` | lokale Vorschau mit Neuladen |
| `npm run build` | baut nach `dist/` (Vorschau, überall `noindex`) |
| `SITE_ENV=production npm run build` | Livestand: indexierbar, HTTPS/www-Weiterleitung in `.htaccess` |
| `npm run check` | Build und alle Pflichtprüfungen; muss vor Merge und Release grün sein |
| `npm run doctor` | Zustand: Module, Sprachen, Seiten, Adapter, Hinweise |
| `npm run ai:context` | geheimnisfreie Zusammenfassung für Chats ohne Repo-Zugriff |

## Wo ändere ich was
| Was | Wo |
|---|---|
| Firmenname, Adresse, Telefon, E-Mail, Social, Google-Link | `src/_data/organization.json` (nur dort, D1) |
| Hauptmenü, Button, Rechtslinks | `src/_data/navigation.json` |
| Oberflächentexte (Buttons, Labels) | `src/_data/ui.de.json` |
| Leistungskacheln Startseite | `src/_data/services.json` |
| Kundenstimmen, Galerie | `src/_data/reviews.json`, `src/_data/gallery.json` |
| Startseite | `src/content/de/startseite.njk` |
| Leistungsseiten (alte URLs bleiben) | `src/content/de/leistungen/*.md` |
| Ratgeber-Artikel (Gutenberg-HTML inkl. eigenem CSS/JS) | `src/content/de/ratgeber/*.html` |
| Ratgeber-Übersicht, Themenseiten | `src/content/de/ratgeber.njk`, `ratgeber-thema.njk` |
| Über uns, Kontakt, Impressum, Datenschutz, 404 | `src/content/de/*.md`, `*.njk` |
| Layouts, Kopf, Fußbereich, SEO-Kopf | `src/_includes/layouts/`, `src/_includes/partials/` |
| Gestaltung | `src/assets/css/design.css` (Original, unverändert), `site.css` (Unterseiten), `content.css` (Gutenberg-Grundstile) |
| Verhalten (Menü, Animationen, Galerie, Akkordeon) | `src/assets/js/site.js` |
| Bilder | `src/assets/images/` (Varianten erzeugt der Build) |
| Kontaktformular | `src/modules/contact-form/` (Backend: `config.json` → `endpoint`) |
| Weiterleitungen alter URLs | `src/_data/redirects.json` (geschützt) |
| URL-Muster Ratgeber/Themen | `site.config.json` → `urls` (geschützt) |
| Sitemap, robots.txt, Feed | `src/system/` |
| Server-Regeln (.htaccess) | wird erzeugt von `scripts/adapters/apache-htaccess.mjs` |
| Prüfungen | `scripts/check.mjs` (geschützt) |
| Entscheidungen, offene Fragen | `docs/DECISIONS.md`, `docs/OFFENE-FRAGEN.md` |

Abweichung von der Standard-Ablage (A10): `src/system/` enthält die Nicht-HTML-Ausgaben,
`tools/` die einmaligen Migrationsskripte aus dem WordPress-Export (nicht Teil des Builds).

## Geschützte Pfade
Nur mit ausdrücklicher Freigabe ändern (K7). CI blockiert Änderungen ohne Markierung `[freigabe]`
im PR-Titel oder Label `freigabe` (K10):
`site.config.json`, `schemas/`, `scripts/`, `eleventy.config.js`, `src/_data/redirects.json`,
`src/modules/`, `.github/`, `docs/standard/`, `package.json`, `package-lock.json`.

## Verbote
- Nicht veröffentlichen, nicht deployen, keine Produktionsfreigabe auslösen oder umgehen (K6).
- Keine Zugangsdaten anfragen, ausgeben oder einchecken (S1).
- Keine Prüfung abschalten oder lockern, keine Dateien in `dist/` bearbeiten (K8).
- Keine Inhalte, Zahlen, Zertifikate, Kundennamen, Übersetzungen oder Rechtstexte erfinden (K9).
  Fehlt etwas: Eintrag in `docs/OFFENE-FRAGEN.md` mit Regel-ID.
- Kontaktdaten nie in Seitenquellen schreiben, sondern `{{ organization.* }}` nutzen (D1).
- Alte URLs nie ersatzlos entfernen; jede bekommt ein Ziel in `redirects.json` (U7, U8).
- Gestaltung nicht neu erfinden; neue Bausteine nur in der Formensprache von `index.html`.

## Freigaben
- Designfreigabe: Kemal (CreAid-Media) nach Redesign-Masterworkflow V4.3.
- Produktionsfreigabe: nur die Agenturleitung CreAid-Media, nie eine KI (R5).
- Vor dem Livegang offen: Release-Blocker in Impressum und Datenschutz, Formular-Backend,
  Transportweg zum Server (siehe `docs/OFFENE-FRAGEN.md`).
- Fertig melden nur mit grünem `npm run check`, Liste geänderter Dateien, Regel-IDs und offenen Fragen.
