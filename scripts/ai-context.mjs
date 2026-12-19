// npm run ai:context (K5): geheimnisfreie Zusammenfassung zum Einfügen in einen Web-Chat ohne Repo-Zugriff.
import fs from "node:fs";
import path from "node:path";
import { overview, root } from "./lib-overview.mjs";

const o = overview();
const c = o.config;
const agents = fs.readFileSync(path.join(root, "AGENTS.md"), "utf8");
const out = [
  `# KI-Kontext: ${c.name}`,
  `Erzeugt am ${new Date().toISOString().slice(0, 10)} aus den Quellen. Enthält keine Zugangsdaten.`,
  "",
  "## Projekt",
  `- Standard v${c.standardVersion}, Typ ${c.projectType}, Domain ${c.domains.production}`,
  `- Sprachen: ${c.languages.available.join(", ")}; Module: ${o.modules.map((m) => m.name).join(", ")}; Adapter: ${c.hosting.adapter}`,
  `- URL-Muster: ${Object.entries(c.urls).map(([k, v]) => `${k} ${v}`).join(", ")}`,
  `- Geschützte Pfade: ${c.protectedPaths.join(", ")}`,
  "",
  "## Seiten",
  ...Object.entries(o.pages).flatMap(([lang, list]) => list.map((p) => `- [${lang}] ${p.permalink || "(berechnet)"} – ${p.title || p.file}${p.indexing === "noindex" ? " (noindex)" : ""}`)),
  "",
  `## Weiterleitungen: ${o.redirects.length} Einträge in src/_data/redirects.json`,
  "",
  "## Offene Fragen",
  ...(o.openQuestions.length ? o.openQuestions : ["- keine"]),
  "",
  "## AGENTS.md",
  agents,
];
process.stdout.write(out.join("\n") + "\n");
