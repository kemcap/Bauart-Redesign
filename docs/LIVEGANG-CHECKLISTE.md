# Livegang-Checkliste bauart-nrw.de

Laufende Liste der Schritte, die vor oder direkt nach dem Livegang noch erledigt werden müssen.
Nur festgehalten, nichts davon ist ausgeführt. Der Livegang selbst ist ein eigener manueller Schritt durch Kemal.
Rechtliche und inhaltliche Detailfragen stehen in [OFFENE-FRAGEN.md](OFFENE-FRAGEN.md).

Status: **offen** · **in Arbeit** · **wartet auf Angabe** · **erledigt**

## Anbindungen

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Search Console | Property für bauart-nrw.de anlegen, Verifizierungs-Code in `src/modules/consent/config.json` (`searchConsoleToken`) eintragen, nach Livegang Sitemap einreichen und Indexierung prüfen | wartet auf Angabe (Code) |
| Kontaktformular | Versandweg festlegen (Dienst oder eigenes Backend), Spam-Schutz, Bestätigung nach Versand, Empfängeradresse; danach optionaler Foto-Upload; Datenschutz um den Versandweg ergänzen | offen |
| Cloudflare | DNS/Proxy einrichten, danach Cache-Header und Ladezeiten neu messen, Konflikte mit one.com-Varnish prüfen | offen |
| Google Analytics 4 | Mess-ID (`G-…`) in `src/modules/consent/config.json` eintragen, Aufbewahrungsdauer festlegen, Google-Auftragsverarbeitung bestätigen | wartet auf Angabe |
| Google-Bewertungen | Täglicher Abgleich per GitHub-Workflow; Weg klären (Business-Profile-API = alle Bewertungen, braucht Profilzugriff; Places-API = nur 5). Frage an BAUART, wer das Profil verwaltet | offen |

## Inhalte und Recht

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Platzhalter Impressum/Datenschutz | 9 `[PLATZHALTER: …]` füllen (Geschäftsführer, Registergericht, HRB, Versicherung, MStV-Verantwortlicher, DSB, one.com/AV-Vertrag, Log-Speicherdauer, Formular-Transportweg). Produktions-Build scheitert, solange welche übrig sind | wartet auf Angabe |
| Rechtliche Prüfung | Impressum, Datenschutz und Cookie-Banner prüfen lassen | offen |
| Echte Fotos | Freigegebene Baustellen-/Teamfotos von BAUART; erst dann Referenzen, Vorher-Nachher, Fachwerkseite | wartet auf Angabe |
| Farbtest-Seite | `/farbtest/` löschen (erst auf Kemals Go) | offen |

## Technik und Umzug

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Alt-WordPress | Vorher Backup; WordPress nach `/alt/` verschieben und auf noindex setzen (läuft nicht ohne Konfiguration im Unterordner) | offen |
| 301-Weiterleitungen | Alle alten URLs dauerhaft weiterleiten (`src/_data/redirects.json`), nach Livegang stichprobenartig prüfen | in Arbeit (angelegt, Prüfung nach Livegang) |
| Cache-Header | Auf der echten Domain prüfen; Bilder auf 1 Jahr Cache (Entscheidung offen) | offen |
| CI-Sperre geschützte Pfade | Vor Merge nach main wieder scharf schalten oder bewusst so lassen | offen |
| Produktions-Build | `SITE_ENV=production npm run check` muss ohne Fehler durchlaufen (indexierbar, Tracking aktiv) | offen |
| Audits | SEO- und UI/UX-Audit, PageSpeed mobil/desktop | offen |
| Merge PR #1 | Nur mit Kemals Freigabe | offen |
