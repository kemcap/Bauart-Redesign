import services from "../../../_data/services.json" with { type: "json" };
const byKey = (k) => services.find((s) => s.key === k) || {};
export default {
  section: "service",
  eleventyComputed: {
    heroAsset: (d) => byKey(d.serviceKey).asset,
    heroAlt: (d) => byKey(d.serviceKey).name,
    lead: (d) => d.lead || byKey(d.serviceKey).text,
    crumbs: (d) => [{ label: "Leistungen", href: "/#d1-leistungen" }, { label: byKey(d.serviceKey).name }],
    strip: (d) => ({ label: `LEISTUNGEN · ${String(byKey(d.serviceKey).name || "").toUpperCase()}`, text: byKey(d.serviceKey).text }),
  },
};
