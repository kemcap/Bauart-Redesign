// Hosting-Adapter "apache-htaccess" (R10): übersetzt nur Weiterleitungen, Kopfzeilen und
// Cache-Regeln in das Format des Servers. Kein Transport, keine Zugangsdaten.
const ORIGIN = "https://www.bauart-nrw.de";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function renderHtaccess({ redirects, siteEnv, pathPrefix = "/", analytics = false, turnstile = false, scriptHashes = [] }) {
  // Mit aktivem Einwilligungs-Modul (consent) darf der Browser Google Analytics erst nach Opt-in nachladen.
  // Quellen laut Google-Anleitung für GA4 mit Content-Security-Policy.
  const gaScript = analytics ? " https://*.googletagmanager.com" : "";
  const gaConnect = analytics ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" : "";
  const gaImg = analytics ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";
  // Optionale Bot-Prüfung des Kontaktformulars (Cloudflare Turnstile): Skript und Rahmen.
  const tsScript = turnstile ? " https://challenges.cloudflare.com" : "";
  const tsFrame = turnstile ? "; frame-src https://challenges.cloudflare.com" : "";
  const inline = scriptHashes.length ? ` ${scriptHashes.join(" ")}` : "";
  // In einem Unterordner (Vorschau) gelten die Weiterleitungen der Live-Seite nicht.
  const inSubfolder = pathPrefix !== "/";
  const lines = [
    "# Automatisch erzeugt aus src/_data/redirects.json – nicht von Hand ändern.",
    "Options -Indexes",
    "# Versteckte Dateien (z. B. .deploy-manifest.json) nicht ausliefern",
    '<FilesMatch "^\\.">',
    "Require all denied",
    "</FilesMatch>",
    "DirectoryIndex index.html",
    `ErrorDocument 404 ${pathPrefix}404.html`,
    "AddDefaultCharset utf-8",
    "",
    "<IfModule mod_rewrite.c>",
    "RewriteEngine On",
  ];
  if (siteEnv === "production" && !inSubfolder) lines.push("# Geschütztes WordPress-Archiv (Livegang 19.12.2026)", "RewriteCond %{REQUEST_URI} ^/alt(?:/|$) [NC]", "RewriteRule ^(.*)$ - [F,L]");
  for (const r of inSubfolder ? [] : redirects) {
    const from = r.from.replace(/^\//, "");
    // match "prefix": alles unterhalb des Pfads (z. B. alte Schlagwort-Seiten /tag/…).
    // Exakte Pfade mit Schrägstrich am Ende greifen auch ohne ihn (/feed und /feed/).
    const pattern = r.match === "prefix" ? `^${esc(from)}` : from.endsWith("/") ? `^${esc(from.slice(0, -1))}/?$` : `^${esc(from)}$`;
    const flag = r.status === 410 ? "G" : `R=${r.status}`;
    if (r.query) lines.push(`RewriteCond %{QUERY_STRING} (^|&)${esc(r.query)}(&|$)`);
    // Live: Ziel absolut, damit alte http-/ohne-www-Adressen mit einem einzigen Sprung ankommen.
    const origin = siteEnv === "production" ? ORIGIN : "";
    const target = r.status === 410 ? "-" : `${origin}${r.to}${r.query ? "?" : ""}`;
    lines.push(`RewriteRule ${pattern} ${target} [${flag},L]`);
  }
  if (siteEnv === "production") {
    lines.push(
      "# HTTPS und www erzwingen (nach den Weiterleitungen, damit alte Adressen nur einen Sprung brauchen)",
      "RewriteCond %{HTTPS} !=on [OR]",
      "RewriteCond %{HTTP_HOST} !^www\\. [NC]",
      `RewriteRule ^(.*)$ ${ORIGIN}/$1 [R=301,L]`,
    );
  }
  lines.push("</IfModule>", "");
  lines.push(
    "<IfModule mod_headers.c>",
    'Header always set Strict-Transport-Security "max-age=31536000"',
    'Header always set X-Content-Type-Options "nosniff"',
    'Header always set Referrer-Policy "strict-origin-when-cross-origin"',
    'Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()"',
    'Header always set X-Frame-Options "SAMEORIGIN"',
    'Header always set Cross-Origin-Opener-Policy "same-origin"',
    // Skripte: nur eigene Dateien plus die Hashes der Inline-Skripte aus den Gutenberg-Modulen der Ratgeber-Artikel.
    // Stile: 'unsafe-inline' bleibt nötig wegen style-Attributen im übernommenen Gutenberg-HTML (docs/DECISIONS.md).
    `Header always set Content-Security-Policy "default-src 'self'; img-src 'self' data:${gaImg}; style-src 'self' 'unsafe-inline'; script-src 'self'${inline}${gaScript}${tsScript}; connect-src 'self'${gaConnect}${tsFrame}; form-action 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'${siteEnv === "production" ? "; upgrade-insecure-requests" : ""}"`,
  );
  if (siteEnv !== "production") lines.push('Header always set X-Robots-Tag "noindex, nofollow"');
  else if (!inSubfolder) lines.push('Header always set X-Robots-Tag "noindex, nofollow, noarchive" "expr=%{REQUEST_URI} =~ m#^/alt(?:/|$)#"');
  lines.push(
    '<FilesMatch "\\.(html|xml|txt)$">',
    'Header set Cache-Control "no-cache"',
    "</FilesMatch>",
    "</IfModule>",
    "",
    "<IfModule mod_expires.c>",
    "ExpiresActive On",
    '<FilesMatch "\\.[0-9a-f]{10}\\.(css|js)$">',
    'Header set Cache-Control "public, max-age=31536000, immutable"',
    "</FilesMatch>",
    'ExpiresByType image/webp "access plus 30 days"',
    'ExpiresByType image/jpeg "access plus 30 days"',
    'ExpiresByType image/png "access plus 30 days"',
    "</IfModule>",
    "",
  );
  return lines.join("\n");
}
