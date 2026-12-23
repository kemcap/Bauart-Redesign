# Zusammenfassung der sechs Audits (19.12.2026)

| Audit | Bericht | Ergebnis |
|---|---|---|
| Links, Weiterleitungen, Sitemap | [AUDIT-LINKS.md](AUDIT-LINKS.md) | 0 kaputte interne Links; Weiterleitungen 67 → 91 (Schlagwörter, Archive, Feeds, alte Sitemaps, `?page_id=`), alle auf Apache getestet, inkl. „²“ |
| Performance | [AUDIT-PERFORMANCE.md](AUDIT-PERFORMANCE.md) | Handy 97–100, Desktop 100, CLS 0; WebP mit JPEG-Rückfall, passendere Bildgrößen |
| Rechtsvorprüfung (technisch) | [AUDIT-RECHT.md](AUDIT-RECHT.md) | Kein Tracking und keine fremden Anfragen vor Einwilligung (im Browser getestet); Vollständigkeitslisten |
| Sicherheit | [AUDIT-SICHERHEIT.md](AUDIT-SICHERHEIT.md) | CSP ohne `unsafe-inline` für Skripte, neue Kopfzeilen, Upload prüft Server-Schlüssel, 0 Lücken |
| Inhalt (nur gemeldet) | [AUDIT-INHALT.md](AUDIT-INHALT.md) | „Referenzpaket“ bei Stockbildern, „100 % Garantie“, Markenschreibweise, Werbesprache Über uns |
| Lokale SEO | [AUDIT-LOKAL.md](AUDIT-LOKAL.md) | NAP einheitlich; Logo im Markup war 404 (behoben); Profil- und Verzeichnisliste |

## Offene Entscheidungen (neu aus diesen Audits)

1. **Startseite „Motive aus dem BAUART-Referenzpaket“** umformulieren oder Bereich bis zu echten Fotos ausblenden (Inhalt, AUDIT-INHALT 1). **Kemal 19.12.: bleibt so.**
2. **„100 % Garantie auf die Qualität“** auf Über uns streichen oder ersetzen (Inhalt, AUDIT-INHALT 2). **Kemal 19.12.: bleibt so.**
3. **Markenschreibweise** erledigt 19.12.: „BAUART“ im Text, voller Name nur wo nötig (AUDIT-INHALT 3).
4. **Alte Bild-Adressen `/wp-content/uploads/…`** nach dem WordPress-Umzug weiterleiten oder 404 (AUDIT-LINKS).
5. **Datenschutz Abschnitt 8** an die neuen Formularfelder anpassen und Hinweis am Absende-Knopf festlegen (bei der Formular-Anbindung, AUDIT-RECHT).
6. **Berufsbezeichnung im Impressum** mit dem Handwerksrollen-Eintrag abgleichen (AUDIT-RECHT).
7. **Bildrechte** für alle Fotos bestätigen (AUDIT-RECHT).
8. **Brandschutz, bauhistorische Putze, Gründungsjahr 2019** bestätigen (AUDIT-INHALT). **Kemal 19.12.: bestätigt.**
9. **HSTS `includeSubDomains`** erst nach Cloudflare (AUDIT-SICHERHEIT).

Weiter offen aus früheren Runden (GA4-Mess-ID und Search-Console-Code erledigt 19.12.): Platzhalter Impressum/Datenschutz,
Öffnungszeiten/Geo, Bergneustadt, H1 mit Ort, Bilder-Cache 1 Jahr, Merge PR #1.
Stand aller Punkte: [LIVEGANG-CHECKLISTE.md](LIVEGANG-CHECKLISTE.md).
