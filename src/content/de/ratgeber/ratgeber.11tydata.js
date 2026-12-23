import config from "../../../../site.config.json" with { type: "json" };
import services from "../../../_data/services.json" with { type: "json" };
const slugify = (s) =>
  String(s).replace(/²/g, "2").replace(/ß/g, "ss").replace(/ä/gi, "ae").replace(/ö/gi, "oe").replace(/ü/gi, "ue")
    .normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export default {
  layout: "layouts/post.njk",
  section: "blog",
  eleventyComputed: {
    // URL-Muster zentral in site.config.json (urls.post)
    permalink: (d) => config.urls.post.replace("{slug}", d.slug),
    heroAsset: (d) => {
      const t = String(d.heading || d.title || "").toLowerCase();
      const byTitle = services.find((s) => (s.titleWords || []).some((w) => t.includes(w.toLowerCase())));
      return (byTitle || services.find((s) => (d.categories || []).some((c) => s.topics.includes(c))) || { asset: "wall" }).asset;
    },
    crumbs: (d) => {
      const cat = (d.categories || []).find((c) => c !== "Ratgeber") || "";
      return [{ label: "Ratgeber", href: config.urls.blog }, { label: cat, href: cat ? config.urls.topic.replace("{slug}", slugify(cat)) : "" }];
    },
  },
};
