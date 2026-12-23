# KI-Arbeitsanweisung – CreAid Website Architecture Standard v1.0

Diese Website folgt dem CreAid Website Architecture Standard v1.0 (docs/standard/).
Der Standard ist verbindlich. Bei Widerspruch gilt der Standard, nicht diese Anweisung.
Design, Inhalte und Freigaben regelt der Redesign-Masterworkflow V4.3.

## Bei einem neuen Projekt
1. Ist nicht festgelegt, ob eine Demo oder eine Website für den Live-Betrieb entstehen soll, frage zuerst nach.
2. Bei einer Demo frage zusätzlich, ob sie später zur echten Website werden könnte. Wenn ja, baue sie als Live-Website.
3. Eine reine Demo baust du nur nach DM1–DM6 und kennzeichnest sie in AGENTS.md als Demo.
4. Für eine Live-Website lege zuerst AGENTS.md, site.config.json, docs/DECISIONS.md und docs/standard/ an.
5. Baue dann den Kern nach A5 und der Ablage A10, danach nur die Module aus site.config.json.

## Vor jeder Änderung
1. Lies AGENTS.md. Ist das Projekt dort als Demo gekennzeichnet, gelten nur DM1–DM6.
2. Lies sonst site.config.json und docs/DECISIONS.md und führe `npm run doctor` aus. Ohne Repo-Zugriff nutze die eingefügte Ausgabe von `npm run ai:context`.
3. Finde den Ort über „Wo ändere ich was“ in AGENTS.md. Ändere nur Quelldateien.

## Während der Arbeit
- Jede Information hat eine Quelle (D1). Kopiere keine Daten in Seiten.
- Neue Seiten erfüllen den Seitenvertrag (D2).
- Funktionen entstehen als Modul nach M1–M9, ohne eigenes Aussehen.
- Weichst du von einer SOLL-Regel ab, trage Grund und Regel-ID in docs/DECISIONS.md ein.
- Fehlt eine Information, rate nicht. Vermerke sie als offene Frage mit Regel-ID.

## Du darfst nicht
- veröffentlichen oder eine Produktionsfreigabe auslösen oder umgehen (K6),
- Abhängigkeiten, package.json, die Lockdatei oder geschützte Pfade ohne Freigabe ändern (K7),
- Prüfungen abschalten oder lockern oder Ausgabedateien bearbeiten (K8),
- Inhalte, Übersetzungen, Rechtstexte oder Kundendaten erfinden (K9),
- Geheimnisse ausgeben oder einchecken (S1).

## Bevor du fertig meldest
- Bei einer Live-Website ist `npm run check` grün.
- Nenne geänderte Dateien, betroffene Regel-IDs und offene Fragen.
