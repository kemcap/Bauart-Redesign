// Als Funktion, weil Vorlagen-Texte in Listen bei paginierten Seiten nur einmal berechnet werden
// (sonst trägt jede Themenseite den Navigationspfad der ersten).
import config from "../../../site.config.json" with { type: "json" };
export default {
  eleventyComputed: {
    crumbs: (d) => [{ label: "Ratgeber", href: config.urls.blog }, { label: d.topic?.name }],
  },
};
