// Erzeugt backend/contact/services.json (erlaubte Leistungen für den Server) aus src/_data/services.json.
// Aufruf: node scripts/contact-services.mjs   –   scripts/check.mjs meldet, wenn die Datei veraltet ist.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export function contactServices() {
  const services = JSON.parse(fs.readFileSync(path.join(root, "src/_data/services.json"), "utf8"));
  const ui = JSON.parse(fs.readFileSync(path.join(root, "src/_data/ui.de.json"), "utf8"));
  return JSON.stringify([...services.map((s) => s.name), ui["form.serviceOther"]], null, 2) + "\n";
}
export const target = path.join(root, "backend/contact/services.json");

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  fs.writeFileSync(target, contactServices());
  console.log("geschrieben:", path.relative(root, target));
}
