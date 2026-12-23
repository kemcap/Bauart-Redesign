# UI/UX-Audit der Live-Seite www.bauart-nrw.de

Stand 19.12.2026, gemessen auf der Live-Seite (Stand Commit 7074dcc).
Umfang: alle 42 Seiten aus der Sitemap plus Impressum, Datenschutz und 404, jeweils Desktop (1366 × 900) und Handy (390 × 844).

Werkzeuge: Lighthouse 13 (Handy-Profil, alle Seiten), axe-core 4.14 (WCAG 2.2 AA + Best Practice, 84 Seitenaufrufe),
eigener Tastaturdurchlauf (Tab-Reihenfolge, Fokusrahmen, verdeckter Fokus), Kontrastmessung von Schrift über Fotos
(Pixelmessung unter dem Text, 382 Textstellen), Umbruch bei 320 px, Textabstände nach WCAG 1.4.12,
reduzierte Bewegung, Menü und Cookie-Banner per Tastatur, Bildschirmfotos aller Seiten.
Rahmen: Gestaltung, Farben, Texte, Rechtstexte und Struktur des genehmigten Entwurfs werden nicht geändert, nur gemeldet.

## Gesamtbild

Die Seite ist technisch in sehr gutem Zustand. Lighthouse Handy: Performance 96 bis 100 auf allen Seiten
(LCP 1,2 bis 1,9 s, CLS 0, TBT höchstens 200 ms), Barrierefreiheit 100, Best Practices 100, SEO 100
(Impressum und Datenschutz bewusst `noindex`). Kein waagerechtes Scrollen, auch nicht bei 320 px.
Reduzierte Bewegung schaltet alle 34 laufenden Animationen ab. Textabstände nach WCAG 1.4.12 schneiden nichts ab.
axe findet auf 84 Seitenaufrufen nur einen einzigen Regelverstoß.

## Befunde

Status: **behoben** = in diesem Audit umgesetzt und live geprüft, **Entscheidung** = betrifft Optik, Text, Struktur oder das CreAid-Banner.

### Kritisch

| # | Befund | Beleg | Korrektur | Status |
|---|---|---|---|---|
| K1 | **Google Analytics misst nach der Zustimmung nichts.** Die Sicherheitsrichtlinie (CSP) der Live-Seite erlaubt `googletagmanager.com` nicht, der Browser blockiert gtag.js. | Live-Kopfzeile `connect-src 'self'`, `img-src 'self' data:`; Konsole nach „Akzeptieren“: „Loading the script https://www.googletagmanager.com/gtag/js?id=G-JEM2588XSC violates … script-src“ | Ursache: Die Prüf-Builds ohne Modul in `npm run check` (M7) überschreiben `dist/.htaccess`, zuletzt ohne `consent`. `eleventy.config.js` schreibt jetzt in das echte Ausgabeziel (`directories.output`). Zusätzlich prüfen Live-Workflow und Live-Prüfung die GA-Quellen in der CSP. | behoben |

### Wichtig

| # | Befund | Beleg | Korrektur | Status |
|---|---|---|---|---|
| W1 | **Schrift über Fotos zu kontrastarm**: Brotkrumen (11 px) und Unterzeilen im Seitenkopf | Gemessen am Hintergrund direkt um die Buchstaben (4 px Ring), 17 Seiten × 2 Ansichten, 56 Textstellen: vorher 34 unter 4,5 : 1 (schlechtester Median 2,1 : 1), nachher 6 (schlechtester 3,7 : 1, alle Brotkrumen Desktop: /ueber-uns/, /kontakt/, Boden-ausgleichen-Ratgeber, /bodenlegen/, /kernsanierung/, /akustik-trockenbau/) | Kemal 20.12.: dezenter dunkler Schriftschatten unter Brotkrumen und Unterzeilen (site.css). Fotos unverändert | behoben (6 Stellen knapp darunter) |
| W2 | **Cookie-Banner verdeckt den Tastaturfokus** und ist per Tastatur erst am Seitenende erreichbar. Esc schließt nicht | Banner 520 × 486 px Desktop, 530 px hoch auf dem Handy (63 % des Bildschirms). Fokus beim Laden bleibt auf der Seite; Footer-Links, Kontaktformular und Themen-Links liegen beim Durchtabben unter dem Banner (WCAG 2.4.11) | Vorschlag: Fokus beim ersten Anzeigen auf die Banner-Überschrift setzen (sie hat schon `tabindex="-1"`). Banner ist 1:1 CreAid, deshalb nicht geändert | Kemal 20.12.: bleibt so |
| W3 | Sprunglink „Zum Inhalt springen“ springt nicht über das Menü | Ziel `#inhalt` ist `<main>`, und Kopf mit Menü liegt darin. Nach dem Sprung ist der nächste Tab-Halt wieder das Logo | Sprungziel direkt hinter den Kopf gesetzt | behoben |
| W4 | Kundenstimmen: Der Zitattext scrollt in seinem Kasten, ist aber per Tastatur nicht erreichbar (Firefox, Safari) | axe `scrollable-region-focusable` (serious), Startseite Desktop und Handy. Kasten 340 px hoch, Text 852 px | Zitat per Tab erreichbar, mit Fokusrahmen | behoben |
| W5 | Langes Zitat endet ohne Hinweis mitten im Satz („Wir haben vom entfernen …“) | Startseite, Kundenstimmen | Vorschlag: sanfter Ausblendverlauf am unteren Rand oder „Weiterlesen“. Optik | Entscheidung |

### Feinschliff

| # | Befund | Beleg | Korrektur | Status |
|---|---|---|---|---|
| F1 | Handy: „Keine Live-AbfrageBAUART bei Google ansehen“ ohne Abstand | Startseite Handy, Kundenstimmen | Vorschlag: Link wie auf Desktop in eigene Zeile. Kleine sichtbare Änderung, wartet auf Ok | Entscheidung |
| F2 | Handy-Menü: Fokus wandert hinter das offene Menü, `aria-controls` fehlt | Nach „Kontakt“ springt Tab in den Seitenkopf, Menü bleibt offen | Menü schließt, wenn der Fokus den Kopf verlässt; `aria-controls` ergänzt | behoben |
| F3 | Ratgeber-Kästen (Kostenblick, Förderkarten): Wörter brechen ohne Trennstrich („Handwerksleist-ungen“, „Bestandsaufnah-me“) | /ratgeber/kosten-kernsanierung/ Handy, zweispaltiger Kasten; ebenso KfW-Beitrag | Vorschlag: Silbentrennung (`hyphens:auto`) nur in diesen Kästen. Sichtbar, wartet auf Ok | Entscheidung |
| F4 | Sitemap enthält /ratgeber/thema/innenausbau/ doppelt | sitemap.xml, 40 Einträge, 39 verschieden | Themenseiten nur noch einmal | behoben |
| F5 | 404-Seite hat einen Canonical auf /404.html | jede unbekannte Adresse | Kein Canonical auf der 404 | behoben |
| F6 | Ein Beitrag verlinkt mit der nackten Adresse „https://www.bauart-nrw.de/kontakt/“ als Linktext | Lighthouse `link-text`, /ratgeber/malerarbeiten-kosten-was-kostet-ein-maler-pro-m2/ | Vorschlag: Linktext „Kontakt aufnehmen“. Inhalt | Entscheidung |
| F7 | Footer „©2026 bauart-nrw“ widerspricht der Markenschreibweise „BAUART“ | Footer aller Seiten | Vorschlag: „© 2026 BAUART“. Text | Entscheidung |
| F8 | Themen-Schlagwort „kosten kernsanierung“ klein geschrieben | Seitenleiste /ratgeber/kosten-kernsanierung/ | Vorschlag: „Kosten Kernsanierung“ oder entfernen. Inhalt aus WordPress | Entscheidung |
| F9 | Kleine Schrift 11 px bei Dachzeilen, Brotkrumen, Footer-Überschriften | 82 Seitenaufrufe | Für Großbuchstaben mit Sperrung lesbar und so im Entwurf. Nur bei W1 relevant | Hinweis |
| F10 | Trefferflächen unter 24 px im Cookie-Banner (Datenschutzerklärung, Impressum 19 px hoch) | Handy, 40 Seiten | CreAid-Banner, nicht geändert. Inline-Link im Formulartext ist nach WCAG 2.5.8 ausgenommen | Entscheidung |

## Geprüft und in Ordnung

- Genau eine H1 je Seite, keine übersprungenen Überschriftenebenen, Title 25 bis 65 Zeichen, Beschreibung 70 bis 165 Zeichen, Canonical stimmt (außer F5).
- Alle Bilder mit Alt-Text und Maßen, kein Layoutsprung (CLS 0).
- Fokusrahmen 3 px auf allen Links, Knöpfen und Feldern. Esc schließt das Handy-Menü und gibt den Fokus an den Menüknopf zurück.
- Formular: alle Felder beschriftet, `autocomplete` gesetzt, Statusmeldungen per `aria-live`, Turnstile lädt erst kurz bevor das Formular sichtbar wird.
  Fällt Turnstile aus, erscheint eine Meldung mit der E-Mail-Adresse. Der eigentliche Klick auf Turnstile ist in der Testumgebung nicht prüfbar.
- Interne Links: alle Seiten, Bilder und Skripte antworten mit 200. Der Server bremst schnelle Abrufserien von einer Adresse mit 429; die Prüfung im Workflow fragt deshalb langsam ab.
- Kein waagerechtes Scrollen bei 1366, 390 und 320 px.

## Dauerhafte Prüfung

`.github/workflows/live-audit.yml` läuft als zweiter Schritt von „Live deployen“ nach jedem erfolgreichen Upload (also bei jedem Push).
Es prüft alle Seiten der Sitemap auf Desktop und Handy (axe WCAG 2.2 AA, H1, Title, Beschreibung, Canonical, waagerechtes Scrollen,
Konsolenfehler), alle internen Links, die Sicherheits-Kopfzeilen (CSP mit GA und Turnstile) und Lighthouse für fünf Vorlagen
mit Mindestwerten. Bildschirmfotos und Berichte liegen als Artefakt am Lauf. Der Kontrast über Fotos (W1) wird mitgemessen,
blockiert aber nicht, bis entschieden ist.

## Ausgespielt

| Paket | Commit | Live geprüft |
|---|---|---|
| K1 Google Analytics in der CSP | 222307a | CSP enthält GA-Quellen, gtag.js wird nach „Akzeptieren“ nicht mehr blockiert |
| W3, W4, F2 Tastatur | 379123d | Sprungziel nach dem Kopf, Zitate fokussierbar, Menü mit aria-controls |
| F4, F5 Sitemap, 404 | 65215ff | Sitemap ohne Doppelung, 404 ohne Canonical |
| Live-Audit-Workflow | (dieser Commit) | lokal gegen die Live-Seite gelaufen: 84 Seitenaufrufe, 408 interne Ziele, einziger Fehler war die inzwischen behobene Sitemap-Doppelung |
