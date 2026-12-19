# Modul contact-form

**Zweck:** Anfrageformular im Kontaktbereich jeder Seite (Kundenwunsch aus dem Entwurf).

**Daten:** `config.json` mit `endpoint`. Solange `endpoint` `null` ist, sendet das Formular nichts. Das Skript zeigt dann einen Hinweis und nennt E-Mail und Telefon (A7). Das Backend ist noch nicht entschieden, siehe `docs/DECISIONS.md`.

**Einbindung:** projektweit über `modules` in `site.config.json`, je Seite über `modules: ["contact-form"]` in den Seitendaten. Ohne Aktivierung erscheint nur der Kontaktbereich mit Telefon und E-Mail, ohne Formular und ohne Skript (M4).

**Prüfung:** `scripts/check.mjs` baut einmal mit und einmal ohne Modul und vergleicht (M9).
