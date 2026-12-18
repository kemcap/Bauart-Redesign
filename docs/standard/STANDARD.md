# CreAid Website Architecture Standard V1.0

2026-12-18 · Kemal

> Die Konformitäts-Checkliste steht in [CHECKLIST.md](CHECKLIST.md), die KI-Arbeitsanweisung in [AGENTS-TEMPLATE.md](AGENTS-TEMPLATE.md). Beide gehören zum Standard.

## Geltungsbereich und Verbindlichkeit

Dieser Standard legt fest, wie jede neue CreAid-Kundenwebsite technisch aufgebaut wird, unabhängig von Design, Branche, Funktionsumfang und Hosting. Status: Version 1.0 vom 18.12.2026, inhaltlich abgenommen und freigabefähig.

- **Gilt für:** jede neue Kundenwebsite für den Live-Betrieb mit mehr als einer Seite oder gemeinsamen Elementen. Für Demos gilt nur der Abschnitt Demo-Projekte. Eine einzelne Landingpage ohne gemeinsame Elemente darf als reines HTML, CSS und JS entstehen, mit Vermerk in `DECISIONS.md`.
- **Gilt nicht für:** die bestehende CreAid-Media-Website, Gestaltung, Inhalte und die interne Logik von Backend-Anwendungen. Für Backends gilt nur ihre Schnittstelle zur Website. Shops und Login-Bereiche laufen als eigene Anwendungen getrennt von der Website.
- **Verhältnis zum Redesign-Masterworkflow V4.3:** V4.3 regelt Kundenreferenzen, Inhalte, Art Direction, Arbeitsmodi, Designfreigaben, Quality Gates und Veröffentlichungsfreigaben. Dieser Standard regelt nur die technische Umsetzung. Er begrenzt keine Gestaltung und hebt keine Freigabe aus V4.3 auf.

**Verbindlichkeit.** Jede Regel hat eine ID wie `D2`. Checkliste, Projektdateien und KI-Arbeitsanweisung verweisen auf diese IDs.

| Stufe | Bedeutung |
|---|---|
| MUSS / DARF NICHT | Gilt ohne Ausnahme. Eine Abweichung macht das Projekt nicht konform. |
| SOLL | Gilt, solange kein begründeter Eintrag mit Regel-ID in `DECISIONS.md` abweicht. |
| KANN | Erlaubte Option, die das Projekt wählt. |

**Versionierung.** Jedes Projekt nennt in `AGENTS.md` die Version, nach der es gebaut ist, und enthält eine Kopie dieses Standards. Versionen 1.x präzisieren oder ergänzen, ohne konforme Projekte zu brechen. Eine Regel, die bestehende Projekte nicht mehr konform macht, erhöht die Hauptversion. Bestehende Projekte bleiben auf ihrer Version und ziehen neue Versionen nicht nach. Ausnahme sind Sicherheitsfixes: Sie sind als solche gekennzeichnet und werden in jedes laufende Projekt übernommen.

## Demo-Projekte

Eine Demo zeigt einem Kunden einen Entwurf und geht nie in den Live-Betrieb. Für sie gilt nur dieses Minimum, Technik und Aufbau sind frei.

- **DM1 MUSS:** Jede Demo ist in `AGENTS.md` oder `README.md` als Demo gekennzeichnet, damit jede KI es sofort erkennt.
- **DM2 MUSS:** Eine Demo ist nicht indexierbar, per `X-Robots-Tag: noindex` oder `noindex` im HTML, und steht in keiner Sitemap.
- **DM3 MUSS:** Eine Demo läuft nur unter einer Demo- oder Vorschauadresse, nie unter der Domain des Kunden. Sie erhält keine Produktionsfreigabe.
- **DM4 MUSS:** Eine Demo enthält kein Tracking und keine Dienste, die Daten an Dritte übertragen (S3).
- **DM5 MUSS:** Eine Demo enthält keine echten personenbezogenen Daten, keine Zugangsdaten und keine vertraulichen Kundeninformationen. Öffentliche Angaben wie Firmenname und Logo sind erlaubt. Formulare senden keine Daten.
- **DM6 MUSS:** Ist absehbar, dass aus der Demo die echte Website wird, entsteht sie von Anfang an als Live-Website nach dem vollen Standard. Wird eine reine Demo später doch zur Website, gilt ab dann der volle Standard, und die Konformitäts-Checkliste ist vor dem ersten Release vollständig erfüllt.

## Abgrenzung zwischen Standard und Projekt

Verbindlich ist nur, was in jedem Projekt gleich sein muss, damit jede KI es ohne Rückfrage findet, baut und prüft. Alles, was vom Kunden, vom Inhalt oder vom Hosting abhängt, entscheidet das Projekt und hält es in `site.config.json` oder `DECISIONS.md` fest.

```mermaid
flowchart TB
  subgraph Q["Quellen, alle in Git (R1)"]
    direction LR
    C["Projektdatei und Daten<br/>site.config.json, src/_data/"]:::projekt
    I["Inhalte<br/>Seitenvertrag im Frontmatter"]:::projekt
    M["Module<br/>ein Ordner je Modul (M1–M9)"]:::projekt
    G["Gestaltung<br/>CSS und Komponenten nach V4.3"]:::projekt
  end
  Q --> B["Build mit Kern<br/>Eleventy 3.x, Schemas, SEO-Kopf, Sprachlogik"]
  B --> K["check<br/>Pflichtprüfungen, grün vor Merge und Release"]
  K -- "Prüfung rot: in der Quelle beheben" --> Q
  K --> A["Artefakt<br/>ein Commit, Manifest mit Hashes, Prüfsumme"]
  A --> H["Hosting-Adapter<br/>prepare, activate, rollback, verify"]:::projekt
  H --> V["Vorschau<br/>dasselbe Artefakt, zugangsgeschützt, noindex"]
  V --> F["Freigabe<br/>nur durch die Agenturleitung, nie durch eine KI"]:::freigabe
  F --> P["Produktion<br/>in einem Schritt aktiviert, danach Stichprobe"]
  P -. "Rollback: voriges Release, ohne neuen Build" .-> A
  classDef projekt stroke-dasharray: 5 4
  classDef freigabe stroke-width:3px
```

*Datenfluss · Quellen, Build, Prüfung, Release*

Durchgezogene Kästen legt der Standard fest, gestrichelte füllt oder wählt das Projekt. Schlägt eine Prüfung fehl, wird die Quelle korrigiert, nie das Artefakt.

V1.0 enthält bewusst keinen Code: kein Starter Kit, keine Modulbibliothek, keine Deploy-Skripte und keine festgelegten Prüfwerkzeuge. Der technische Kern entsteht im ersten Kundenprojekt nach diesem Standard. Ein wiederverwendbares Gerüst wird erst herausgelöst, wenn ein zweites Projekt dieselbe Arbeit wiederholt. Für einzelne Module gilt dieselbe Regel (M8).

## Verbindliche Regeln

Acht Bereiche gelten in jedem Projekt. Sie beschreiben Ergebnisse und Schnittstellen, keine Werkzeuge. Die einzige Werkzeugvorgabe ist der Generator.

### Schnittstellen

Sieben Schnittstellen sind die festen Verträge zwischen den Teilen eines Projekts. Die Regeln verweisen auf sie, statt Felder zu wiederholen. Feldnamen sind englisch, damit jede KI und jedes Werkzeug sie gleich liest.

| Schnittstelle | Ort | Pflichtinhalt |
|---|---|---|
| Projektdatei | `site.config.json` mit Schema | `standardVersion`, `domains` (Produktion, Vorschau), `languages` mit `default`, aktive `modules`, `hosting.adapter`, `protectedPaths`, `checks`, `budgets` |
| Seitenvertrag | Frontmatter jeder Seite | `title`, `description`, `lang`, `translationKey`, `permalink`, `indexing` (`index` oder `noindex`). Optional: `modules`, `date`, `updated`, `image`, `canonical` nur als begründete Ausnahme |
| Globale Daten | `src/_data/` | eine Datei je Informationsart, z. B. `organization`, `navigation`, `ui.<lang>`, `redirects`, jeweils mit Schema |
| Modul-Manifest | `module.json` im Modulordner | `name`, `version`, `dataSchema`, `partials`, `assets`, `externalServices` (Dienste und dorthin übertragene Daten) |
| Hosting-Adapter | im Projekt, gewählt in `hosting.adapter` | Eingabe: Artefakt mit Manifest, Redirect-Datei, Header-Regeln. Operationen: `prepare`, `activate`, `rollback`, `verify` |
| Backend | HTTP-Endpunkt außerhalb des Artefakts | dokumentierte Felder, Antwort mit Statuscode, Fehlermeldung für die Seite |
| Befehle | `package.json` | `dev`, `build`, `check`, `doctor`, `ai:context` |

### 1. Architekturprinzipien (A)

Jede Website ist ein statisches Artefakt aus einer einzigen Quelle, gebaut mit Eleventy.

- **A1 MUSS:** Seiten werden zur Build-Zeit vollständig als HTML erzeugt. Für Seiteninhalte gibt es kein Rendering zur Laufzeit.
- **A2 MUSS:** Generator ist Eleventy 3.x mit Nunjucks, konfiguriert als ES-Modul. Ein Wechsel der Hauptversion ist ein eigener Schritt mit Eintrag in `DECISIONS.md`.
- **A3 MUSS:** Builds sind reproduzierbar. Lockdatei und Node-Version sind eingecheckt, installiert wird nur aus der Lockdatei.
- **A4 MUSS:** Quelle und Ausgabe sind getrennt. Die Ausgabe wird nie eingecheckt und nie von Hand bearbeitet.
- **A5 MUSS:** Ein Projekt hat vier Schichten: Kern, Module, Gestaltung und Hosting-Adapter. Der Kern umfasst Basislayout, SEO-Kopf, Sprachlogik, Routing, Schemas und Prüfungen. Module und Gestaltung hängen vom Kern ab, der Kern von keiner anderen Schicht. Der Adapter liest nur das fertige Artefakt.
- **A6 MUSS:** Für globale Elemente wie Header, Footer und Navigation liefert der Kern nur Daten und Slots, nie Markup-Vorgaben oder Aussehen.
- **A7 MUSS:** Dynamische Funktionen laufen getrennt vom Artefakt hinter der Backend-Schnittstelle. Fällt ein Backend aus, bleibt jede Seite lesbar und nennt einen anderen Weg, etwa E-Mail oder Telefon.
- **A8 SOLL:** Inhalte und Navigation funktionieren ohne JavaScript. JavaScript ergänzt nur Funktionen.
- **A9 SOLL:** Seiten werden fertig ausgeliefert, nicht auf dem Server zusammengesetzt, etwa per SSI oder PHP-Include. Eine Abweichung braucht Messwerte in `DECISIONS.md`, die einen Nutzen belegen.
- **A10 SOLL:** Dateien liegen nach dieser Ablage. Eine Abweichung steht in der Tabelle „Wo ändere ich was“ (K1).

| Ort | Inhalt |
|---|---|
| `site.config.json` | Projektdatei |
| `src/_data/` | globale Daten |
| `src/content/<lang>/` | Seiten und Collections je Sprache |
| `src/_includes/` | Basislayout und Kern-Partials |
| `src/modules/<name>/` | ein Ordner je Modul (Annahme 3) |
| `src/assets/` | CSS, JavaScript und Bilder als Quelle |
| `public/` | Dateien, die unverändert kopiert werden |
| `schemas/` | Schemas für Projektdatei, Daten, Frontmatter und Manifeste |
| `docs/` | `DECISIONS.md` und die Kopie des Standards unter `docs/standard/` |
| `dist/` | Ausgabe, nie eingecheckt |

### 2. Inhalts- und Datenvertrag (D)

Jede Information hat genau eine Quelle, und jede Quelle wird beim Build geprüft.

- **D1 MUSS:** Firmendaten, Kontaktwege, Öffnungszeiten, Social Links, Navigation, CTAs und Sprachkonfiguration stehen einmal in den globalen Daten. Seiten und Module lesen sie von dort und kopieren sie nie.
- **D2 MUSS:** Jede Seite erfüllt den Seitenvertrag. Ausnahmen wie ein abweichender Canonical sind nur über die dort genannten Felder möglich.
- **D3 MUSS:** Schemas im Format JSON Schema prüfen Projektdatei, globale Daten, Frontmatter und Modul-Manifeste beim Build. Ein Verstoß bricht den Build ab.
- **D4 MUSS:** Listen, Archive, Kategorien, Feeds und Sitemap werden aus den Inhalten abgeleitet, nie von Hand gepflegt.
- **D5 MUSS:** Oberflächentexte haben neutrale Schlüssel wie `footer.cta`, nie einen Text in einer Landessprache als Schlüssel. Ein fehlender Schlüssel bricht den Build ab, statt still auf eine andere Sprache zurückzufallen.
- **D6 MUSS:** Redigierbarer Text liegt als Markdown oder Nunjucks vor, nie als HTML-String in Daten oder Frontmatter.
- **D7 SOLL:** Wiederkehrende Inhaltstypen wie Artikel, Referenzen oder Standorte sind Collections mit eigenem Schema, keine Einzelseiten.

### 3. URL- und Sprachmodell (U)

Öffentliche URLs sind stabil, sprechend und unabhängig von Hosting und Auslieferung.

- **U1 MUSS:** URLs sind Verzeichnis-URLs mit Schrägstrich am Ende, etwa `/leistungen/webdesign/`, erzeugt als `index.html`. Öffentliche URLs enden nie auf `.html`.
- **U2 MUSS:** Slugs bestehen aus Kleinbuchstaben, Ziffern und Bindestrichen ohne Sonderzeichen und sind je Sprache lokalisiert.
- **U3 MUSS:** Die Standardsprache hat kein Präfix (`/kontakt/`), jede weitere Sprache ihr Sprachkürzel (`/en/contact/`). Auch einsprachige Projekte folgen dem Modell, damit eine Sprache ohne URL-Änderung hinzukommen kann.
- **U4 MUSS:** Übersetzungen einer Seite teilen denselben `translationKey`. hreflang und Sprachumschalter entstehen nur aus tatsächlich vorhandenen Partnern, `x-default` zeigt auf die Standardsprache.
- **U5 DARF NICHT:** automatisch nach Browsersprache oder Standort weiterleiten. Die Sprache wählt der Besucher.
- **U6 MUSS:** Canonical, hreflang, Sitemap, `robots.txt`, strukturierte Daten und Redirect-Regeln entstehen aus Seitenvertrag und Projektdatei. Jede indexierbare Seite verweist per Canonical auf sich selbst, Ausnahmen nur nach D2. `noindex`-Seiten fehlen in der Sitemap.
- **U7 MUSS:** Redirects stehen in genau einer Datei mit Quelle, Ziel und Statuscode. Der Hosting-Adapter übersetzt sie ins Serverformat.
- **U8 MUSS:** Bei einem Relaunch hat jede bisher indexierte oder verlinkte URL ein Ziel oder ist ausdrücklich als entfallen markiert.

### 4. Modulregeln (M)

Ein Modul ist eine abgeschlossene Funktion mit fester Schnittstelle. V1.0 legt nur die Regeln fest, keine Module.

- **M1 MUSS:** Ein Modul liegt in genau einem Ordner und beschreibt sich im Modul-Manifest.
- **M2 MUSS:** Module hängen nur vom Kern ab, nie voneinander.
- **M3 MUSS:** Ein Modul wird projektweit in der Projektdatei aktiviert und auf einer Seite über `modules` im Frontmatter eingebunden. Andere Schalter gibt es nicht.
- **M4 MUSS:** Ein deaktiviertes Modul hinterlässt nichts: kein Markup, keine Platzhalter, keine funktionslosen Buttons, keine Assets, keine Links und keine Sitemap-Einträge.
- **M5 MUSS:** Assets eines Moduls laden nur auf Seiten, die es nutzen. Das Layout liest das aus Manifest und Frontmatter, nie aus festen Seitenlisten.
- **M6 MUSS:** Module liefern kein Aussehen. Sie bringen Datenschema, semantisches HTML, nur funktionales CSS und JavaScript über `data-*`-Attribute mit. Farben, Typografie und Abstände kommen aus der Gestaltung.
- **M7 MUSS:** Konfiguration steuert Verhalten und Inhalt, nie Gestaltung.
- **M8 SOLL:** Ein Modul wird erst projektübergreifend wiederverwendet, wenn zwei echte Projekte es gebraucht haben. Bis dahin lebt es im Kundenprojekt.
- **M9 MUSS:** Jedes Modul hat eine Prüfung für den aktiven und den deaktivierten Zustand und eine kurze Beschreibung von Zweck, Daten und Einbindung.

### 5. Release-Regeln (R)

Ein Release bringt ein vollständig geprüftes Artefakt nach menschlicher Freigabe online und ist jederzeit umkehrbar. Wie das technisch geschieht, entscheidet der Hosting-Adapter. SSH, SFTP, rsync oder ein Plattform-Deploy sind mögliche Wege, keiner ist Voraussetzung.

- **R1 MUSS:** Git ist die einzige Quelle. Auf dem Server gibt es keine Änderungen von Hand.
- **R2 MUSS:** Ein Release ist ein Artefakt aus genau einem Commit, mit einem Manifest aus Pfaden und Hashes sowie einer Prüfsumme.
- **R3 MUSS:** Dasselbe Artefakt geht unverändert in Vorschau und Produktion. Nach dem Build wird kein HTML mehr umgeschrieben, auch nicht für Umgebungshinweise.
- **R4 MUSS:** Die Vorschau ist zugangsgeschützt und sendet `X-Robots-Tag: noindex`. Beides regelt die Serverkonfiguration, nicht das HTML.
- **R5 MUSS:** Produktion erfordert eine ausdrückliche Freigabe, die nur die Agenturleitung von CreAid-Media erteilen darf. Sie ist getrennt von der Designfreigabe nach V4.3 und technisch erzwungen, etwa durch eine geschützte Deploy-Umgebung.
- **R6 SOLL:** Ein Release wird in einem Schritt aktiviert, etwa durch Umschalten auf ein vorbereitetes Release-Verzeichnis. Besucher sehen dann nur den alten oder den neuen Stand.
- **R7 MUSS:** Ist R6 nicht möglich, steht das in `DECISIONS.md`, und jede Datei wird für sich atomar ersetzt. Das heißt: temporäre Datei und Umbenennen, neue Assets vor dem HTML, alte Assets erst nach einer Schonfrist entfernen.
- **R8 MUSS:** Ein Rollback stellt das vorige vollständige Release ohne neuen Build wieder her. Der Weg ist vor dem ersten Produktions-Release einmal erprobt.
- **R9 MUSS:** Assets tragen einen Hash im Dateinamen und werden lange gecacht. HTML wird nicht lange gecacht.
- **R10 MUSS:** Der Adapter ändert auf dem Server nur Dateien, die ihm gehören, verhindert parallele Releases und prüft die Identität des Servers.
- **R11 MUSS:** Nach jeder Aktivierung prüft eine Stichprobe die Produktion: Startseite, eine Seite je Sprache, `sitemap.xml`, `robots.txt` und ein Asset.
- **R12 SOLL:** Jedes Release protokolliert Commit, Prüfsumme, Zeitpunkt, freigebende Person und die Dauer von Build, Prüfung, Übertragung und Aktivierung.

### 6. Qualitätskriterien (Q)

Jedes Kriterium ist automatisch prüfbar oder hat einen festen manuellen Nachweis. Die Werkzeuge wählt das Projekt. Die Liste ist der Mindestumfang, Projekte dürfen mehr prüfen.

- **Q1 MUSS:** Der Befehl `check` baut das Projekt und führt alle Pflichtprüfungen aus. Grün ist Voraussetzung für jeden Merge und jedes Release.
- **Q2 MUSS:** HTML ist fehlerfrei valide. Jede Seite hat genau eine `h1` und ein `lang`-Attribut, das zur Seite passt.
- **Q3 MUSS:** Es gibt keine kaputten internen Links, Anker und Assetpfade.
- **Q4 MUSS:** Jede indexierbare Seite hat Titel, Beschreibung und Canonical. Titel sind je Sprache eindeutig. Die Sitemap enthält genau die indexierbaren Seiten.
- **Q5 MUSS:** hreflang-Verweise sind wechselseitig und zeigen nur auf existierende Seiten. Strukturierte Daten sind syntaktisch gültig.
- **Q6 ****SOLL****:** Jedes Projekt erfüllt WCAG 2.2 Stufe AA. Automatische Prüfungen melden keine Fehler der Stufen A und AA, Tastaturbedienung und sichtbarer Fokus werden je Vorlagentyp von Hand geprüft. Jede Abweichung steht mit Grund und betroffenen Seiten in DECISIONS.md.
- **Q7 SOLL:** Die Core Web Vitals liegen im Bereich „gut“: LCP höchstens 2,5 s, INP höchstens 200 ms, CLS höchstens 0,1, jeweils im 75. Perzentil ([web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)). Vor dem Launch gilt ein Labortest mit Mobilprofil als Nachweis.
- **Q8 MUSS:** Budgets wie JavaScript oder Bildgewicht je Seite stehen in `budgets`. Eine Überschreitung lässt `check` scheitern.
- **Q9 MUSS:** Jedes Inhaltsbild hat Breite, Höhe und einen Alternativtext, Schmuckbilder einen leeren. Responsive Varianten in modernen Formaten entstehen beim Build aus einer Quelldatei.
- **Q10 MUSS:** Die Modulprüfungen nach M9 sind grün.
- **Q11 MUSS:** Änderungen an Routing, Redirects, Sprachlogik, Backends, Sicherheitsheadern und Abhängigkeiten durchlaufen immer die volle Prüfung. Einen Schnellpfad gibt es für sie nicht.
- **Q12 SOLL:** Vor jedem Produktions-Release wird jeder Vorlagentyp in zwei Browser-Engines bei 390 und 1440 Pixel Breite geprüft.
- **Q13 SOLL:** Bei Umbauten ohne gewollte Änderung der Ausgabe wird die Ausgabe vor und nach dem Umbau verglichen.

### 7. KI-Regeln (K)

Jede KI liest den Projektzustand aus Dateien ab und findet Verbote technisch durchgesetzt vor.

- **K1 MUSS:** `AGENTS.md` im Wurzelverzeichnis hat höchstens 150 Zeilen und diese Abschnitte: Zweck, Standard-Version, Befehle, „Wo ändere ich was“, geschützte Pfade, Verbote, Freigaben. Historie gehört nicht hinein.
- **K2 MUSS:** Dateien für einzelne KIs wie `CLAUDE.md` oder `GEMINI.md` verweisen nur auf `AGENTS.md` und wiederholen nichts.
- **K3 MUSS:** `docs/DECISIONS.md` hält jede Grundsatzentscheidung und jede Abweichung von einer SOLL-Regel fest, mit Datum, Regel-ID, Entscheidung und Grund. Verworfene Ansätze stehen dort ebenfalls, damit kein neuer Chat sie erneut vorschlägt.
- **K4 MUSS:** Das Projekt enthält eine Kopie dieses Standards in der genannten Version unter `docs/standard/`. So arbeitet jede KI auch ohne Zugriff auf das Standard-Repository.
- **K5 MUSS:** `doctor` gibt aktive Module, Sprachen, Seiten je Sprache und Hosting-Adapter als Klartext aus. `ai:context` erzeugt eine geheimnisfreie Zusammenfassung für Web-Chats ohne Repo-Zugriff. Übersichten werden generiert, nicht von Hand geschrieben.
- **K6 DARF NICHT:** Eine KI darf nicht veröffentlichen, keine Produktionsfreigabe auslösen und keine Freigabe umgehen.
- **K7 DARF NICHT:** Ohne ausdrückliche Freigabe darf eine KI weder Abhängigkeiten, `package.json` und Lockdatei noch geschützte Pfade ändern.
- **K8 DARF NICHT:** Eine KI darf keine Prüfung abschalten oder lockern, um sie zu bestehen, und keine Ausgabedateien bearbeiten.
- **K9 DARF NICHT:** Eine KI darf keine Inhalte, Übersetzungen, Rechtstexte oder Kundendaten erfinden. Fehlt eine Information, vermerkt sie den Mangel mit Regel-ID als offene Frage.
- **K10 MUSS:** CI lässt einen Merge scheitern, wenn geschützte Pfade, `package.json` oder die Lockdatei ohne Freigabe-Markierung geändert wurden.

### 8. Sicherheits- und Datenschutzbasis (S)

Diese Basis gilt für jedes Projekt. Die rechtliche Bewertung je Kunde bleibt außerhalb dieses Standards.

- **S1 MUSS:** Geheimnisse liegen nur im Secret-Speicher der Deploy-Umgebung, nie im Repository, im Artefakt oder im Client-Code. Ein Secret-Scan läuft in `check`.
- **S2 MUSS:** Produktion läuft nur über HTTPS mit HSTS. Sie sendet eine Content-Security-Policy mit `frame-ancestors`, `X-Content-Type-Options: nosniff`, eine Referrer-Policy und eine Permissions-Policy.
- **S3 MUSS:** Schriften, Skripte und Styles werden selbst ausgeliefert. Kein Dienst, der Daten an Dritte überträgt, lädt vor der Einwilligung. Externe Karten und Videos laden erst nach Klick.
- **S4 MUSS:** Backends prüfen jede Eingabe serverseitig gegen eine Feldliste, prüfen die Herkunft der Anfrage, begrenzen die Anfragerate und haben Spamschutz. Daten und Logs liegen außerhalb des öffentlich erreichbaren Verzeichnisses.
- **S5 MUSS:** `check` prüft Abhängigkeiten auf bekannte Lücken. Hohe und kritische Funde in ausgelieferten Paketen blockieren das Release.
- **S6 MUSS:** Interne Verzeichnisse sind per HTTP nicht erreichbar, Verzeichnislisten sind abgeschaltet.
- **S7 MUSS:** Jedes Projekt hat einen eigenen Deploy-Zugang, der nur das Zielverzeichnis erreicht. Der Hauptzugang des Kunden wird dafür nicht verwendet.

## Projektspezifische Entscheidungen

Diese Entscheidungen trifft jedes Projekt selbst, im Rahmen der genannten Regeln. Jede steht vor dem ersten Release in der Projektdatei oder in `DECISIONS.md`. Wer eine MUSS-Regel verletzen will, trifft keine Projektentscheidung, sondern weicht vom Standard ab.

| Entscheidung | Rahmen aus dem Standard | Festgehalten in |
|---|---|---|
| Projektart: Demo oder Live-Website | DM1–DM6 | `AGENTS.md` |
| Hosting und Transportweg | R1–R12, U7, S7 | `hosting.adapter`, `DECISIONS.md` |
| Sprachen und Standardsprache | U3, U4, D5 | `languages` |
| Module | M1–M9 | `modules` |
| CMS oder Selbstpflege durch den Kunden | D1–D7; R1, also schreibt ein CMS Commits in Git | `DECISIONS.md` |
| Formularlösung, eigenes Backend oder Dienst | A7, S3, S4 | `DECISIONS.md`, Modul-Manifest |
| Tracking und Einwilligung | S3 | `DECISIONS.md`, Modul-Manifest |
| Prüftiefe über den Mindestumfang | Q1–Q13 | `checks` |
| Budgets | Q8 | `budgets` |
| Gestaltung, CSS-Methode, Aussehen der Komponenten | A6, M6, M7 und Masterworkflow V4.3 | Projekt nach V4.3 |
| Einzelseite ohne Eleventy | Geltungsbereich | `DECISIONS.md` |
| Serverseitige Zusammensetzung | A9, nur mit Messwerten | `DECISIONS.md` |

Feldnamen wie languages oder budgets stehen in der Projektdatei `site.config.json`.

## Annahmen

Die folgenden Annahmen sind ungeprüft und werden im ersten Kundenprojekt bestätigt oder korrigiert. Die Ergebnisse fließen in v1.1.

1. Eleventy 3.x bleibt die richtige Hauptversion. Am 18.12.2026 ist 3.1.8 stabil und 4.0 im Alpha-Stadium ([Eleventy Versions](https://11ty.dev/docs/versions)).
2. Umschalten in einem Schritt (R6) gelingt auf typischem Shared Hosting per Symlink oder Rewrite. Weil das ungeprüft ist, ist R6 eine SOLL-Regel mit dem Rückfall R7.
3. Modul-Partials lassen sich aus `src/modules/<name>/` laden. Gelingt das nicht, liegen sie unter `src/_includes/modules/<name>/`.
4. Ablage, Feldnamen und Befehlsnamen sind Konventionen, die noch in keinem Kundenprojekt erprobt sind.
5. Git-Hosting und CI laufen auf GitHub. Für andere Anbieter gelten R5 und K10 sinngemäß.
6. Budgets haben noch keine Standardwerte. Startwerte ergeben sich erst aus dem ersten Projekt.

## Quellen

- [CreAid Website-Architektur – kritische Zweitmeinung](https://claude.ai/artifact/E19pJvEFMrojbLmfB4z39t), Runde 1 vom 18.12.2026
- Architektur-Briefing V1.0 vom 18.12.2026
- [Eleventy Versions](https://11ty.dev/docs/versions)
- [web.dev: How the Core Web Vitals metrics thresholds were defined](https://web.dev/articles/defining-core-web-vitals-thresholds)
