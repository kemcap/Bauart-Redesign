<?php
declare(strict_types=1);
// NUR auf dem Server, außerhalb aller öffentlichen Webordner, als config.php ablegen. Nie ins Repo.
// Werte mit [PLATZHALTER] kommen von BAUART bzw. aus den GitHub-Secrets.
return [
    'enabled' => false,
    'allowed_origins' => ['https://www.bauart-nrw.de'],
    // one.com: Postausgang send.one.com, Port 465 (SSL/TLS), Anmeldung mit vollem Postfachnamen.
    'smtp_host' => 'send.one.com',
    'smtp_port' => 465,
    'smtp_username' => '[PLATZHALTER: Absender-Postfach, z. B. formular@bauart-nrw.de]',
    'smtp_password' => '', // aus Secret CONTACT_SMTP_PASSWORD
    'recipient' => '[PLATZHALTER: Empfängeradresse für Anfragen]',
    'turnstile_required' => false,
    'turnstile_secret' => '', // aus Secret CONTACT_TURNSTILE_SECRET, erst mit Cloudflare
    'turnstile_hostnames' => ['www.bauart-nrw.de'],
    'rate_secret' => '', // 32 Zufallsbytes als Hex (64 Zeichen), nur auf dem Server
];
