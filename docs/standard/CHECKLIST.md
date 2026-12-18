# Konformitäts-Checkliste – CreAid Website Architecture Standard v1.0

Regel-IDs beziehen sich auf [STANDARD.md](STANDARD.md).


Ein Projekt ist konform, wenn alle Punkte erfüllt sind und jede SOLL-Abweichung in `DECISIONS.md` steht. Automatische Punkte laufen in `check`, die übrigen weist eine Person einmalig oder je Release nach. Für reine Demos gilt statt dieser Liste nur der Abschnitt Demo-Projekte.

### Bei Projektstart

| Prüfpunkt | Regeln | Nachweis |
|---|---|---|
| `AGENTS.md` mit Pflichtabschnitten und Standard-Version, höchstens 150 Zeilen; KI-spezifische Dateien verweisen nur darauf | K1, K2 | Datei lesen |
| Kopie des Standards in der genannten Version unter `docs/standard/` | K4 | Datei lesen |
| `site.config.json` vollständig und schemagültig | D3, Schnittstellen | `check` |
| Alle projektspezifischen Entscheidungen eingetragen | K3 | `DECISIONS.md` lesen |
| Eleventy 3.x als ES-Modul, Lockdatei und Node-Version eingecheckt, Ausgabe ignoriert | A2, A3, A4 | `check`, `.gitignore` |
| Schichten und Ablage eingehalten, globale Elemente nur über Daten und Slots | A5, A6, A10 | Ablage lesen |
| Listen, Archive, Feeds und Sitemap aus Collections, keine handgepflegten Indizes | D4, D7 | Quellen lesen |
| Befehle `dev`, `build`, `check`, `doctor` und `ai:context` laufen | K5, Schnittstellen | einmal ausführen |
| Eigener Deploy-Zugang nur für das Zielverzeichnis, Geheimnisse nur im Secret-Speicher | S1, S7 | Zugang prüfen |
| Produktionsfreigabe technisch erzwungen, CI-Sperre für geschützte Pfade aktiv | R5, K10 | Test-PR ohne Freigabe scheitert |

### Bei jeder Änderung, automatisch in `check`

| Prüfpunkt | Regeln |
|---|---|
| Build aus frischem Klon, nur aus der Lockdatei | A3 |
| Projektdatei, Daten, Frontmatter und Manifeste schemagültig | D2, D3 |
| Kontaktdaten und Navigation nur in den globalen Daten, nicht in Seitenquellen | D1 |
| Keine fehlenden Oberflächenschlüssel, keine HTML-Strings in Daten | D5, D6 |
| Valides HTML, eine `h1`, passendes `lang` | Q2 |
| Keine kaputten internen Links, Anker und Assetpfade | Q3 |
| Verzeichnis-URLs, gültige Slugs und Sprachpräfixe | U1, U2, U3 |
| Titel, Beschreibung und Canonical vorhanden, Sitemap enthält genau die indexierbaren Seiten | Q4, U6 |
| hreflang wechselseitig, strukturierte Daten gültig | U4, Q5 |
| Redirects ohne Ketten und Schleifen, alle Ziele existieren | U7 |
| Automatische Barrierefreiheitsprüfung ohne Fehler der Stufen A und AA, außer dokumentierten Abweichungen | Q6 |
| Budgets eingehalten | Q8 |
| Bilder mit Maßen, Alternativtext und Varianten | Q9 |
| Modulprüfungen aktiv und deaktiviert grün, Assets nur auf nutzenden Seiten | M4, M5, M9 |
| Secret-Scan und Lückenprüfung ohne blockierende Funde | S1, S5 |

### Vor dem ersten Produktions-Release

| Prüfpunkt | Regeln | Nachweis |
|---|---|---|
| Rollback einmal durchgespielt | R8 | Protokoll |
| Adapter ändert nur eigene Dateien, sperrt parallele Releases und prüft die Serveridentität | R10 | Testlauf |
| Bei Relaunch hat jede alte URL ein Ziel oder ist als entfallen markiert | U8 | Liste der alten URLs mit Abgleich |
| Keine automatische Weiterleitung nach Browsersprache | U5 | Aufruf mit fremder Browsersprache |
| Ohne Einwilligung lädt keine Seite Ressourcen von Dritten | S3 | Netzwerkprotokoll je Vorlagentyp |
| Inhalte und Navigation ohne JavaScript nutzbar | A8 | JavaScript abschalten |
| Tastaturbedienung und sichtbarer Fokus je Vorlagentyp | Q6 | manuelle Prüfung |
| Core Web Vitals im Labortest | Q7 | Testbericht |
| Module ohne eigenes Aussehen, Konfiguration ohne Gestaltungswerte | M6, M7 | Modulcode lesen |
| Backend prüft Eingaben, Herkunft und Anfragerate; bei seinem Ausfall bleibt die Seite nutzbar | A7, S4 | ungültige Eingaben senden, Backend abschalten |
| Interne Verzeichnisse nicht erreichbar, keine Verzeichnislisten | S6 | Stichprobe per HTTP |

### Bei jedem Release

| Prüfpunkt | Regeln | Nachweis |
|---|---|---|
| Artefakt aus einem Commit mit Manifest und Prüfsumme, identisch in Vorschau und Produktion | R2, R3 | Prüfsummen vergleichen |
| Vorschau geschützt und mit `noindex`-Header | R4 | Header abrufen |
| Browser-Stichprobe je Vorlagentyp | Q12 | manuelle Prüfung |
| Produktionsfreigabe durch die Agenturleitung, getrennt von der Designfreigabe | R5 | Freigabe in der Deploy-Umgebung |
| Aktivierung in einem Schritt oder dokumentierter Rückfallweg | R6, R7 | Release-Protokoll |
| Stichprobe nach der Aktivierung grün, Sicherheits- und Cache-Header gesetzt | R9, R11, S2 | Release-Protokoll, Header abrufen |
| Release mit Dauer je Phase protokolliert | R12 | Release-Protokoll |
