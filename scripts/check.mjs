// Prüfungen nach dem Build (Q1–Q13). Läuft mit `npm run check` (baut vorher).
// Jeder Fehler wird gesammelt; am Ende Exit-Code 1, wenn etwas nicht stimmt.
import fs from "node:fs";
import path from "node:path";
import { execSync, spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist");
const config = JSON.parse(fs.readFileSync(path.join(root, "site.config.json"), "utf8"));
const redirects = JSON.parse(fs.readFileSync(path.join(root, "src/_data/redirects.json"), "utf8"));
const checks = config.checks;
const errors = [];
const notes = [];
const fail = (area, msg) => errors.push(`[${area}] ${msg}`);

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const urlOf = (f) => "/" + path.relative(dist, f).replace(/index\.html$/, "").replace(/\\/g, "/");
const resolve = (url) => {
  const clean = decodeURI(url.split("#")[0].split("?")[0]);
  const p = path.join(dist, clean);
  if (clean.endsWith("/")) return fs.existsSync(path.join(p, "index.html")) ? path.join(p, "index.html") : null;
  return fs.existsSync(p) ? p : null;
};
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

// ---------- Q2 HTML-Validierung ----------
if (checks.htmlValidate) {
  const r = spawnSync("npx", ["html-validate", "dist/**/*.html"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) fail("html", (r.stdout + r.stderr).trim().split("\n").slice(0, 20).join("\n"));
}

// ---------- Seiten: Struktur, SEO, Links, Bilder, Budgets ----------
const titles = new Map();
const pages = new Map(htmlFiles.map((f) => [urlOf(f), fs.readFileSync(f, "utf8")]));
const ids = new Map([...pages].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const indexable = new Set();
for (const [url, html] of pages) {
  const where = url;
  if (!/<html lang="[a-z]{2}"/.test(html)) fail("struktur", `${where}: <html lang> fehlt`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail("struktur", `${where}: ${h1} × <h1> statt genau 1`);
  // Platzhalter in eckigen Klammern (z. B. Impressum/Datenschutz): in der Vorschau Hinweis, im Produktions-Build Fehler.
  const ph = (html.replace(/data-ga="[^"]*"/g, "").match(/\[PLATZHALTER[^\]]*\]|⟦FEHLT[^⟧]*⟧/g) || []).length;
  if (ph) {
    if (process.env.SITE_ENV === "production") fail("inhalt", `${where}: ${ph} offene [PLATZHALTER] – vor dem Livegang ausfüllen`);
    else notes.push(`${where}: ${ph} offene [PLATZHALTER] (blockiert den Produktions-Build)`);
  }
  const indexing = (html.match(/data-indexing="(\w+)"/) || [])[1];
  if (indexing === "index") indexable.add(url);

  if (checks.seo) {
    // Eigene absolute Adressen in strukturierten Daten und Social-Vorschau müssen existieren (z. B. Logo, Bilder).
    const own = config.domains.production.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const meta = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(" ") + " " + [...html.matchAll(/<meta property="og:image" content="([^"]*)"/g)].map((m) => m[1]).join(" ");
    for (const m of meta.matchAll(new RegExp(`${own}(/[^"#?\\s]*)`, "g"))) if (!resolve(m[1])) fail("seo", `${where}: ${m[1]} in strukturierten Daten/og:image existiert nicht`);
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
    if (!title) fail("seo", `${where}: <title> fehlt`);
    else if (titles.has(title)) fail("seo", `${where}: Titel doppelt mit ${titles.get(title)}`);
    else titles.set(title, where);
    if (!desc || desc.length < 30) fail("seo", `${where}: Beschreibung fehlt oder zu kurz`);
    if (url !== "/404.html" && canonical !== new URL(url, config.domains.production).href) fail("seo", `${where}: canonical "${canonical}" passt nicht`);
    const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || "";
    if (process.env.SITE_ENV !== "production" && !robots.includes("noindex")) fail("seo", `${where}: Vorschau ohne noindex`);
    if (indexing === "noindex" && !robots.includes("noindex")) fail("seo", `${where}: noindex-Seite ohne robots-Meta`);
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(m[1]); } catch (e) { fail("seo", `${where}: JSON-LD ungültig (${e.message})`); }
    }
  }

  if (checks.links) {
    for (const m of html.matchAll(/<(a|link|script|img|source)\s[^>]*>/g)) {
      const tag = m[0];
      const refs = [attr(tag, "href"), attr(tag, "src"), ...(attr(tag, "srcset") || "").split(",").map((s) => s.trim().split(" ")[0])].filter(Boolean);
      for (const ref of refs) {
        if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
        if (ref.startsWith("#")) {
          if (ref.length > 1 && !ids.get(url).has(decodeURIComponent(ref.slice(1)))) fail("links", `${where}: Anker ${ref} fehlt`);
          continue;
        }
        if (!ref.startsWith("/")) { fail("links", `${where}: relativer Pfad ${ref} (nur wurzelrelativ erlaubt)`); continue; }
        const target = resolve(ref);
        if (!target) { fail("links", `${where}: ${ref} führt ins Leere`); continue; }
        const hash = ref.split("#")[1];
        if (hash && target.endsWith(".html")) {
          const tu = urlOf(target);
          if (!ids.get(tu)?.has(hash)) fail("links", `${where}: Anker ${ref} fehlt auf Zielseite`);
        }
      }
    }
  }

  if (checks.images) {
    for (const m of html.matchAll(/<img\s[^>]*>/g)) {
      const tag = m[0];
      if (attr(tag, "alt") === undefined) fail("bilder", `${where}: <img> ohne alt (${attr(tag, "src")})`);
      if (!tag.includes("eleventy:ignore") && (!attr(tag, "width") || !attr(tag, "height")) && !tag.includes('src=""'))
        if (!/dialog/.test(html.slice(Math.max(0, m.index - 200), m.index))) fail("bilder", `${where}: <img> ohne width/height (${attr(tag, "src")})`);
    }
  }

  if (checks.budgets) {
    const b = config.budgets;
    const kb = (f) => (f && fs.existsSync(f) ? fs.statSync(f).size / 1024 : 0);
    const local = (re) => [...html.matchAll(re)].map((m) => resolve(m[1])).filter(Boolean);
    const css = local(/<link rel="stylesheet" href="([^"]+)"/g).reduce((s, f) => s + kb(f), 0) + [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].reduce((s, m) => s + m[1].length / 1024, 0);
    const js = local(/<script src="([^"]+)"/g).reduce((s, f) => s + kb(f), 0) + [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].reduce((s, m) => s + m[1].length / 1024, 0);
    const img = [...html.matchAll(/<img\s[^>]*src="([^"]+)"/g)].map((m) => resolve(m[1])).reduce((s, f) => s + kb(f), 0);
    const size = Buffer.byteLength(html) / 1024;
    if (css > b.cssKbPerPage) fail("budget", `${where}: CSS ${css.toFixed(0)} KB > ${b.cssKbPerPage}`);
    if (js > b.jsKbPerPage) fail("budget", `${where}: JS ${js.toFixed(0)} KB > ${b.jsKbPerPage}`);
    if (img > b.imageKbPerPage) fail("budget", `${where}: Bilder ${img.toFixed(0)} KB > ${b.imageKbPerPage}`);
    if (size > b.htmlKbPerPage) fail("budget", `${where}: HTML ${size.toFixed(0)} KB > ${b.htmlKbPerPage}`);
  }
}

// ---------- Q10 Sitemap = alle indexierbaren Seiten ----------
if (checks.sitemap) {
  const xml = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
  const locs = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  for (const u of indexable) if (!locs.has(u)) fail("sitemap", `${u} fehlt in sitemap.xml`);
  for (const u of locs) if (!indexable.has(u)) fail("sitemap", `${u} steht in sitemap.xml, ist aber nicht indexierbar oder fehlt`);
}

// ---------- R5/R6 Weiterleitungen ----------
if (checks.redirects) {
  const seen = new Set();
  for (const r of redirects) {
    const key = r.from + (r.query ? `?${r.query}` : "") + (r.match === "prefix" ? "*" : "");
    if (seen.has(key)) fail("redirects", `doppelte Quelle ${key}`);
    seen.add(key);
    if (r.status === 410) continue;
    if (!resolve(r.to)) fail("redirects", `${key} → ${r.to}: Ziel existiert nicht`);
    if (!r.query && r.match !== "prefix" && resolve(r.from) && r.from !== r.to) fail("redirects", `${key}: Quelle ist zugleich eine Seite`);
    if (redirects.some((x) => !x.query && x.from === r.to)) fail("redirects", `${key} → ${r.to}: Kette`);
  }
  const ht = fs.readFileSync(path.join(dist, ".htaccess"), "utf8");
  const rules = (ht.match(/^RewriteRule \^(?!\(\.\*\))/gm) || []).length;
  const imageRedirects = JSON.parse(fs.readFileSync(path.join(root, "src/_data/image-redirects.json"), "utf8"));
  const expected = redirects.length + (ht.includes("^wp-content/") || imageRedirects.length === 0 ? imageRedirects.length : 0);
  if (rules !== expected) fail("redirects", `.htaccess hat ${rules} Regeln, erwartet ${expected} (redirects.json + Bilder)`);
  // Bild-Weiterleitungen: Ziel muss als Datei im Build liegen.
  for (const m of ht.matchAll(/^RewriteRule \^wp-content\S* (\S+) /gm)) {
    const target = m[1].replace(/^https?:\/\/[^/]+/, "");
    if (!fs.existsSync(path.join(dist, target))) fail("redirects", `Bild-Weiterleitung → ${target}: Datei fehlt`);
  }
}

// ---------- D1 Kontaktdaten nur in src/_data ----------
const org = JSON.parse(fs.readFileSync(path.join(root, "src/_data/organization.json"), "utf8"));
const literals = [org.phoneDisplay, org.phoneHref.replace("tel:", ""), org.email, org.street];
for (const f of walk(path.join(root, "src")).filter((f) => !f.includes(`${path.sep}_data${path.sep}`) && /\.(njk|md|html|js|json)$/.test(f))) {
  const s = fs.readFileSync(f, "utf8");
  for (const l of literals) if (s.includes(l)) fail("d1", `${path.relative(root, f)} enthält "${l}" – gehört nach src/_data/organization.json`);
}

// ---------- S3 Geheimnisse ----------
if (checks.secrets) {
  const tracked = execSync("git ls-files --cached --others --exclude-standard", { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  const res = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{8,}/i, /ftps?:\/\/[^\s/:]+:[^\s@]+@/i, /\bAKIA[0-9A-Z]{16}\b/, /\bghp_[A-Za-z0-9]{36}\b/];
  for (const f of tracked) {
    if (/\.(webp|png|jpe?g|gif|ico|woff2?)$/.test(f) || f === "package-lock.json") continue;
    const s = fs.readFileSync(path.join(root, f), "utf8").replace(/data:[a-z/+]+;base64,[A-Za-z0-9+/=]+/g, "");
    const m = res.map((re) => s.match(re)).find(Boolean);
    if (m) fail("geheimnis", `${f}: verdächtiger Treffer "${m[0].slice(0, 30)}…"`);
  }
  for (const f of [".env", ".env.local", "credentials.json"]) if (tracked.includes(f)) fail("geheimnis", `${f} darf nicht im Repo liegen`);
}

// ---------- M7 Module einzeln abschaltbar ----------
if (checks.modules) {
  for (const m of config.modules) {
    const out = path.join(root, ".cache", `off-${m}`);
    fs.rmSync(out, { recursive: true, force: true });
    const r = spawnSync("npx", ["@11ty/eleventy", "--quiet", `--output=${out}`], { cwd: root, encoding: "utf8", env: { ...process.env, MODULES_OFF: m } });
    if (r.status !== 0) { fail("module", `Build ohne "${m}" bricht ab: ${r.stderr.slice(0, 300)}`); continue; }
    const home = fs.readFileSync(path.join(out, "index.html"), "utf8");
    if (home.includes(`data-${m}`)) fail("module", `"${m}" ist trotz Abschaltung noch im HTML`);
    fs.rmSync(out, { recursive: true, force: true });
  }
}

// Einwilligungs-Modul: GA4-ID und Search-Console-Code müssen vor dem Livegang gesetzt sein.
if (config.modules.includes("consent")) {
  const cc = JSON.parse(fs.readFileSync(path.join(root, "src/modules/consent/config.json"), "utf8"));
  const bad = [!/^G-[A-Z0-9]+$/.test(cc.ga4Id) && "GA4-Mess-ID", /PLATZHALTER/.test(cc.searchConsoleToken) && "Search-Console-Code"].filter(Boolean);
  if (bad.length) {
    if (process.env.SITE_ENV === "production") fail("consent", `src/modules/consent/config.json: ${bad.join(", ")} fehlt`);
    else notes.push(`consent: ${bad.join(", ")} noch Platzhalter (blockiert den Produktions-Build)`);
  }
}

// ---------- S5 Abhängigkeiten ----------
if (checks.audit) {
  const r = spawnSync("npm", ["audit", "--audit-level=high", "--omit=dev"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) {
    if (/ENOTFOUND|ECONNREFUSED|network/i.test(r.stderr)) notes.push("npm audit: kein Netz, übersprungen");
    else fail("audit", r.stdout.split("\n").slice(-6).join(" "));
  }
}
// ---------- Kontaktformular: Leistungsliste des Servers passt zum Formular ----------
{
  const { contactServices, target } = await import("./contact-services.mjs");
  if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== contactServices())
    fail("kontakt", "backend/contact/services.json veraltet – node scripts/contact-services.mjs ausführen");
}
if (!checks.a11yAutomated) notes.push("Automatischer Barrierefreiheitstest (Q6) ist abgeschaltet – siehe docs/DECISIONS.md");

console.log(`Geprüft: ${pages.size} Seiten, ${redirects.length} Weiterleitungen, Umgebung ${process.env.SITE_ENV === "production" ? "production" : "preview"}.`);
for (const n of notes) console.log(`Hinweis: ${n}`);
if (errors.length) {
  console.error(`\n${errors.length} Fehler:\n` + errors.slice(0, 80).join("\n"));
  process.exit(1);
}
console.log("Alle Prüfungen bestanden.");
