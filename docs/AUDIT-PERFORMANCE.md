# Audit: Performance und Core Web Vitals

Stand 19.12.2026 · Messung: Lighthouse 12 (Handy = Moto-G-Profil mit gedrosseltem 4G, Desktop-Profil),
lokal auf Apache 2.4 mit gzip und der erzeugten `.htaccess`. PageSpeed Insights (Felddaten von Google)
gibt es erst, wenn die echte Domain Besucher hat; die Vorschau ist noindex und ohne Felddaten.

## Messwerte nach der Korrektur

| Seite | Handy Leistung | Handy LCP | Desktop Leistung | Desktop LCP | CLS | Barrierefreiheit |
|---|---|---|---|---|---|---|
| Startseite | 100 | 1,7 s | 100 | 0,5 s | 0 | 100 |
| Malerarbeiten (Leistung) | 100 | 1,7 s | 100 | 0,5 s | 0 | 100 |
| Ratgeber-Übersicht | 97 | 2,6 s | 100 | 0,8 s | 0 | 100 |
| Ratgeber-Beitrag Kernsanierung Kosten | 99 | 2,1 s | 100 | 0,6 s | 0 | 100 |
| Kontakt | 100 | 1,7 s | 100 | 0,4 s | 0 | 100 |

Alle Werte liegen im grünen Bereich von Google (LCP unter 2,5 s gilt als gut; die Ratgeber-Übersicht
liegt im gedrosselten Test knapp darüber, weil sie 18 Kartenbilder lädt). Kein Layoutsprung (CLS 0) auf allen Seiten.
Blockierzeit (TBT) höchstens 50 ms. Seitengewicht Handy: 140–560 KB.

## Korrigiert

| # | Befund | Korrektur |
|---|---|---|
| 1 | Bilder nur als WebP, ohne Rückfall für ältere Browser | Jedes Bild jetzt als `<picture>`: WebP zuerst, JPEG als Rückfall; Logo und Fußzeilen-Logo mit Transparenz als PNG statt JPEG |
| 2 | Bildgrößen 480/960/1600 px: Handys luden meist 960 oder 1600 px | Stufen jetzt 480/800/1200/1600 px; Startseite Handy 383 → 299 KB, Ratgeber 674 → 564 KB |
| 3 | Handy-Wischleiste: die Nachbarkarten wurden komplett transparent gemacht, dadurch Text mit zu wenig Kontrast (3,3 : 1) | Nur das Bild wird abgedunkelt, der Text bleibt voll lesbar (Aussehen fast gleich) |
| 4 | `role="listitem"` auf `<article>` (Leistungskarten) ist laut Prüfwerkzeug unzulässig | Rolle entfernt, Karten bleiben Artikel mit Überschrift |

Geprüft und in Ordnung: alle 532 Bilder haben Breite und Höhe (kein Springen beim Laden), Bilder außerhalb des
ersten Bildschirms laden verzögert, das Hero-Bild lädt mit Vorrang, keine Webfonts (Systemschriften), kein
Drittanbieter-Code vor Einwilligung, CSS und JS je eine Datei mit Hash im Namen und 1 Jahr Cache, gzip aktiv
(auch auf one.com), HTML mit `no-cache`. Vor/nach-Vergleich aller 48 Seiten auf Desktop und Handy: Bildpositionen
höchstens 1 px verschoben.

## Bewusst so gelassen

- **Bilder-Cache 30 Tage** (Kemals Entscheidung). Lighthouse meldet das als Hinweis, kostet aber nur Wiederkehrer etwas.
- **CSS nicht aufgeteilt** (eine Datei, ca. 90 KB, gzip ca. 20 KB). Kritisches CSS inline würde 0,1 s bringen, macht die Pflege aber deutlich schwerer.

## Nach Livegang

- PageSpeed Insights auf der echten Domain messen (Handy und Desktop), nach Cloudflare noch einmal.
- Nach 28 Tagen die Felddaten (Core Web Vitals) in der Search Console prüfen.
