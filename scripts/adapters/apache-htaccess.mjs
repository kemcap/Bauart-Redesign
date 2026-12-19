// Hosting-Adapter "apache-htaccess" (R10): übersetzt nur Weiterleitungen, Kopfzeilen und
// Cache-Regeln in das Format des Servers. Kein Transport, keine Zugangsdaten.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function renderHtaccess({ redirects, siteEnv, pathPrefix = "/" }) {
  // In einem Unterordner (Vorschau) gelten die Weiterleitungen der Live-Seite nicht.
  const inSubfolder = pathPrefix !== "/";
  const lines = [
    "# Automatisch erzeugt aus src/_data/redirects.json – nicht von Hand ändern.",
    "Options -Indexes",
    "DirectoryIndex index.html",
    `ErrorDocument 404 ${pathPrefix}404.html`,
    "AddDefaultCharset utf-8",
    "",
    "<IfModule mod_rewrite.c>",
    "RewriteEngine On",
  ];
  if (siteEnv === "production") {
    lines.push(
      "# HTTPS und www erzwingen",
      "RewriteCond %{HTTPS} !=on [OR]",
      "RewriteCond %{HTTP_HOST} !^www\\. [NC]",
      "RewriteRule ^(.*)$ https://www.bauart-nrw.de/$1 [R=301,L]",
    );
  }
  for (const r of inSubfolder ? [] : redirects) {
    const from = r.from.replace(/^\//, "");
    const pattern = `^${esc(from)}$`;
    const flag = r.status === 410 ? "G" : `R=${r.status}`;
    if (r.query) lines.push(`RewriteCond %{QUERY_STRING} (^|&)${esc(r.query)}(&|$)`);
    const target = r.status === 410 ? "-" : `${r.to}${r.query ? "?" : ""}`;
    lines.push(`RewriteRule ${pattern} ${target} [${flag},L]`);
  }
  lines.push("</IfModule>", "");
  lines.push(
    "<IfModule mod_headers.c>",
    'Header always set Strict-Transport-Security "max-age=31536000"',
    'Header always set X-Content-Type-Options "nosniff"',
    'Header always set Referrer-Policy "strict-origin-when-cross-origin"',
    'Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), interest-cohort=()"',
    // 'unsafe-inline' wegen der übernommenen Gutenberg-Module in den Ratgeber-Artikeln (docs/DECISIONS.md)
    "Header always set Content-Security-Policy \"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'\"",
  );
  if (siteEnv !== "production") lines.push('Header always set X-Robots-Tag "noindex, nofollow"');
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
