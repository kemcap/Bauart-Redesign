# SEO-Audit Runde 2 – mit Ubersuggest-Daten

Stand 19.12.2026. Datengrundlage: Ubersuggest-Rohdaten vom 19.12.2026 (`/mnt/project-files/bauart-seo/ubersuggest-rohdaten-2026-12-19.md`), Land DE.
Alle Zahlen sind **Schätzungen von Ubersuggest**, keine Search-Console-Daten. Sie stehen nur in diesem Bericht und nirgends auf der Website.
Nicht verfügbar waren die Backlink-Ziel-URLs (Abruf leer), regionale Wettbewerber und OpenSEO (noch kein Bauart-Projekt angelegt).

## 1. Ausgangslage der alten Seite

- Domain Authority 15, rund 512 Backlinks von 181 Domains. Fast alle Links zeigen auf die **Startseite**.
- 121 rankende Keywords, die meisten erst seit November 2026 durch die Ratgeber-Artikel. Geschätzt etwa 39 Besuche im Monat.
- Die stärksten URLs sind Tapezieren-Kosten, /innenaussenputz/, /akustik-trockenbau/, die Startseite und Malerkosten.

### Rankings schützen (geprüft)

| Alte URL | Neue URL | Status |
|---|---|---|
| `/` (Backlinks) | `/` | unverändert. www und ohne www auf eine Adresse → Livegang-Checkliste |
| `/innenaussenputz/` | `/innenaussenputz/` | unverändert |
| `/akustik-trockenbau/` | `/akustik-trockenbau/` | unverändert |
| `/2026/11/16/tapezieren-kosten-preise-pro-m²-…/` | `/ratgeber/tapezieren-kosten-preise-pro-m2-…/` | 301 vorhanden, auch über `?p=1726` |
| `/2026/11/06/malerarbeiten-kosten-was-kostet-ein-maler-pro-m²/` | `/ratgeber/malerarbeiten-kosten-was-kostet-ein-maler-pro-m2/` | 301 vorhanden, auch über `?p=1575` |
| alle übrigen Beiträge, Seiten und Kategorien | neue Adressen | 67 Weiterleitungen, Prüfung im Build |

**Offen:** Die alten Adressen mit „²“ müssen nach dem Livegang auf dem echten Apache getestet werden, einmal als `²` und einmal als `%C2%B2`. Steht in der Livegang-Checkliste.

## 2. Keyword-Zuordnung: ein Hauptbegriff je Seite

| Seite | Hauptbegriff (Volumen/SD lt. Ubersuggest) | Nebenbegriffe |
|---|---|---|
| Startseite | Renovierung/Innenausbau Gummersbach, Marke BAUART | bauunternehmen gummersbach (70) |
| /innenaussenputz/ | innen putz (2400), aktuell Pos. 28 | modern putz innen, putztechniken außen, wandputz arten innen |
| /akustik-trockenbau/ | akustik und trockenbau (140), Pos. 13 | – |
| /fassadengestaltung-2/ | **fassade streichen (1900 / 15)** | fassade streichen firma (110), fassade streichen firma in der nähe (170) |
| /anstrich-malerarbeiten/ | maler gummersbach (70 / 23) | Malerarbeiten Gummersbach |
| Ratgeber Malerkosten | malerkosten pro qm (390), maler kosten (480) | maler kosten pro qm mit material, malerarbeiten preisliste |
| Ratgeber Malerarbeiten Ablauf | Malerarbeiten Ablauf/Vorbereitung | (ohne „Kosten“, seit 19.12.) |
| Ratgeber Kernsanierung Kosten | kosten kernsanierung (880 / 34), kosten kernsanierung pro qm (320 / 18) | kernsanierung haus kosten (590) |
| Ratgeber Haus kernsanieren | kernsanierung ablauf (70 / 19) | wie lange dauert eine kernsanierung (70) |
| *(fehlt)* Leistungsseite Kernsanierung | **kernsanierung (2400 / 24)** | wohnung kernsanierung (170), was ist eine kernsanierung (260) |
| Ratgeber Tapezieren Kosten | kosten tapeten (110), tapete entfernen preise (170) | rankt bereits auf Pos. 13–21 |
| Ratgeber Boden ausgleichen | fussboden ausgleichen (480), Pos. 49 | boden ausgleichen kosten (70) |
| Ratgeber Badumbau Pflegekasse | badumbau bei pflegestufe (1000), Pos. 71 | – |
| Ratgeber Ölheizung | austausch ölheizung kosten (720), Pos. 55 | ölheizung umrüsten auf wärmepumpe (210) |

## 3. Umgesetzt (Metadaten, Struktur, Links)

| Seite | Änderung |
|---|---|
| Fassade | Title „Fassade streichen lassen in Gummersbach & Oberberg“, Description mit „Fassade streichen lassen“. H1 aus dem Briefing bleibt |
| Innen- & Außenputz | Title „Innenputz & Außenputz: Putzarten und Techniken“ für die bestehenden Informations-Rankings; der Ort steht in der Description. URL unverändert |
| Startseite | Title „Renovierung & Innenausbau Gummersbach \| BAUART Projekte GmbH“ (Marke vollständig, wegen der Markensuchen) |
| Ratgeber Kernsanierung Kosten | Title „Kernsanierung Kosten pro m²: Preisfaktoren & Beispielrechnung“ |
| Ratgeber Haus kernsanieren | Title „Kernsanierung Ablauf: Haus in richtiger Reihenfolge sanieren“; die Description war ein abgeschnittener WordPress-Satz und ist ersetzt |
| Ratgeber Ölheizung | Title auf 53 Zeichen gekürzt (Kosten & Förderung) |
| Leistungsseiten | „Ratgeber zu dieser Leistung“ wählt jetzt zuerst Beiträge mit dem Leistungsbegriff im Titel. Beispiele: Akustik → Raumakustik-Beitrag statt Badumbau, Wärmedämmung → Dämmungs-Beitrag, Wasserschaden → Wasserschaden-Beitrag |
| aus Runde 1 | Ortsbezug in allen Leistungs-Titles, Service- und BreadcrumbList-Daten, dünne Themenseiten noindex |

## 4. Wettbewerber

Ubersuggest findet nur überregionale Seiten mit Überschneidungen (11880-maler.com, haus.de, pnp-entwicklung.de, Baumärkte, Herstellerseiten). Diese Seiten sind für Kosten-Fragen stark. Echte Mitbewerber in Oberberg hat Ubersuggest nicht erkannt.
**Folgeschritt:** die lokalen Suchergebnisse für „maler gummersbach“, „fassade streichen gummersbach“, „kernsanierung gummersbach“ und „trockenbau gummersbach“ ansehen (OpenSEO oder von Hand). Dann die Google-Unternehmensprofile der Treffer vergleichen: Kategorien, Bewertungen, Fotos.

## 5. Vorschläge zur Entscheidung (Inhalt, nicht umgesetzt)

Nach Potenzial sortiert. Das Potenzial ist das Volumen geteilt durch die Schwierigkeit, beides laut Ubersuggest.

1. **Neuer Ratgeber „Fassade streichen: Kosten pro m², mit und ohne Gerüst“.** Die Begriffe: kosten fassade streichen (1600 / 9), fassade streichen kosten pro m2 (320 / 7), mit gerüst (320 / 8), ohne gerüst (170). Das ist die größte Chance mit geringer Schwierigkeit. Der Beitrag verlinkt auf die Fassadenseite. Preise kommen nur mit Quelle oder als Spanne aus Marktübersichten hinein, so wie in den bestehenden Kosten-Beiträgen.
2. **Erledigt 19.12.:** `/kernsanierung/` angelegt, Kachel zeigt dorthin, eigenes Bild. Ursprünglicher Vorschlag: **Leistungsseite /kernsanierung/** für den Begriff „kernsanierung“ (2400 / 24), für Privatkunden und getrennt von Immobilienwirtschaft. Die Seite verlinkt auf die beiden Kernsanierungs-Beiträge. Die Kachel auf der Startseite zeigt dann auf die neue Seite.
3. **Ratgeber „Fassade streichen: Wann, wie oft, welche Temperatur?“**, Begriffe: fassade streichen temperatur (260 / 14), wie oft (110 / 10), grundierung notwendig (140 / 15). Alternativ als Abschnitt im Beitrag aus Punkt 1.
4. **Abschnitt „Was ist eine Kernsanierung?“** im Ablauf-Beitrag: was bedeutet kernsanierung (320 / 23), was ist eine kernsanierung (260 / 20). Ausbauen und als FAQ markieren.
5. **Badumbau-Beitrag:** den Begriff „Pflegestufe“ erklären, also dass die alte Pflegestufe heute Pflegegrad heißt. Gesucht wird „badumbau bei pflegestufe“ mit 1000 und Position 71.
6. **Boden ausgleichen:** „Fußboden ausgleichen“ steht bei Position 49. Ein kurzer Abschnitt zu Fußboden und Estrich in Wohnräumen würde helfen.
7. **Ölheizung:** „austausch ölheizung kosten“ (720) steht bei Position 55. Ein klarer Abschnitt „Was kostet der Austausch?“ würde helfen, Zahlen nur mit Beleg.
8. **H1 der Leistungsseiten mit Ort** („… in Gummersbach“): Die lokalen Suchvolumen sind sehr klein (10–70). Dafür lohnt sich keine Änderung der Gestaltung, deshalb empfehle ich hier nichts.

## 6. Nach dem Livegang (vorgemerkt)

- Search Console verbinden, Sitemap einreichen, die Weiterleitungen der stärksten alten URLs per URL-Prüfung testen.
- GA4 (nach Opt-in) für Anfragen und Klicks auf Telefon/E-Mail.
- OpenSEO-Projekt für bauart-nrw.de anlegen, um Rankings und lokale Suchergebnisse zu beobachten.
- Nach 4–6 Wochen Rankings mit dieser Ausgangslage vergleichen.
