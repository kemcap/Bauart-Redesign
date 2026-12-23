# Konformität mit CHECKLIST.md (Standard v1.0) – Stand 18.12.2026

Legende: ✅ erfüllt · 🟡 teilweise · ❌ nicht erfüllt · ⏳ erst vor/bei Release prüfbar · — entfällt

## Bei Projektstart
| Prüfpunkt | Regeln | Stand | Nachweis / Lücke |
|---|---|---|---|
| AGENTS.md mit Pflichtabschnitten, ≤150 Zeilen; CLAUDE.md verweist nur | K1, K2 | ✅ | 74 Zeilen, alle 7 Abschnitte |
| Kopie des Standards unter docs/standard/ | K4 | ✅ | STANDARD, CHECKLIST, AGENTS-TEMPLATE, CHANGELOG v1.0.0 |
| site.config.json vollständig und schemagültig | D3 | ✅ | Build bricht bei Schemafehler ab |
| Projektentscheidungen eingetragen | K3 | ✅ | docs/DECISIONS.md inkl. verworfener Ansätze |
| Eleventy 3.x ESM, Lockdatei, Node-Version, Ausgabe ignoriert | A2–A4 | ✅ | 3.1.8, package-lock.json, .nvmrc 22, dist/ in .gitignore |
| Schichten und Ablage, globale Elemente nur über Daten | A5, A6, A10 | ✅ | Abweichung src/system/ und tools/ in AGENTS.md dokumentiert |
| Listen, Archive, Feeds, Sitemap aus Collections | D4, D7 | ✅ | collections posts/topics/indexable |
| Befehle dev, build, check, doctor, ai:context laufen | K5 | 🟡 | build/check/doctor/ai:context ausgeführt; dev nicht gestartet |
| Deploy-Zugang nur für Zielverzeichnis, Geheimnisse im Secret-Speicher | S1, S7 | ⏳ | bewusst kein Deploy-Zugang angelegt; Transportweg offen |
| Produktionsfreigabe erzwungen, CI-Sperre geschützte Pfade | R5, K10 | 🟡 | Workflow + guard-protected.mjs angelegt; Branch-Schutz in GitHub (Pflichtprüfung) fehlt noch, Test-PR steht aus. Kein Produktions-Deploy vorhanden |

## Bei jeder Änderung (automatisch in `npm run check`)
| Prüfpunkt | Regeln | Stand | Nachweis / Lücke |
|---|---|---|---|
| Build aus frischem Klon nur aus Lockdatei | A3 | ✅ | `npm ci` + check lokal grün; CI-Lauf steht aus |
| Projektdatei, Daten, Frontmatter, Manifeste schemagültig | D2, D3 | ✅ | ajv beim Build, Seitenvertrag je Seite |
| Kontaktdaten/Navigation nur in globalen Daten | D1 | ✅ | check sucht Telefon, E-Mail, Adresse in Seitenquellen |
| Keine fehlenden UI-Schlüssel, kein HTML in Daten | D5, D6 | ✅ | fehlender Schlüssel bricht ab; Schema verbietet HTML |
| Valides HTML, eine h1, lang | Q2 | ✅ | html-validate (standard) ohne Fehler, 46 Seiten |
| Keine kaputten Links, Anker, Assets | Q3 | ✅ | alle internen href/src/srcset geprüft |
| Verzeichnis-URLs, Slugs, Sprachpräfixe | U1–U3 | ✅ | Muster im Seitenschema; nur de, ohne Präfix |
| Titel, Beschreibung, Canonical; Sitemap = indexierbare Seiten | Q4, U6 | ✅ | eindeutige Titel, Abgleich Sitemap ↔ Seiten |
| hreflang, strukturierte Daten | U4, Q5 | 🟡 | hreflang entfällt (eine Sprache); JSON-LD nur auf gültiges JSON geprüft, nicht gegen schema.org |
| Redirects ohne Ketten/Schleifen, Ziele existieren | U7 | ✅ | 67 Regeln, .htaccess deckungsgleich |
| Automatische Barrierefreiheitsprüfung A/AA | Q6 | ❌ | dokumentierte Abweichung (kein axe/pa11y); Ersatz: ARIA-Regeln in html-validate |
| Budgets | Q8 | ✅ | CSS 90, JS 30, Bilder 2500, HTML 150 KB je Seite |
| Bilder mit Maßen, Alt, Varianten | Q9 | ✅ | eleventy-img 480/960/1600 + WebP |
| Module aktiv und deaktiviert grün, Assets nur wo genutzt | M4, M5, M9 | ✅ | Build mit MODULES_OFF=contact-form im check |
| Secret-Scan und Lückenprüfung | S1, S5 | ✅ | eigener Scan + `npm audit --omit=dev` |

## Vor dem ersten Produktions-Release
| Prüfpunkt | Regeln | Stand | Nachweis / Lücke |
|---|---|---|---|
| Rollback durchgespielt | R8 | ⏳ | erst mit Transportweg |
| Adapter: nur eigene Dateien, Sperre, Serveridentität | R10 | ⏳ | Adapter erzeugt nur .htaccess; Transport fehlt |
| Jede alte URL hat ein Ziel | U8 | ✅ | tools/url-map.json + redirects.json |
| Keine Weiterleitung nach Browsersprache | U5 | ✅ | nicht vorhanden |
| Keine Drittanbieter-Ressourcen ohne Einwilligung | S3 | ✅ | Stichprobe 9 Vorlagentypen: 0 fremde Hosts |
| Inhalte und Navigation ohne JavaScript | A8 | 🟡 | alle Inhalte sichtbar; auf dem Handy ist das Menü wie im Entwurf nur per JS aufklappbar (Fußbereich-Links gehen) |
| Tastatur und sichtbarer Fokus | Q6 | 🟡 | Stichprobe Startseite ok (Skip-Link, Fokusrahmen); je Vorlagentyp noch von Hand prüfen |
| Core Web Vitals | Q7 | ⏳ | Labortest steht aus |
| Module ohne eigenes Aussehen | M6, M7 | ✅ | Formular nutzt Design-CSS, config ohne Gestaltungswerte |
| Backend prüft Eingaben; Ausfall lässt Seite nutzbar | A7, S4 | ⏳ | kein Backend; ohne Endpunkt sendet das Formular nichts |
| Interne Verzeichnisse nicht erreichbar | S6 | 🟡 | `Options -Indexes` gesetzt; HTTP-Stichprobe erst auf dem Server |

## Bei jedem Release
Alle Punkte (R2–R4, R5–R7, R9, R11, R12, Q12, S2) ⏳: es gibt noch kein Release. Vorbereitet: Vorschau-Build immer `noindex` (Meta, robots.txt, X-Robots-Tag), Sicherheits- und Cache-Header in .htaccess.
