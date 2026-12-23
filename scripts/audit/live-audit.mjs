// Live-Audit (docs/AUDIT-UIUX-LIVE.md): prüft alle Seiten der Sitemap auf Desktop und Handy.
// Aufruf: node scripts/audit/live-audit.mjs [https://www.bauart-nrw.de] [ausgabeordner]
// Braucht playwright und axe-core (installiert der Workflow außerhalb von package.json).
// Exit 1 bei Fehlern; Hinweise (z. B. Kontrast über Fotos, W1) blockieren nicht.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.env.AUDIT_DEPS || process.cwd(), "noop.js"));
const { chromium } = require("playwright");
const axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const ORIGIN = (process.argv[2] || "https://www.bauart-nrw.de").replace(/\/$/, "");
const OUT = process.argv[3] || "audit-out";
fs.mkdirSync(path.join(OUT, "shots"), { recursive: true });
const errors = [];
const notes = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Der Server bremst schnelle Abrufserien (429): langsam abfragen und bei 429 warten.
async function get(url, method = "GET") {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { method, redirect: "manual", headers: { "User-Agent": "BAUART-Audit/1.0" } }).catch((e) => ({ status: 0, error: e }));
    if (r.status !== 429 && r.status !== 0) return r;
    await sleep(3000 * (i + 1)); // 429 = Server bremst, 0 = Netzwerkfehler: erneut versuchen
  }
  return { status: "429/Netzwerkfehler nach 4 Versuchen" };
}

// ---------- 1. Kopfzeilen ----------
{
  const r = await get(`${ORIGIN}/?audit=${Date.now()}`);
  const csp = r.headers?.get("content-security-policy") || "";
  for (const src of ["googletagmanager.com", "google-analytics.com", "challenges.cloudflare.com"])
    if (!csp.includes(src)) errors.push(`[kopf] CSP ohne ${src} – GA bzw. Turnstile werden blockiert`);
  for (const h of ["strict-transport-security", "x-content-type-options", "referrer-policy"])
    if (!r.headers?.get(h)) errors.push(`[kopf] ${h} fehlt`);
}

// ---------- 2. Sitemap ----------
const sm = await (await get(`${ORIGIN}/sitemap.xml`)).text();
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const dup = locs.filter((u, i) => locs.indexOf(u) !== i);
if (dup.length) errors.push(`[sitemap] doppelt: ${[...new Set(dup)].join(", ")}`);
const pages = [...new Set(locs)].map((u) => u.replace("https://www.bauart-nrw.de", ORIGIN));
pages.push(`${ORIGIN}/impressum/`, `${ORIGIN}/datenschutzerklaerung/`);

// ---------- 3. Browser: axe, SEO, Layout, Konsole ----------
const browser = await chromium.launch();
const linkTargets = new Set();
const VPS = { desktop: { viewport: { width: 1366, height: 900 } }, handy: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const report = [];
for (const [vp, opt] of Object.entries(VPS)) {
  const ctx = await browser.newContext({ ...opt, bypassCSP: true, locale: "de-DE", reducedMotion: "reduce" });
  // Statistik nicht auslösen: Google-Anfragen im Test abbrechen.
  await ctx.route(/google-analytics|googletagmanager/, (r) => r.abort());
  for (const url of pages) {
    const p = await ctx.newPage();
    const where = `${vp} ${new URL(url).pathname}`;
    const consoleErr = [];
    p.on("pageerror", (e) => consoleErr.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/challenges\.cloudflare|Failed to load resource|%c/.test(m.text())) consoleErr.push(m.text()); });
    try {
      const res = await p.goto(url, { waitUntil: "networkidle", timeout: 60000 });
      if (res.status() !== 200) errors.push(`[status] ${where}: ${res.status()}`);
      await p.evaluate(() => document.querySelector("section.consent")?.remove());
      await p.addScriptTag({ content: axeSrc });
      const v = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } }))
        .violations.map((x) => `${x.id} (${x.impact}, ${x.nodes.length}×): ${x.nodes[0].target.join(" ")}`));
      v.forEach((x) => errors.push(`[a11y] ${where}: ${x}`));
      const m = await p.evaluate(() => {
        const q = (s) => document.querySelector(s);
        const links = [...document.querySelectorAll("a[href], img[src], source[srcset], link[rel=stylesheet], script[src]")]
          .flatMap((e) => e.tagName === "SOURCE" ? e.srcset.split(",").map((s) => s.trim().split(" ")[0]) : [e.href || e.src])
          .filter(Boolean);
        return {
          h1: document.querySelectorAll("h1").length, title: document.title, desc: q("meta[name=description]")?.content || "",
          canon: q("link[rel=canonical]")?.href, robots: q("meta[name=robots]")?.content || "",
          overflow: document.documentElement.scrollWidth - innerWidth, links,
        };
      });
      m.links.forEach((l) => { try { const u = new URL(l, url); if (u.origin === new URL(ORIGIN).origin) linkTargets.add(u.href.split("#")[0]); } catch {} });
      const indexable = !m.robots.includes("noindex");
      if (m.h1 !== 1) errors.push(`[seo] ${where}: ${m.h1} H1`);
      if (indexable && (m.title.length < 20 || m.title.length > 70)) errors.push(`[seo] ${where}: Title ${m.title.length} Zeichen`);
      if (indexable && (m.desc.length < 50 || m.desc.length > 170)) errors.push(`[seo] ${where}: Beschreibung ${m.desc.length} Zeichen`);
      if (indexable && m.canon !== url.replace(ORIGIN, "https://www.bauart-nrw.de")) errors.push(`[seo] ${where}: Canonical ${m.canon}`);
      if (m.overflow > 0) errors.push(`[layout] ${where}: ${m.overflow} px waagerecht zu breit`);
      consoleErr.slice(0, 3).forEach((c) => errors.push(`[konsole] ${where}: ${c.slice(0, 160)}`));
      const name = `${vp}${new URL(url).pathname.replace(/\//g, "_")}`.replace(/_$/, "") || vp;
      await p.screenshot({ path: path.join(OUT, "shots", `${name}.jpg`), type: "jpeg", quality: 60 });
      // W1: Brotkrumen und Unterzeile über Fotos (nur Hinweis): Hintergrund unter dem Text messen.
      const contrast = await p.evaluate(async () => {
        return [...document.querySelectorAll(".hero .crumbs, .page-hero .hero-copy > p")].filter((e) => e.textContent.trim()).map((e) => {
          const c = getComputedStyle(e).color.match(/[\d.]+/g).map(Number);
          return { sel: e.className || e.tagName, color: c.slice(0, 3), rect: e.getBoundingClientRect().toJSON() };
        });
      });
      if (contrast.length) await p.addStyleTag({ content: ".hero .crumbs, .hero .crumbs *, .page-hero .hero-copy > p { color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important }" });
      for (const c of contrast) {
        if (c.rect.width < 5 || c.rect.bottom > opt.viewport.height) continue;
        const buf = await p.screenshot({ clip: { x: c.rect.x, y: c.rect.y, width: c.rect.width, height: c.rect.height } });
        const med = await p.evaluate(async (b64) => {
          const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
          const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const x = cv.getContext("2d"); x.drawImage(img, 0, 0);
          const d = x.getImageData(0, 0, cv.width, cv.height).data; const L = [];
          for (let k = 0; k < d.length; k += 16) L.push([d[k], d[k + 1], d[k + 2]].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0));
          L.sort((a, b) => a - b); return L[Math.floor(L.length / 2)];
        }, buf.toString("base64"));
        const t = c.color.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (Math.max(t, med) + 0.05) / (Math.min(t, med) + 0.05);
        report.push({ where, sel: c.sel, ratio: +ratio.toFixed(2) });
        if (ratio < 4.5) notes.push(`[kontrast-foto] ${where} ${c.sel}: ${ratio.toFixed(2)} : 1`);
      }
    } catch (e) {
      errors.push(`[abbruch] ${where}: ${e.message.slice(0, 160)}`);
    }
    await p.close();
  }
  await ctx.close();
}
await browser.close();

// ---------- 4. Interne Links, Bilder, Skripte ----------
for (const u of linkTargets) {
  if (/\/api\//.test(u)) continue;
  const r = await get(u, "GET");
  if (![200, 301, 302].includes(r.status)) errors.push(`[link] ${u}: ${r.status}`);
  await sleep(120);
}
notes.push(`[link] ${linkTargets.size} interne Ziele geprüft`);

fs.writeFileSync(path.join(OUT, "kontrast-fotos.json"), JSON.stringify(report, null, 1));
const summary = `# Live-Audit ${new Date().toISOString()}\n\nSeiten: ${pages.length} × 2 Ansichten\n\n## Fehler (${errors.length})\n${errors.map((e) => `- ${e}`).join("\n") || "- keine"}\n\n## Hinweise (${notes.length})\n${notes.map((e) => `- ${e}`).join("\n")}\n`;
fs.writeFileSync(path.join(OUT, "bericht.md"), summary);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
console.log(summary);
process.exit(errors.length ? 1 : 0);
