# Offene Fragen – vor dem Livegang klären

Die laufende Liste der Schritte bis zum Livegang (Search Console, Formular, Cloudflare, GA4, Platzhalter, Umzug) steht in [LIVEGANG-CHECKLISTE.md](LIVEGANG-CHECKLISTE.md).

- **Datenschutzerklärung**: Entwurf für die neue Seite liegt vor (Stand 19.12.2026). Rechtlich prüfen; Hosting-Vertrag (one.com, AV-Vertrag) und Formulardienst ergänzen (K9, Release-Blocker).
- **Impressum**: Entwurf aktualisiert (§ 5 DDG statt TMG, Hinweis auf EU-OS-Plattform entfernt, leere Zeile „berufsrechtliche Regelungen“ entfernt, Webdesign CreAid-Media, Fotobearbeitung pixeldreams.de). Rechtlich prüfen, ob berufsrechtliche Regelungen anzugeben sind (K9, Release-Blocker).
- **Formular-Backend**: entschieden 19.12. (wie CreAid: eigener PHP-Endpunkt + SMTP one.com, siehe DECISIONS.md); offen sind Postfach, Empfängeradresse und Installation (LIVEGANG-CHECKLISTE.md).
- **Transportweg und Server**: one.com als Apache mit `.htaccess` bestätigen; Zugang nur für das Zielverzeichnis (R10, S7).
- **Vorschau-Domain** und Schutz der Vorschau festlegen (R4).
- **Kundenstimmen**: Einverständnis zur Nennung der Namen der Google-Rezensenten (K9).
- **Fotos**: alle Motive sind Stock-/KI-Bilder; echte Projektfotos und Nutzungsrechte klären (K9).
- **Alte Meta-Angaben** nennen teils Bergneustadt als Ort; korrekte Ortsangabe bestätigen (K9).
- **Leistungsseiten Fliesen und Putz** enthalten kopierte Zwischenüberschriften aus anderen Leistungen; Texte prüfen (K9).
- **Kennzahlen „Über uns“** (Projekte, Jahre) nur mit belegten Zahlen wieder aufnehmen (K9).
- **CI-Sperre geschützte Pfade** läuft für die Vorschau nur als Hinweis (continue-on-error). Vor dem Merge nach main wieder scharf schalten oder bewusst so entscheiden (K10).
- **Nach dem Livegang**: Sitemap in der Google Search Console einreichen, Weiterleitungen stichprobenartig prüfen (U8).
