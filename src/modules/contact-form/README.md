# Modul contact-form

**Zweck:** Anfrageformular im Kontaktbereich jeder Seite (Kundenwunsch aus dem Entwurf).

**Daten:** `config.json` mit `endpoint` (z. B. `"/api/contact.php"`) und optional `turnstileSitekey` (oder Umgebungsvariable `CONTACT_TURNSTILE_SITEKEY` beim Build). Solange `endpoint` `null` ist, sendet das Formular nichts; das Skript zeigt einen Hinweis und nennt E-Mail und Telefon (A7).

**Versand (wie CreAid-Media, Entscheidung in `docs/DECISIONS.md`):** Mit gesetztem `endpoint` schickt `form.js` die Felder als JSON an den gleichursprünglichen PHP-Endpunkt. Der Build legt dann `dist/api/contact.php` aus `backend/contact-public/contact.php` an; der Pfad zum privaten Ordner kommt aus `CONTACT_PRIVATE_DIR`. Die Anwendung (`backend/contact/`: Prüfung, Honeypot, Anfragen-Limit, Doppelsendeschutz, SMTP über PHPMailer) liegt außerhalb der Webordner und wird mit dem Workflow „Kontaktformular installieren“ hochgeladen. Erfolg meldet das Formular erst, wenn der Server die Mail angenommen hat.

**Leistungsliste:** `backend/contact/services.json` wird aus `src/_data/services.json` erzeugt (`node scripts/contact-services.mjs`); `scripts/check.mjs` meldet eine veraltete Liste.

**Tests:** `php backend/tests/contact-test.php` (Annahmelogik ohne echten Versand).

**Einbindung:** projektweit über `modules` in `site.config.json`, je Seite über `modules: ["contact-form"]` in den Seitendaten. Ohne Aktivierung erscheint nur der Kontaktbereich mit Telefon und E-Mail, ohne Formular und ohne Skript (M4).

**Prüfung:** `scripts/check.mjs` baut einmal mit und einmal ohne Modul und vergleicht (M9).
