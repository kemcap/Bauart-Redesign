# Livegang-Checkliste bauart-nrw.de

Laufende Liste der Schritte, die vor oder direkt nach dem Livegang noch erledigt werden müssen.
Nur festgehalten, nichts davon ist ausgeführt. Der Livegang selbst ist ein eigener manueller Schritt durch Kemal.
Rechtliche und inhaltliche Detailfragen stehen in [OFFENE-FRAGEN.md](OFFENE-FRAGEN.md). Überblick der Audits vom 19.12.: [AUDITS-ZUSAMMENFASSUNG.md](AUDITS-ZUSAMMENFASSUNG.md).

Status: **offen** · **in Arbeit** · **wartet auf Angabe** · **erledigt**

## Anbindungen

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Search Console | Property https://www.bauart-nrw.de/ ist bestätigt (per Google Analytics). Zusätzlich Meta-Tag `google-site-verification` fest auf der Startseite eingebaut (Produktions-Build, unabhängig von der Cookie-Einwilligung), damit die Bestätigung nicht an GA hängt. Nach Livegang: Sitemap `https://www.bauart-nrw.de/sitemap.xml` einreichen, alte Yoast-Sitemaps entfernen, Indexierung und Weiterleitungen beobachten | in Arbeit (Bestätigung erledigt, Sitemap nach Livegang) |
| Kontaktformular | Umgesetzt wie bei CreAid (19.12.): PHP-Endpunkt `/api/contact.php`, SMTP über one.com, Honeypot, Anfragen-Limit, Doppelsendeschutz, Bestätigung erst nach Annahme, optional Turnstile; lokal getestet (22 Server-Fälle, Browser-Test). **Vor dem Livegang:** Weiterleitung von info@bauart-nrw.de steht vorübergehend auf Kemals Adresse (Testanfragen landen bei ihm) – wieder auf die richtige BAUART-Adresse stellen und Testmail prüfen. **Offen:** (1) Absender-Postfach bei one.com anlegen (z. B. formular@bauart-nrw.de) + Passwort, (2) Empfängeradresse von BAUART, (3) Secrets CONTACT_SMTP_USER / CONTACT_SMTP_PASSWORD / CONTACT_RECIPIENT im Repo, (4) Workflow „Kontaktformular installieren“ erst „pruefen“, dann „installieren“, (5) erledigt 19.12. in der Vorschau: Secrets gesetzt, installiert, freigeschaltet, Testanfrage vom Server angenommen; Eingang bei info@ (Weiterleitung Kemal) bestätigen. Beim Livegang: privaten Ordner nach webroots/www/.kontakt-privat umziehen (Skript anpassen) und erneut testen, (6) Spamschutz Cloudflare Turnstile: Code fertig (19.12.), wird aktiv, sobald Kemal die Repo-Variable CONTACT_TURNSTILE_SITEKEY und das Secret CONTACT_TURNSTILE_SECRET angelegt hat und der Installations-Workflow lief (ohne Schlüssel läuft das Formular wie bisher; Secret ohne Site-Key wird ignoriert), (7) danach optional Foto-Upload | in Arbeit (läuft in der Vorschau, Testmail angekommen; Umzug beim Livegang) |
| Cloudflare | DNS/Proxy einrichten, danach Cache-Header und Ladezeiten neu messen, Konflikte mit one.com-Varnish prüfen | offen |
| Google Analytics 4 | Mess-ID `G-JEM2588XSC` eingetragen (Stream „Webseite“, Property 544520579; lädt nur in Produktion auf https://www.bauart-nrw.de nach Einwilligung). Aufbewahrung 14 Monate eingestellt, Google-Datenverarbeitungsbedingungen akzeptiert (24.03.2026), beides in der Datenschutzerklärung (19.12.). **Für die rechtliche Prüfung:** Das Google-Konto läuft auf CreAid Media, nicht auf BAUART; klären, wer gegenüber Google Verantwortlicher bzw. Auftragsverarbeiter ist (ggf. AV-Vertrag BAUART–CreAid oder Konto übertragen) | erledigt (Rollenfrage bei rechtlicher Prüfung) |
| GA4 nicht doppelt | Der Stream bekommt derzeit Daten vom alten WordPress. Beim Umzug nach `/alt/` das GA-Tag/Plugin im alten WordPress abschalten, damit nicht beide Seiten in denselben Stream senden; danach in GA4 „Echtzeit“ prüfen | offen |
| Google-Unternehmensprofil | Neue Website-URL im Profil eintragen (Profilverwaltung bei BAUART) | offen |
| Strukturierte Daten | GeneralContractor, Service, BreadcrumbList, BlogPosting eingebaut; Öffnungszeiten/Geo nur nach Bestätigung; nach Livegang im Rich-Results-Test prüfen | in Arbeit |
| Google-Bewertungen | **Bewertungen: übernommene Stand-Texte (alte Seite, Trustindex, Stand 02.12.2026) bleiben als Lückenfüller, Live-Anbindung später, nach dem Livegang (Kemal 19.12.); bis dahin können sie veraltet sein.** Die alte Seite hatte keinen eigenen Google-Schlüssel. Danach: Täglicher Abgleich per GitHub-Workflow; Weg klären (Business-Profile-API = alle Bewertungen, braucht Profilzugriff; Places-API = nur 5). Frage an BAUART, wer das Profil verwaltet | offen |

## Inhalte und Recht

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Platzhalter Impressum/Datenschutz | Alte Seite (Impressum stand auf /kontakt/) abgeglichen 19.12.: Vertretung, USt-ID, Kammer, Berufsbezeichnung, Versicherer sind **aus alter Seite übernommen, von BAUART bestätigen lassen**. Die alte Datenschutzerklärung enthält nichts, was der neuen fehlt. Kemal 19.12. abends: MStV-Verantwortlicher = Ali Yorulmaz; kein Datenschutzbeauftragter, Kontakt info@; AV-Vertrag mit one.com laut Kemal abgeschlossen (**von BAUART noch einmal bestätigen lassen**). Noch offen: Impressum 3 (Registergericht, HRB – fragt BAUART; Geltungsraum Versicherung), Datenschutz 2 (Hoster-Vertragspartner mit Anschrift, Log-Speicherdauer). Hinweis „Fast fertig“ oben auf beiden Seiten entfernt (Kemal). Produktions-Build scheitert, solange welche übrig sind | wartet auf Angabe |
| Rechtliche Prüfung | Impressum, Datenschutz und Cookie-Banner prüfen lassen; technische Vorprüfung und Vollständigkeitsliste in docs/AUDIT-RECHT.md (kein Tracking vor Einwilligung, im Browser getestet) | offen (Vorprüfung erledigt) |
| Datenschutz an Formular anpassen | 19.12.: Abschnitt 8 neu (alle Felder, Versand über one.com per E-Mail, IP-Hash 10 Min., Cloudflare Turnstile inkl. USA/DPF), Abschnitte 4 und 9 um Cloudflare ergänzt – bei der rechtlichen Prüfung bestätigen. Früher: Abschnitt 8 nannte nur Name, E-Mail, Leistung, Nachricht; Formular hat zusätzlich Kundentyp, Telefon, Objektort, Zeitraum. Mit der Formular-Anbindung ergänzen, Hinweis am Absende-Knopf: Entwurf „Ihre Angaben nutzen wir nur, um Ihre Anfrage zu beantworten. Mehr dazu in der Datenschutzerklärung.“ (erscheint erst mit angebundenem Formular) bei der rechtlichen Prüfung bestätigen. Abschnitt 8 zusätzlich: Versand per E-Mail über one.com, IP-HMAC 10 Min. für das Anfragen-Limit, ggf. Turnstile (docs/AUDIT-RECHT.md) | Entwurf fertig, rechtliche Prüfung offen |
| Bildrechte | Lizenzen für alle Bilder prüfen (freepik, pixeldreams), KI-Bilder ggf. kennzeichnen | offen |
| Echte Fotos | Freigegebene Baustellen-/Teamfotos von BAUART; erst dann Referenzen, Vorher-Nachher, Fachwerkseite | wartet auf Angabe |
| Farbtest-Seite | `/farbtest/` gelöscht (Kemals Go 19.12.) | erledigt |

## Technik und Umzug

| Punkt | Was zu tun ist | Status |
|---|---|---|
| Alt-WordPress | Vollständiges Backup (Dateien + Datenbank) und Rückweg-Plan vorher; dann WordPress nach `/alt/` verschieben und auf noindex setzen (läuft nicht ohne Konfiguration im Unterordner) | offen |
| www/https | Eine Adresse festlegen (www oder ohne), die andere per 301 umleiten, https erzwingen; mit Cloudflare abstimmen | offen |
| 404-Seite | Eigene Seite im Design, `ErrorDocument 404` in `.htaccess`; Link auf Immobilienwirtschaft ergänzt | erledigt (auf echter Domain prüfen) |
| Favicon und App-Symbol | Aus dem Logo-Zeichen: favicon.ico, favicon.png, apple-touch-icon.png | erledigt |
| Social-Vorschau | og:title/description/image (1200 px aus dem Seitenbild), twitter:card; nach Livegang mit Facebook-/LinkedIn-Debugger prüfen | erledigt (Prüfung nach Livegang) |
| Kontakt auf dem Handy | tel:/mailto:-Links überall; Anruf-Knopf im Kopf auf dem Handy | erledigt |
| 301-Weiterleitungen | Alle alten URLs dauerhaft weiterleiten (`src/_data/redirects.json`, 91 Regeln inkl. Sammelregeln für Schlagwörter/Archive/Feeds), lokal auf Apache getestet (docs/AUDIT-LINKS.md); nach Livegang stichprobenartig prüfen; Pflicht: Startseite, /innenaussenputz/, /akustik-trockenbau/ und die alten Beitrags-URLs mit „²“ (als `²` und als `%C2%B2`) | in Arbeit (lokal grün, Prüfung nach Livegang) |
| Alte Bild-Adressen | `/wp-content/uploads/…` nach dem WordPress-Umzug weiterleiten oder bewusst 404 (Entscheidung, docs/AUDIT-LINKS.md) | offen |
| Externe Links | Nach Livegang einmal durchklicken (31 Stück, in der Arbeitsumgebung nicht prüfbar) | offen |
| Cache-Header | Auf der echten Domain prüfen; Bilder auf 1 Jahr Cache (Entscheidung offen) | offen |
| CI-Sperre geschützte Pfade | Vor Merge nach main wieder scharf schalten oder bewusst so lassen | offen |
| Produktions-Build | `SITE_ENV=production npm run check` muss ohne Fehler durchlaufen (indexierbar, Tracking aktiv) | offen |
| UI/UX-Audit | Desktop und Handy: Hierarchie, Lesbarkeit, Abstände, Kontraste, Tastaturfokus, Alt-Texte, Navigation, Formulare, Animationen; Korrektur direkt (Bericht docs/AUDIT-UIUX.md) | erledigt (7 Punkte zur Entscheidung im Bericht) |
| SEO-Audit und Optimierung | Nach dem UI/UX-Audit: Titles/Descriptions, Überschriften, interne Links, strukturierte Daten, Sitemap/robots, Weiterleitungen, Bilder/Alt-Texte, Ladezeit/Core Web Vitals, Ortsbezug auf Leistungsseiten, Kannibalisierung; Korrektur direkt | erledigt für die Vorschau (Bericht docs/AUDIT-SEO.md, 7 Punkte zur Entscheidung); nach Livegang mit Search Console und Keyword-Werkzeugen nachmessen |
| Performance | Lighthouse Handy 97–100, Desktop 100, CLS 0; WebP mit JPEG-Rückfall, Größen 480–1600 px (docs/AUDIT-PERFORMANCE.md); nach Livegang PageSpeed auf echter Domain und nach Cloudflare messen, nach 28 Tagen Core Web Vitals in der Search Console | erledigt für die Vorschau |
| Sicherheit | Kopfzeilen, CSP mit Skript-Hashes, versteckte Dateien gesperrt, Upload prüft Server-Schlüssel, 0 bekannte Lücken (docs/AUDIT-SICHERHEIT.md); nach Livegang und nach Cloudflare Kopfzeilen auf der echten Domain prüfen (z. B. securityheaders.com) | erledigt für die Vorschau |
| Lokale SEO | NAP einheitlich, Logo im Markup repariert (docs/AUDIT-LOKAL.md); nach Livegang Google-Profil, Apple/Bing, Das Örtliche, Gelbe Seiten, 11880, Social-Profile mit exakt gleichem NAP; alte verdrehte Telefonnummer suchen | offen (Website erledigt) |
| Inhaltsaudit | Markenschreibweise erledigt. Kemal 19.12. bestätigt: Sätze „Referenzpaket“ und „100 % Garantie“ bleiben so, Gründungsjahr 2019, Brandschutz und historische Putzarten stimmen (docs/AUDIT-INHALT.md) | erledigt |
| OpenSEO-Projekt | Projekt für bauart-nrw.de anlegen, lokale Suchergebnisse und Rankings beobachten (siehe docs/AUDIT-SEO-2.md) | offen |
| Monitoring nach Livegang | Erste Wochen: Search-Console-Fehler, Weiterleitungen stichprobenartig, Rankings der wichtigsten Seiten | offen |
| Merge PR #1 | Nur mit Kemals Freigabe | offen |
