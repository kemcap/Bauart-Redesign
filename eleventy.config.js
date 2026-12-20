// Kern (A5): Basislayout, SEO-Kopf, Sprachlogik, Routing, Schemas und Prüfungen.
// Gestaltung liegt in src/assets und src/_includes, Module in src/modules, der Hosting-Adapter in scripts/adapters.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import Image, { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { renderHtaccess } from "./scripts/adapters/apache-htaccess.mjs";

const root = path.dirname(new URL(import.meta.url).pathname);
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const config = readJson("site.config.json");

// ---------- Schemas (D3): ein Verstoß bricht den Build ab ----------
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
function validate(schema, data, label) {
  const ok = ajv.validate(schema, data);
  if (!ok) throw new Error(`Schemafehler in ${label}: ${ajv.errorsText(ajv.errors)}`);
}
validate(readJson("schemas/site.config.schema.json"), config, "site.config.json");
const dataSchemas = readJson("schemas/data.schemas.json");
for (const [file, def] of Object.entries({
  organization: "organization", navigation: "navigation", "ui.de": "ui", redirects: "redirects",
  services: "services", reviews: "reviews", gallery: "gallery",
})) {
  validate({ ...dataSchemas, $ref: `#/definitions/${def}` }, readJson(`src/_data/${file}.json`), `src/_data/${file}.json`);
}
const pageSchema = readJson("schemas/page.schema.json");
const moduleSchema = readJson("schemas/module.schema.json");

// Vorschau ist Standard und nie indexierbar; nur SITE_ENV=production erzeugt den Livestand.
const siteEnv = process.env.SITE_ENV === "production" ? "production" : "preview";
// Unterordner für die Vorschau auf dem Webspace (z. B. PATH_PREFIX=/redesign/); Standard ist die Wurzel.
const pathPrefix = process.env.PATH_PREFIX || "/";

// ---------- Module (M1–M5) ----------
const disabled = (process.env.MODULES_OFF || "").split(",").filter(Boolean);
const activeModules = config.modules.filter((m) => !disabled.includes(m));
const modules = {};
const moduleConfig = {};
for (const name of fs.readdirSync(path.join(root, "src/modules"))) {
  const manifest = readJson(`src/modules/${name}/module.json`);
  validate(moduleSchema, manifest, `src/modules/${name}/module.json`);
  modules[name] = manifest;
  const cfgPath = `src/modules/${name}/config.json`;
  const cfg = fs.existsSync(path.join(root, cfgPath)) ? readJson(cfgPath) : {};
  // Turnstile-Site-Key (öffentlich) kann aus der Repo-Variable CONTACT_TURNSTILE_SITEKEY kommen.
  const tsKey = (process.env.CONTACT_TURNSTILE_SITEKEY || "").trim();
  if (name === "contact-form" && tsKey) {
    if (!/^[0-9A-Za-z_-]{10,100}$/.test(tsKey)) throw new Error("CONTACT_TURNSTILE_SITEKEY hat kein gültiges Format.");
    cfg.turnstileSitekey = tsKey;
  }
  if (manifest.dataSchema) validate(manifest.dataSchema, cfg, cfgPath);
  moduleConfig[name] = cfg;
}

// ---------- Oberflächentexte (D5): fehlender Schlüssel bricht ab ----------
const ui = Object.fromEntries(config.languages.available.map((l) => [l, readJson(`src/_data/ui.${l}.json`)]));
function t(key, lang, vars = {}) {
  const dict = ui[lang || config.languages.default];
  if (!(key in dict)) throw new Error(`Fehlender Oberflächentext "${key}" für Sprache "${lang}"`);
  return dict[key].replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

// ---------- Assets mit Hash im Dateinamen (R9) ----------
function bundle(files) {
  return files.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
}
function hashed(name, ext, content) {
  const h = crypto.createHash("sha256").update(content).digest("hex").slice(0, 10);
  return { file: `/assets/${name}.${h}.${ext}`, content };
}
// Vorsichtiges CSS-Verkleinern ohne Zusatzpaket: Kommentare raus, Leerraum zusammenfassen; Zeichenketten bleiben unberührt.
function minifyCss(src) {
  return src.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((part, i) => {
    if (i % 2) return part;
    return part.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}");
  }).join("").trim();
}
function buildAssets() {
  const css = hashed("site", "css", minifyCss(bundle(["src/assets/css/design.css", "src/assets/css/site.css", "src/assets/css/content.css"])));
  const js = hashed("site", "js", bundle(["src/assets/js/site.js"]));
  const moduleJs = {};
  for (const name of activeModules) {
    for (const f of modules[name].assets.js || []) {
      moduleJs[name] = hashed(`${name}`, "js", fs.readFileSync(path.join(root, "src/modules", name, f), "utf8"));
    }
  }
  return { css, js, moduleJs };
}

const slugify = (s) =>
  String(s).replace(/²/g, "2").replace(/ß/g, "ss").replace(/ä/gi, "ae").replace(/ö/gi, "oe").replace(/ü/gi, "ue")
    .normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Themenseiten erst ab 3 Beiträgen indexieren; das Sammelthema „Ratgeber“ nie (gleiche Regel in ratgeber-thema.njk).
const topicIndexable = (t) => !t || (t.count >= 3 && t.slug !== "ratgeber");

export default function (eleventyConfig) {
  const assets = buildAssets();
  eleventyConfig.addGlobalData("site", config);
  eleventyConfig.addGlobalData("assets", assets);
  eleventyConfig.addGlobalData("activeModules", activeModules);
  eleventyConfig.addGlobalData("moduleManifests", modules);
  eleventyConfig.addGlobalData("moduleConfig", moduleConfig);
  eleventyConfig.addGlobalData("buildTime", new Date().toISOString());
  eleventyConfig.addGlobalData("siteEnv", siteEnv);

  eleventyConfig.on("eleventy.after", async ({ dir, directories }) => {
    // Tatsächliches Ausgabeziel inkl. --output (dir.output bleibt "dist"). Sonst überschreiben die
    // Prüf-Builds ohne Modul (check.mjs, M7) dist/.htaccess – so fehlte GA in der Live-CSP.
    const out = directories?.output || dir.output;
    fs.mkdirSync(path.join(out, "assets"), { recursive: true });
    for (const a of [assets.css, assets.js, ...Object.values(assets.moduleJs)]) {
      fs.writeFileSync(path.join(out, a.file), a.content);
    }
    // Kontaktformular: öffentlicher PHP-Einstieg nur, wenn ein Endpunkt gesetzt ist. Der private Ordner
    // (config.php, vendor/) liegt außerhalb des Webordners; sein Pfad kommt aus CONTACT_PRIVATE_DIR.
    const cf = moduleConfig["contact-form"];
    if (activeModules.includes("contact-form") && cf.endpoint) {
      const privateDir = process.env.CONTACT_PRIVATE_DIR || "__PRIVATE_DIR__";
      if (!/^[\w./-]+$/.test(privateDir)) throw new Error("CONTACT_PRIVATE_DIR enthält unzulässige Zeichen");
      const php = fs.readFileSync(path.join(root, "backend/contact-public/contact.php"), "utf8").replace("'__PRIVATE_DIR__'", `'${privateDir}'`);
      fs.mkdirSync(path.join(out, path.dirname(cf.endpoint)), { recursive: true });
      fs.writeFileSync(path.join(out, cf.endpoint), php);
    }
    // Inline-Skripte der übernommenen Gutenberg-Module: als SHA-256 in die CSP, statt 'unsafe-inline' für alle Skripte.
    const scriptHashes = new Set();
    const walkHtml = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walkHtml(p); else if (p.endsWith(".html")) for (const m of fs.readFileSync(p, "utf8").matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].trim()) scriptHashes.add(`'sha256-${crypto.createHash("sha256").update(m[1]).digest("base64")}'`); } };
    walkHtml(out);
    // Alte WordPress-Bildadressen (Kemal 20.12.): 301 auf die größte Variante desselben Bildes im neuen Build.
    const imageRedirects = [];
    for (const r of readJson("src/_data/image-redirects.json")) {
      const imgOpts = { outputDir: path.join(out, "img"), urlPath: "/img/" };
      const meta = await Image(path.join(root, r.source), { ...imgOpts, statsOnly: true, formats: ["webp", "jpeg", "auto"], widths: [480, 800, 1200, 1600, "auto"] });
      const ext = path.extname(r.from).slice(1).toLowerCase();
      const fmt = ext === "webp" ? "webp" : ext === "png" && meta.png ? "png" : meta.jpeg ? "jpeg" : Object.keys(meta)[0];
      const best = meta[fmt].filter((v) => v.width <= 1600).at(-1) || meta[fmt][0];
      // Der Dateiname hängt nur vom Bildinhalt ab: nur die eine Zielvariante erzeugen (falls sie noch fehlt).
      if (!fs.existsSync(path.join(out, best.url))) await Image(path.join(root, r.source), { ...imgOpts, formats: [fmt === "png" ? "png" : fmt], widths: [best.width] });
      imageRedirects.push({ from: r.from, to: best.url, status: 301 });
    }
    const adapters = { "apache-htaccess": () => fs.writeFileSync(path.join(out, ".htaccess"), renderHtaccess({ redirects: [...readJson("src/_data/redirects.json"), ...imageRedirects], siteEnv, pathPrefix, analytics: activeModules.includes("consent") && siteEnv === "production", turnstile: activeModules.includes("contact-form") && Boolean(moduleConfig["contact-form"].turnstileSitekey), scriptHashes: [...scriptHashes].sort() })) };
    adapters[config.hosting.adapter]();
  });
  eleventyConfig.addWatchTarget("src/assets/");
  eleventyConfig.addWatchTarget("src/modules/");

  eleventyConfig.ignores.add("src/modules/**");
  eleventyConfig.ignores.add("src/assets/**");
  eleventyConfig.addPassthroughCopy({ public: "/" });
  // Platzhalter des Galerie-Dialogs (wird per JS durch das angeklickte Bild ersetzt)
  eleventyConfig.addPassthroughCopy({ "src/assets/images/design/room.webp": "/assets/images/design/room.webp" });

  // ---------- Seitenvertrag (D2) prüfen ----------
  eleventyConfig.addGlobalData("eleventyComputed", {
    _contract: (data) => {
      if (data.page?.outputPath === false || !data.page?.outputFileExtension) return true;
      if (data.page.outputFileExtension !== "html" || data.contract === false) return true;
      const subject = {
        title: data.title, description: data.description, lang: data.lang, translationKey: data.translationKey,
        permalink: typeof data.permalink === "string" ? data.permalink : data.page.url, indexing: data.indexing, ...(data.date && typeof data.date === "string" ? { date: data.date } : {}),
        ...(data.updated ? { updated: data.updated } : {}), ...(data.image ? { image: data.image } : {}),
        ...(data.modules ? { modules: data.modules } : {}),
      };
      if (subject.title === undefined || !subject.permalink) return true; // Datenkaskade noch nicht vollständig (erster Durchlauf)
      validate(pageSchema, subject, data.page.inputPath);
      for (const m of data.modules || []) {
        if (!modules[m]) throw new Error(`${data.page.inputPath}: unbekanntes Modul "${m}"`);
      }
      return true;
    },
  });

  // ---------- Filter ----------
  eleventyConfig.addFilter("t", function (key, vars) {
    const lang = this.ctx?.lang || this.context?.ctx?.lang || config.languages.default;
    return t(key, lang, vars || {});
  });
  eleventyConfig.addFilter("slugify", slugify);
  eleventyConfig.addFilter("topicIndexable", topicIndexable);
  eleventyConfig.addFilter("absoluteUrl", (url) => new URL(url, config.domains.production).href);
  // Strukturierte Daten: Brotkrumen aus den Seitendaten (Sprungmarken wie /#d1-leistungen werden ausgelassen).
  eleventyConfig.addFilter("breadcrumbLd", (crumbs, canonical, homeLabel, pageName) => {
    const abs = (u) => new URL(u, config.domains.production).href;
    const items = [{ name: homeLabel, item: abs("/") }];
    (crumbs || []).forEach((c, i, all) => {
      if (!c.label) return;
      if (c.href && c.href.includes("#")) return;
      items.push({ name: c.label, item: c.href ? abs(c.href) : canonical });
    });
    if (items[items.length - 1].item !== canonical && pageName) items.push({ name: pageName, item: canonical });
    return { "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.item })) };
  });
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("dateDe", function (iso) {
    const months = t("date.months", "de").split("|");
    const [y, m, d] = String(iso).slice(0, 10).split("-");
    return `${Number(d)}. ${months[Number(m) - 1]} ${y}`;
  });
  eleventyConfig.addFilter("rfc822", (iso) => new Date(`${String(iso).slice(0, 10)}T08:00:00Z`).toUTCString());
  eleventyConfig.addFilter("moduleActive", function (name, pageModules) {
    return activeModules.includes(name) && (pageModules || []).includes(name);
  });
  // Passende Beiträge: nach Überschneidung sortiert (gemeinsame Kategorien zählen doppelt, gemeinsame Schlagwörter einfach),
  // bei Gleichstand neuere zuerst. Mit fill werden fehlende Plätze mit den neuesten übrigen Artikeln aufgefüllt.
  eleventyConfig.addFilter("postsByTopics", (posts, topics, exclude, limit = 3, tags = [], fill = false) => {
    const score = (p) => 2 * (p.data.categories || []).filter((c) => topics.includes(c)).length
      + (p.data.tags || []).filter((t) => (tags || []).includes(t)).length;
    return (posts || []).filter((p) => p.url !== exclude)
      .map((p) => ({ p, s: score(p) })).filter((x) => fill || x.s > 0)
      .sort((a, b) => b.s - a.s || b.p.date - a.p.date).slice(0, limit).map((x) => x.p);
  });
  // Beiträge zu einer Leistungsseite: Leistungsbegriff im Titel zählt am stärksten (interne Verlinkung, SEO-Audit 2),
  // danach gemeinsame Themen; bei Gleichstand der neuere Beitrag.
  eleventyConfig.addFilter("postsForService", (posts, svc, exclude, limit = 3) => {
    const words = (svc && svc.titleWords || []).map((w) => w.toLowerCase());
    const score = (p) => {
      const t = String(p.data.heading || p.data.title || "").toLowerCase();
      return (words.some((w) => t.includes(w)) ? 3 : 0) + (p.data.categories || []).filter((c) => (svc.topics || []).includes(c)).length;
    };
    return (posts || []).filter((p) => p.url !== exclude).map((p) => ({ p, s: score(p) })).filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || b.p.date - a.p.date).slice(0, limit).map((x) => x.p);
  });
  eleventyConfig.addFilter("postsInTopic", (posts, name) => (posts || []).filter((p) => (p.data.categories || []).includes(name)));
  // Teilt gerendertes HTML an <h2> in Abschnitte; ein kursiver Absatz direkt davor ist die Dachzeile.
  eleventyConfig.addFilter("sections", (html) => {
    const parts = String(html).split(/(?=(?:<p><em>[^<]*<\/em><\/p>\s*)?<h2[ >])/);
    // Eine allein stehende Dachzeile entsteht, wenn der Split auch direkt vor <h2> greift: an den nächsten Teil hängen.
    for (let i = parts.length - 2; i >= 0; i--) {
      if (/^\s*<p><em>[^<]*<\/em><\/p>\s*$/.test(parts[i])) { parts[i + 1] = parts[i].trim() + parts[i + 1]; parts.splice(i, 1); }
    }
    return parts.map((chunk) => {
      const kicker = (chunk.match(/^<p><em>([^<]*)<\/em><\/p>\s*/) || [])[1] || "";
      let rest = chunk.replace(/^<p><em>[^<]*<\/em><\/p>\s*/, "");
      const heading = (rest.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || "";
      rest = rest.replace(/^<h2[^>]*>[\s\S]*?<\/h2>/, "");
      const imgs = [...rest.matchAll(/<p>\s*(<img [^>]*>)\s*<\/p>|(<img [^>]*>)/g)].map((m) => m[1] || m[2]);
      rest = rest.replace(/<p>\s*<img [^>]*>\s*<\/p>|<img [^>]*>/g, "");
      return { kicker, heading, body: rest.trim(), image: imgs[0] || "", hasSteps: /<h3[ >]/.test(rest) };
    }).filter((s) => s.heading || s.body || s.image);
  });
  // Passende Leistung zu einem Beitrag: die spezifischste Kategorie gewinnt (die mit den wenigsten Beiträgen),
  // damit Sammelthemen wie „Innenausbau“ nicht vor „Putzarbeiten“ greifen.
  // Vorrang hat ein Leistungsbegriff im Titel (titleWords in services.json).
  eleventyConfig.addFilter("serviceForTopics", (services, cats, posts, title) => {
    const t = String(title || "").toLowerCase();
    const byTitle = (services || []).find((x) => (x.titleWords || []).some((w) => t.includes(w.toLowerCase())));
    if (byTitle) return byTitle;
    const freq = (c) => (posts || []).filter((p) => (p.data.categories || []).includes(c)).length || 1;
    const ranked = [...(cats || [])].map((c, i) => ({ c, f: freq(c), i })).sort((a, b) => a.f - b.f || a.i - b.i);
    for (const { c } of ranked) { const s = (services || []).find((x) => x.topics.includes(c)); if (s) return s; }
    return undefined;
  });
  eleventyConfig.addFilter("serviceByKey", (services, key) => (services || []).find((s) => s.key === key));
  eleventyConfig.addFilter("year", (iso) => String(iso).slice(0, 4));
  eleventyConfig.addFilter("pluck", (arr, key) => (arr || []).map((x) => x[key]));
  eleventyConfig.addFilter("jsonld", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("plain", (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());

  // og:image als 1200 px JPEG aus der Quelldatei
  eleventyConfig.addAsyncFilter("ogImage", async (src) => {
    if (!src) return "";
    const meta = await Image(path.join(root, "src", src), {
      widths: [1200], formats: ["jpeg"], outputDir: path.join(root, "dist/img/og"), urlPath: "/img/og/",
    });
    return meta.jpeg[0].url;
  });

  // ---------- Collections (D4, D7) ----------
  const postGlob = "src/content/de/ratgeber/*.html";
  eleventyConfig.addCollection("posts", (api) => api.getFilteredByGlob(postGlob).sort((a, b) => (a.data.date < b.data.date ? 1 : -1)));
  eleventyConfig.addCollection("servicePages", (api) =>
    api.getFilteredByGlob("src/content/de/leistungen/*.md").sort((a, b) => a.data.order - b.data.order));
  eleventyConfig.addCollection("topics", (api) => {
    const map = new Map();
    for (const p of api.getFilteredByGlob(postGlob)) {
      for (const c of p.data.categories || []) {
        const slug = slugify(c);
        if (!map.has(slug)) map.set(slug, { name: c, slug, url: config.urls.topic.replace("{slug}", slug), count: 0 });
        map.get(slug).count++;
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "de"));
  });
  eleventyConfig.addCollection("indexable", (api) =>
    api.getAll().filter((p) => p.data.indexing === "index" && p.outputPath && p.outputPath.endsWith(".html")));

  // ---------- Bilder (Q9): Maße, moderne Formate und Varianten aus einer Quelle ----------
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    // WebP zuerst, JPEG als Rückfall für ältere Browser; Bilder mit Transparenz behalten ihr PNG ("auto").
    formats: ["webp", "jpeg", "auto"],
    widths: [480, 800, 1200, 1600, "auto"],
    failOnError: true,
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async", sizes: "(max-width: 900px) 100vw, 60vw" },
      pictureAttributes: {},
    },
  });

  // Modul-Vorlagen liegen beim Modul (M1) und werden als "modules/<name>/..." eingebunden.
  eleventyConfig.amendLibrary("njk", (env) => {
    for (const loader of env.loaders) if (loader.searchPaths) loader.searchPaths.push(path.join(root, "src"));
  });
  // Artikeleigene <style>-Blöcke (Gutenberg-Module) in den <head> verschieben: gleiche Wirkung, gültiges HTML.
  eleventyConfig.addTransform("hoist-styles", function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) return html;
    const bodyStart = html.indexOf("<body");
    if (bodyStart < 0) return html;
    const styles = [];
    const body = html.slice(bodyStart).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, (m) => { styles.push(m); return ""; });
    if (!styles.length) return html;
    return html.slice(0, bodyStart).replace("</head>", `${styles.join("\n")}\n</head>`) + body;
  });
  eleventyConfig.setLibrary("md", eleventyConfig.markdownLibrary);
  eleventyConfig.amendLibrary("md", (md) => md.set({ html: true, typographer: false }));

  return {
    pathPrefix,
    dir: { input: "src", includes: "_includes", data: "_data", output: "dist" },
    templateFormats: ["njk", "md", "html", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
