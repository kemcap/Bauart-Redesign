# SEO-Audit – Vorschau bauart-nrw.de/redesign/

Stand 19.12.2026. Geprüft wurden alle 47 Seiten im Build sowie ein Produktions-Build (`SITE_ENV=production`) auf Robots und Sitemap. Lighthouse lief für die Startseite, Immobilienwirtschaft und einen Beitrag (mobil, simuliert).
Ubersuggest und OpenSEO sind in dieser Arbeitsumgebung nicht angebunden. Suchvolumen und Wettbewerb sind deshalb nicht geprüft; das gehört nach dem Livegang in die Search Console bzw. die Werkzeuge.
Die Vorschau ist absichtlich noindex. Lighthouse-SEO zeigt deshalb 69; ohne diese Sperre gibt es dort keine weiteren Befunde.

## Geprüft und in Ordnung

- Jede Seite hat einen eigenen Title und eine eigene Description; es gibt keine Dubletten.
- Jede Seite hat einen Canonical auf www.bauart-nrw.de, genau eine H1 und keine übersprungenen Ebenen.
- Keine kaputten internen Links. Alle Bilder haben einen Alt-Text.
- Sitemap: sie enthält genau die indexierbaren Seiten, was `npm run check` prüft. robots.txt verweist auf sie.
- Produktions-Build: indexierbare Seiten ohne Robots-Sperre, noindex-Seiten mit `noindex,follow`.
- 67 Weiterleitungen (301) von alten WordPress-URLs. Die neuen Seiten haben keine Konflikte mit alten URLs.
- Lighthouse Barrierefreiheit und Best Practices jeweils 100. Performance: Startseite 97 (LCP 2,6 s), Immobilienwirtschaft 98, Beitrag 97. CLS ist überall 0.

## Behoben

| # | Befund | Korrektur |
|---|---|---|
| 1 | Titles der Leistungsseiten waren kurz und ohne Ort („Bodenlegen – BAUART“, 19 Zeichen). Über uns und Ratgeber genauso | Neue Titles mit „Gummersbach & Oberberg“ (45–59 Zeichen). Die Descriptions sind aus den vorhandenen Seiteninhalten neu formuliert, mit Ortsbezug und 145–159 Zeichen |
| 2 | Descriptions über 160 Zeichen (Immobilienwirtschaft, Fassade, Beitrag Wasserschaden) | Gekürzt |
| 3 | 12 Beitrags-Titles über 60 Zeichen, die Google abschneidet | Den Zusatz „– BAUART“ bei diesen Titles entfernt. Google ergänzt den Seitennamen selbst. Die Überschriften selbst sind unverändert |
| 4 | Strukturierte Daten nur auf Startseite und Beiträgen | Startseite: GeneralContractor mit @id, Logo, Bild und Einzugsgebiet (Gummersbach, Oberbergischer Kreis). Leistungsseiten und Immobilienwirtschaft: Service mit Anbieter und Einzugsgebiet. Alle Unterseiten: BreadcrumbList. Beiträge: Bild und Verlag-ID ergänzt. Bewertungen sind bewusst nicht als Markup eingebunden (Eigenbewertungen werden von Google nicht als Sterne gezeigt und gelten als Risiko) |
| 5 | Brotkrumen in Beiträgen: das Thema war nicht verlinkt | Das Thema verlinkt jetzt auf seine Themenseite, was internen Links und den Brotkrumen-Daten hilft |
| 6 | Dünne Themenseiten: 7 von 12 haben nur 1–2 Beiträge („Kernsanierung“, „Putzarbeiten“, „Tapezieren“ …), und „Ratgeber“ verdoppelt die Ratgeber-Übersicht | Diese Seiten sind auf `noindex,follow` gesetzt und aus der Sitemap genommen. Eine Seite wird automatisch indexierbar, sobald ihr Thema 3 Beiträge hat. Die Weiterleitungen bleiben bestehen |
| 7 | Ladezeit Startseite: Das Logo wurde in 973 px geladen und als 155 px angezeigt; ein verstecktes Dialogbild (180 KB) wurde sofort geladen; die Bildgrößen der Leistungskarten waren zu groß angegeben | Logo in 320/480 px, das Dialogbild lädt erst bei Bedarf, und die `sizes` der Karten sind passend. Lighthouse Performance der Startseite: 87 → 97 |
| 8 | Galerie-Knöpfe: der sichtbare Text passte nicht zum Bildschirmleser-Namen (Lighthouse „label-content-name-mismatch“) | Der Name ergibt sich jetzt aus dem sichtbaren Text plus einem versteckten Zusatz „– Bild ansehen“ |

Komprimierung, Cache-Laufzeiten und blockierendes CSS meldet Lighthouse nur auf dem lokalen Testserver. Auf one.com sind gzip und Cache-Header aktiv. Auf der echten Domain muss das nach dem Livegang (und nach Cloudflare) erneut gemessen werden, siehe Livegang-Checkliste.

## Zur Entscheidung (Inhalt, nicht geändert)

1. **Malerarbeiten (entschieden 19.12.):** nicht zusammenlegen. Der Kosten-Beitrag bleibt auf „Malerarbeiten Kosten“ optimiert. Der andere Beitrag ist jetzt auf Ablauf und Vorbereitung ausgerichtet (Title, H1, Description ohne „Kosten“, URL unverändert). Beide sind gegenseitig verlinkt. **Erledigt.**
2. **Badumbau/Pflegekasse (entschieden 19.12.):** Die Beiträge ergänzen sich (Grundlagen und Eigenleistung), bleiben getrennt und sind gegenseitig verlinkt. **Erledigt.**
3. **Kernsanierung ohne Leistungsseite:** Die Kachel „Kernsanierung“ führt auf einen Ratgeber-Beitrag. Die neue Seite Immobilienwirtschaft behandelt Wohnungs- und Kernsanierung. Vorschlag: die Kachel dorthin verlinken oder eine eigene Leistungsseite Kernsanierung (Privatkunden) anlegen.
4. **Doppelte Themen:** „Maler“ und „Malerarbeiten“ sowie „Kernsanierung“ und „kosten kernsanierung“ sind getrennte Kategorien aus WordPress. Vorschlag: zusammenlegen und die alten Themen-URLs auf die verbleibende umleiten.
5. **H1 der Leistungsseiten ohne Ort:** Die Titles haben jetzt Ortsbezug. Ob auch die sichtbaren H1 „… in Gummersbach“ bekommen sollen, ist eine Gestaltungsfrage; die H1 sind unverändert.
6. **Ortsangabe Bergneustadt:** Alte Meta-Angaben nannten teils Bergneustadt. Wenn BAUART dort gezielt gefunden werden will, braucht es einen Satz im Inhalt, nicht nur in Metadaten.
7. **Öffnungszeiten, Geo-Koordinaten:** Für das LocalBusiness-Markup fehlen sie. Sie werden nur mit bestätigten Angaben ergänzt.
