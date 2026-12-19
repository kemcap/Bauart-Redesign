# Technische Rechtsvorprüfung

Stand 19.12.2026 · **Keine Rechtsberatung.** Das ist eine technische Prüfung und eine Vollständigkeitsliste
als Vorbereitung für die rechtliche Prüfung. Rechtstexte wurden nicht geändert.

## Im Browser geprüft

Produktions-Build (indexierbar, Tracking aktiv) lokal auf Apache, Testkennung `G-TEST1234`, Browser ohne gespeicherte Daten.

| Fall | Ergebnis |
|---|---|
| Alle 48 Seiten aufrufen, ohne zu klicken | **0 Anfragen an fremde Server**, 0 Cookies, nichts im lokalen Speicher. Banner erscheint. |
| „Nur notwendige & weiter“ | Weiter 0 fremde Anfragen, 0 Cookies. Gespeichert wird nur die Auswahl (`bauart-consent-v1`). Banner bleibt auf Folgeseiten weg. |
| „Akzeptieren und weiter“ | Erst jetzt wird Google Analytics geladen (`googletagmanager.com/gtag/js`); Consent Mode startet mit „abgelehnt“ und wechselt erst nach dem Klick auf „erlaubt“. |
| „Cookie-Einstellungen“ in der Fußzeile | Auf jeder Seite erreichbar; Auswahl lässt sich ändern und widerrufen (Ablehnen, Alle akzeptieren, Schalter + Speichern). Beim Widerruf löscht das Skript die `_ga`-Cookies. |
| Vorschau und fremde Adressen | Google Analytics lädt nur auf `https://www.bauart-nrw.de` mit gültiger Mess-ID. In der Vorschau nie. |

Weitere Befunde:
- **Keine Webfonts, keine eingebetteten Karten, Videos oder Social-Plugins.** Google Maps, Google-Bewertungen, Facebook und Instagram sind nur Links (wie in der Datenschutzerklärung Abschnitt 10 beschrieben).
- **Content-Security-Policy** in Produktion lässt nur Google Analytics als fremde Quelle zu.
- **Search-Console-Bestätigung** ist ein reines Meta-Tag, es fließen keine Besucherdaten.
- Kontaktformular sendet derzeit nichts (nicht angebunden, Hinweis am Formular).

Korrigiert (Technik): Die Prüfung vor dem Livegang (`scripts/check.mjs`) erkannte nur `[PLATZHALTER: …]`, nicht die Markierung `⟦FEHLT: …⟧` in der Datenschutzerklärung (Abschnitt 8). Jetzt blockieren beide den Produktions-Build.

## Bewusst so gelassen

- Banner: „Akzeptieren“ ist farbig hervorgehoben, „Nur notwendige“ ist schlichter, aber gleich groß auf der ersten Ebene. Kemal hat das bewusst so entschieden (1:1 wie CreAid). Die rechtliche Prüfung sollte das Banner trotzdem ansehen.

## Gefunden, nur gemeldet (Inhalt/Rechtstext)

1. **Datenschutz Abschnitt 8 passt nicht mehr zum Formular.** Dort stehen „Name, E-Mail-Adresse, gewünschte Leistung, Nachricht“. Das Formular fragt inzwischen auch Kundentyp, Telefon (optional), Objektort und Zeitraum (optional) ab. Muss bei der Formular-Anbindung ergänzt werden.
2. **Hinweis am Absende-Knopf fehlt**, sobald das Formular angebunden ist (üblich: „Mit dem Absenden … siehe Datenschutzerklärung“, ohne Pflicht-Häkchen). Wortlaut bitte mit der rechtlichen Prüfung festlegen.
3. **Bildrechte:** Impressum nennt freepik und pixeldreams.de. Bitte prüfen, ob für alle Bilder Lizenzen vorliegen (freepik-Gratislizenz verlangt Namensnennung, Premium nicht) und ob KI-Bilder dabei sind, die gekennzeichnet werden sollen.
4. **Berufsbezeichnung „Bauunternehmer“** im Impressum: Bei einem eingetragenen Handwerksbetrieb steht dort meist das eingetragene Handwerk laut Handwerksrolle. Bitte mit dem Eintrag bei der Handwerkskammer abgleichen.

## Vollständigkeitsliste Impressum (§ 5 DDG, DL-InfoV, MStV)

| Angabe | Stand |
|---|---|
| Firma, Rechtsform, Anschrift | vorhanden |
| Vertretungsberechtigte | vorhanden, **Bestätigung offen** |
| Telefon und E-Mail | vorhanden |
| Registergericht und HRB-Nummer | **Platzhalter** |
| USt-IdNr. | vorhanden |
| Kammer, Berufsbezeichnung, Staat | vorhanden (siehe Punkt 4 oben) |
| Berufshaftpflicht: Versicherer, Geltungsraum | Versicherer vorhanden, **Geltungsraum Platzhalter** |
| Verbraucherstreitbeilegung (§ 36 VSBG) | vorhanden; kein Link zur EU-OS-Plattform (richtig, die Plattform ist seit Juli 2025 abgeschaltet) |
| Verantwortlicher nach § 18 Abs. 2 MStV (Ratgeber) | **Platzhalter** |
| Erreichbarkeit | Fußzeile auf jeder Seite und im Banner |

## Vollständigkeitsliste Datenschutzerklärung

| Angabe | Stand |
|---|---|
| Verantwortlicher | vorhanden |
| Datenschutzbeauftragter | Aussage „nicht benannt“, **Bestätigung offen** |
| Hosting, Server-Logs, Auftragsverarbeitung | **3 Platzhalter** (Vertragspartner, AV-Vertrag, Speicherdauer) |
| TLS-Verschlüsselung | vorhanden |
| Einwilligung, lokaler Speicher (§ 25 TDDDG) | vorhanden |
| Google Analytics 4 inkl. Rechtsgrundlage, Widerruf, USA/DPF | vorhanden; Mess-ID, Aufbewahrung (14 Monate), Google-Bedingungen erledigt 19.12.; offen: Rollenfrage, da Google-Konto auf CreAid Media läuft |
| Google Search Console | vorhanden |
| Kontakt per E-Mail/Telefon | vorhanden |
| Kontaktformular | **Übertragungsweg fehlt, Feldliste veraltet** (Punkt 1) |
| Empfänger, Drittländer, Profiling | vorhanden |
| Links und soziale Netzwerke | vorhanden |
| Betroffenenrechte, Widerspruch, Beschwerde (LDI NRW) | vorhanden |
| Stand | vorhanden |

Alle Platzhalter blockieren den Produktions-Build, bis sie gefüllt sind.

## Hinweis Barrierefreiheit (BFSG)

Das Barrierefreiheitsstärkungsgesetz gilt seit 28.06.2025 vor allem für Online-Shops und Buchungsdienste;
Kleinstunternehmen sind bei Dienstleistungen ausgenommen. Eine reine Informations- und Anfrage-Website
fällt nach unserem Verständnis meist nicht darunter. Die Seite erreicht in Lighthouse trotzdem 100 Punkte
bei der Barrierefreiheit. Bitte in der rechtlichen Prüfung kurz bestätigen lassen.
