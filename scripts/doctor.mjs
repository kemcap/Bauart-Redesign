// npm run doctor (K5): Zustand des Projekts als Klartext.
import fs from "node:fs";
import path from "node:path";
import { overview, root } from "./lib-overview.mjs";

const o = overview();
const c = o.config;
const warn = [];
const line = (k, v) => console.log(`${k.padEnd(22)} ${v}`);

console.log(`${c.name}\n`);
line("Standard-Version", c.standardVersion);
line("Projekttyp", c.projectType);
line("Produktion", c.domains.production);
line("Vorschau", c.domains.preview || "– (nicht festgelegt)");
line("Sprachen", `${c.languages.available.join(", ")} (Standard: ${c.languages.default}, ohne Präfix)`);
line("Hosting-Adapter", c.hosting.adapter);
line("Module", o.modules.map((m) => `${m.name} (${m.active ? "aktiv" : "abgeschaltet"})`).join(", ") || "keine");
for (const [lang, list] of Object.entries(o.pages)) {
  const noindex = list.filter((p) => p.indexing === "noindex").length;
  line(`Seitenquellen ${lang}`, `${list.length} (davon noindex: ${noindex}); Ratgeber-Artikel: ${list.filter((p) => p.file.includes("/ratgeber/")).length}`);
}
line("Weiterleitungen", `${o.redirects.length} (301: ${o.redirects.filter((r) => r.status === 301).length}, 410: ${o.redirects.filter((r) => r.status === 410).length})`);
line("Node", `${o.node} (erwartet ${o.nvmrc})`);
line("AGENTS.md", `${o.agentsLines} Zeilen`);
line("Standard-Kopie", o.standardCopy ? "docs/standard/ vorhanden" : "FEHLT");

if (!o.node.startsWith(`v${o.nvmrc}`)) warn.push(`Node-Version weicht von .nvmrc ab`);
if (!fs.existsSync(path.join(root, "node_modules"))) warn.push("node_modules fehlt: npm ci ausführen");
if (o.agentsLines === 0 || o.agentsLines > 150) warn.push("AGENTS.md fehlt oder hat mehr als 150 Zeilen (K1)");
if (!o.standardCopy) warn.push("docs/standard/ fehlt (K4)");
if (!fs.existsSync(path.join(root, "docs/DECISIONS.md"))) warn.push("docs/DECISIONS.md fehlt (K3)");
const gi = fs.existsSync(path.join(root, ".gitignore")) ? fs.readFileSync(path.join(root, ".gitignore"), "utf8") : "";
if (!/^dist\/?$/m.test(gi)) warn.push("dist/ steht nicht in .gitignore (A4)");
const blockers = Object.values(o.pages).flat().filter((p) => p.releaseBlocker);
if (blockers.length) warn.push(`Release-Blocker: ${blockers.map((p) => p.permalink).join(", ")}`);
if (o.openQuestions.length) warn.push(`${o.openQuestions.length} offene Fragen in docs/OFFENE-FRAGEN.md`);

console.log(warn.length ? `\nHinweise:\n- ${warn.join("\n- ")}` : "\nKeine Hinweise.");
