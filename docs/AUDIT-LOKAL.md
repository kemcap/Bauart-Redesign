# Audit: Lokale SEO

Stand 19.12.2026 · Geprüft: Name, Adresse, Telefon (NAP) auf allen Seiten, strukturierte Daten,
Ortsbezug der Seiten, alte Website. Das Google-Unternehmensprofil und Verzeichnisse konnte ich nicht
einsehen (kein Zugang); dazu unten eine Empfehlungsliste.

## NAP-Konsistenz

- **Auf der neuen Website einheitlich.** Name, Adresse, Telefon und E-Mail kommen aus einer einzigen Datei (`src/_data/organization.json`); `npm run check` lässt den Build scheitern, wenn sie irgendwo von Hand eingetippt werden. Gleich in Kopf (Anruf-Knopf), Fußzeile, Kontakt, Impressum, Formular und strukturierten Daten.
- **Fund auf der alten Website:** Die alte Datenschutzerklärung nannte die Nummer verdreht als „0 22 61 64 04 589“ (`+4922616404589`). Richtig ist „0 22 61 589 64 04“. Bitte prüfen, ob die falsche Nummer auch in Verzeichnissen oder im Google-Profil steht.
- **Name uneinheitlich im Netz:** „BAUART Projekte GmbH“ (Firma), „BAUART“, „BauArt NRW“ (Ratgeber, alter Seitentitel), „bauart-nrw“ (Fußzeile). Für Verzeichnisse überall gleich: **BAUART Projekte GmbH** (siehe auch docs/AUDIT-INHALT.md, Punkt 3).

| Angabe | Wert auf der Website |
|---|---|
| Name | BAUART Projekte GmbH |
| Adresse | Gummersbacher Straße 78, 51645 Gummersbach |
| Telefon | 0 22 61 589 64 04 (+49 2261 5896404) |
| E-Mail | info@bauart-nrw.de |
| Website | https://www.bauart-nrw.de/ |

## Strukturierte Daten (korrigiert)

| # | Befund | Korrektur |
|---|---|---|
| 1 | Das Logo im Firmen-Markup zeigte auf `/assets/images/design/logo.webp`, eine Datei, die es im Build nicht gibt (404). Google hätte kein Logo gefunden | Logo als `/logo.png` (600 × 300) ausgeliefert und verlinkt |
| 2 | Kein Kurzname, kein Bundesland, kein Kartenlink | `alternateName: BAUART`, `addressRegion: Nordrhein-Westfalen`, `hasMap` (Google-Maps-Link) ergänzt |
| 3 | Kaputte Adressen in strukturierten Daten oder og:image fielen bisher keiner Prüfung auf | `scripts/check.mjs` prüft jetzt jede eigene URL darin (274 geprüft, alle vorhanden) |

Vorhanden: GeneralContractor mit Adresse, Telefon, E-Mail, Gründungsjahr, Einsatzgebiet (Gummersbach, Oberbergischer Kreis), Social-Profile; Service-Markup je Leistungsseite; Brotkrümel; BlogPosting.
Bewusst nicht: eigene Sternebewertung im Markup (Google zeigt sie für das eigene Unternehmen nicht an und wertet sie als Selbstbewertung); Öffnungszeiten und Geo-Koordinaten nur mit bestätigten Angaben (offen seit docs/AUDIT-SEO.md, Punkt 7).

## Ortsbezug der Seiten

- Titles und Descriptions aller Leistungsseiten nennen Gummersbach und Oberberg (SEO-Runde 1 und 2).
- Startseite, Über uns, Kontakt und Immobilienwirtschaft nennen Gummersbach und den Oberbergischen Kreis im Text.
- Keine Stadt-Landingpages (z. B. „Maler Bergneustadt“) ohne echten Bezug: Google wertet austauschbare Ortsseiten als Doorway-Seiten. Erst mit echten Projekten oder Referenzen aus dem Ort sinnvoll (offen: docs/AUDIT-SEO.md, Punkt 6).

## Empfehlungen Google-Unternehmensprofil (braucht Zugang über BAUART)

1. Website-URL auf `https://www.bauart-nrw.de/` setzen (nach Livegang), gern mit `?utm_source=google&utm_medium=organic&utm_campaign=gbp`, damit Profilbesuche in GA4 erkennbar sind.
2. Hauptkategorie prüfen (passend z. B. „Bauunternehmen“ oder „Renovierungsunternehmen“), weitere Kategorien für Maler, Trockenbau, Bodenleger, Fliesenleger, soweit angeboten.
3. Leistungen im Profil wie die 10 Leistungsseiten benennen; Einsatzgebiet: Gummersbach und die Orte, in denen wirklich gearbeitet wird.
4. Echte Projektfotos hochladen (auch für die Website gebraucht).
5. Auf jede Bewertung antworten; nach abgeschlossenen Aufträgen aktiv um Bewertungen bitten (Direktlink aus dem Profil).
6. Telefonnummer und Name exakt wie oben.

## Empfehlungen Verzeichnisse (Eintrag prüfen oder anlegen, NAP exakt gleich)

| Priorität | Verzeichnis |
|---|---|
| hoch | Google-Unternehmensprofil, Apple Business Connect (Apple Karten), Bing Places |
| hoch | Das Örtliche, Gelbe Seiten, 11880 |
| mittel | Facebook-Seite und Instagram-Profil (Adresse, Telefon, Website-Link aktualisieren) |
| mittel | Handwerker-Plattformen, auf denen BAUART schon aktiv ist (z. B. MyHammer), Houzz |
| mittel | Betriebsverzeichnis der Handwerkskammer zu Köln |
| niedrig | regionale Branchenbücher und Wirtschaftsförderung Oberberg (vorher prüfen, ob es sie gibt und ob sie gepflegt werden) |

Nach dem Livegang: in allen Einträgen die alte WordPress-Adresse durch die neue Startseite ersetzen und die verdrehte Telefonnummer suchen.
