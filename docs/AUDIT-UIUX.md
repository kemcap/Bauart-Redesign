# UI/UX- und Design-Audit – Vorschau bauart-nrw.de/redesign/

Stand 19.12.2026. Geprüft: alle 47 Seiten automatisch auf Desktop (1366 × 900) und Handy (390 × 844),
die Vorlagen Startseite, Leistung, Immobilienwirtschaft, Ratgeber-Übersicht, Beitrag, Über uns, Kontakt und 404 zusätzlich per Bildschirmfoto.
Rahmen: nur Gestaltung, UX und Barrierefreiheit. Inhalte, Rechtstexte und frühere Entscheidungen (Cookie-Banner wie CreAid, Ticker, Dreiklang) bleiben unverändert.

## Geprüft und in Ordnung

- Kein waagerechtes Scrollen auf allen Seiten, auch nicht auf dem Handy. Die Themenleiste im Ratgeber scrollt bewusst seitlich.
- Tastaturbedienung: Sprunglink „Zum Inhalt“, und jedes fokussierbare Element hat einen sichtbaren Fokusrahmen (3 px).
- Jedes Bild hat einen Alt-Text, und kein Link oder Knopf ist ohne Namen.
- Kontraste nach WCAG AA: Prüfung bestanden (Startseite, Immobilienwirtschaft, Fassade, Kontakt, Ratgeber, Über uns, 404, Beitrag).
- Überschriften: genau eine H1 je Seite, keine übersprungenen Ebenen.
- Bewegung: `prefers-reduced-motion` schaltet Animationen und weiches Scrollen ab. Der Ticker hält bei Hover und Fokus an.
- Zeilenlänge im Fließtext höchstens etwa 75 Zeichen.
- Schließender Bildschirm der Startseite (Ticker, Kontakt, Footer) passt auf Desktop weiter genau in 100 vh (1366 × 900 und 1440 × 800).

## Behoben

| # | Befund | Korrektur |
|---|---|---|
| 1 | Knopftexte teils unterstrichen („Vorhaben besprechen“, Knöpfe im Fließtext), weil die Linkregel des Fließtexts durchgriff | Knöpfe nie unterstrichen; Knöpfe im Fließtext in Terrakotta (Handlungsfarbe) |
| 2 | Formular: Eingabefelder in 12 px fett, Platzhalter fett; unter 16 px zoomt iOS beim Antippen ungefragt hinein | Felder in normaler Schrift, 15 px auf Desktop (14 px im kompakten Abschlussbildschirm), 16 px auf dem Handy |
| 3 | Formular auf dem Handy zweispaltig, Platzhalter abgeschnitten („Ihr Name oder Ihre Fi…“), Beschriftungen ungleich hoch | Einspaltig bis 480 px Breite |
| 4 | Trefferflächen unter 24 px auf dem Handy (WCAG 2.5.8): Brotkrumen (12 px hoch), Impressum/Datenschutz/Cookie-Einstellungen (14 px), Telefon und E-Mail, Themen-Links im Beitrag (22 px), Google-Link | Auf mindestens 24 px gebracht, Themen-Links auf 32 px |
| 5 | Schriften mit 10 px: Footer-Überschriften, Copyright-Zeile auf dem Handy, Dachzeile „BAUEN AUF MODERNE ART“ | Auf 11 bis 12 px angehoben |
| 6 | Auf dem Handy war der Knopf „Projekt anfragen“ im Kopf ausgeblendet, sodass oben kein direkter Kontakt blieb | Knopf „Anrufen“ (tel:) im Kopf auf dem Handy |
| 7 | „Passende Leistung“ im Ratgeber war teils falsch: Innenputz zeigte Trockenbau, Badumbau zeigte Wärmedämmung, Wärmedämmung und Wasserschaden zeigten Kernsanierung | Ein Leistungsbegriff im Titel hat jetzt Vorrang (`titleWords` in services.json), sonst gilt das spezifischste Thema. Alle 18 Beiträge geprüft |

## Zur Entscheidung (nicht geändert)

1. **Gleiches Bild für Kernsanierung und Akustik-/Trockenbau** in der Leistungsübersicht. Das lässt sich nur mit einem weiteren Foto lösen.
2. **Nebenknöpfe in Grün** („Vorhaben besprechen“, „Zur Leistung“, „Projekt anfragen“ in der Seitenleiste der Beiträge), Hauptknöpfe in Terrakotta. Das ist so gewollt, weil Grün für die Nebenaktion steht. Wenn alle Anfrage-Knöpfe Terrakotta werden sollen, ist das eine Zeile.
3. **Leistungsübersicht auf dem Handy:** 10 Karten untereinander ergeben etwa 3.400 px Scrollweg. Vorschlag: auf dem Handy zweispaltig kompakt oder kleinere Bilder.
4. **Doppelte Meta-Zeile in Beiträgen:** Datum und Lesezeit stehen über dem Bild, und der Gutenberg-Text wiederholt „Lesezeit … Themen … Stand“ darunter. Das ist Inhalt aus WordPress und deshalb nicht entfernt.
5. **Abschlussbildschirm auf dem Handy:** Mit den neuen Formularfeldern ist er auf dem Handy höher als der Bildschirm (vorher schon knapp). Auf Desktop passt er weiter in 100 vh.
6. **Lange H2 auf der Fassadenseite** („Neue Farbe. Neuer Charakter. Ihre Fassade in besten Händen.“) bricht in der schmalen Titelspalte auf 5 Zeilen um. Möglich wären eine kleinere Schrift nur für lange Titel oder eine kürzere Überschrift. Der Text stammt aus dem Briefing.
7. **Beitrag „Renovierung und Innenausbau“** zeigt als passende Leistung Fliesenverlegung, weil das Thema „Renovierung“ nur dort hinterlegt ist. Besser wäre die Zuordnung zur Kernsanierung oder gar keine.
