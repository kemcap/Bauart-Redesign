// K10: Merge scheitert, wenn geschützte Pfade ohne Freigabe-Markierung geändert wurden.
// Aufruf in CI: node scripts/guard-protected.mjs <base-sha> <head-sha>; Freigabe über FREIGABE=1
// (gesetzt, wenn der PR das Label "freigabe" trägt – das Label setzt nur ein Mensch).
import { execSync } from "node:child_process";
import fs from "node:fs";

const [base, head] = process.argv.slice(2);
const { protectedPaths } = JSON.parse(fs.readFileSync("site.config.json", "utf8"));
const changed = execSync(`git diff --name-only ${base}...${head}`, { encoding: "utf8" }).split("\n").filter(Boolean);
const hits = changed.filter((f) => protectedPaths.some((p) => (p.endsWith("/") ? f.startsWith(p) : f === p)));
if (!hits.length) { console.log("Keine geschützten Pfade geändert."); process.exit(0); }
console.log(`Geschützte Pfade geändert:\n- ${hits.join("\n- ")}`);
if (process.env.FREIGABE === "1") { console.log("Freigabe-Label vorhanden."); process.exit(0); }
console.error("\nOhne Freigabe-Label \"freigabe\" kein Merge (K7, K10).");
process.exit(1);
