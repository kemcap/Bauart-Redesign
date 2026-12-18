// Gemeinsame Übersicht für doctor und ai:context (K5): wird aus den Quellen erzeugt, nie von Hand gepflegt.
import fs from "node:fs";
import path from "node:path";

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

function frontmatter(file) {
  const m = fs.readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/);
  const get = (k) => ((m?.[1] || "").match(new RegExp(`^${k}:\\s*"?([^"\\n]*)"?`, "m")) || [])[1];
  return { title: get("title"), permalink: get("permalink"), indexing: get("indexing"), releaseBlocker: get("releaseBlocker") };
}

export function overview() {
  const config = JSON.parse(read("site.config.json"));
  const disabled = (process.env.MODULES_OFF || "").split(",").filter(Boolean);
  const pages = {};
  for (const lang of config.languages.available) {
    const dir = path.join(root, "src/content", lang);
    pages[lang] = walk(dir).filter((f) => /\.(md|njk|html)$/.test(f)).map((f) => ({ file: path.relative(root, f), ...frontmatter(f) }));
  }
  const redirects = JSON.parse(read("src/_data/redirects.json"));
  const openQuestions = fs.existsSync(path.join(root, "docs/OFFENE-FRAGEN.md"))
    ? read("docs/OFFENE-FRAGEN.md").split("\n").filter((l) => /^- /.test(l)) : [];
  return {
    config,
    modules: config.modules.map((m) => ({ name: m, active: !disabled.includes(m), manifest: JSON.parse(read(`src/modules/${m}/module.json`)) })),
    pages, redirects, openQuestions,
    node: process.version,
    nvmrc: fs.existsSync(path.join(root, ".nvmrc")) ? read(".nvmrc").trim() : null,
    agentsLines: fs.existsSync(path.join(root, "AGENTS.md")) ? read("AGENTS.md").split("\n").length : 0,
    standardCopy: fs.existsSync(path.join(root, "docs/standard/STANDARD.md")),
  };
}
