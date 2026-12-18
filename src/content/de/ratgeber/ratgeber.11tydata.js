import config from "../../../../site.config.json" with { type: "json" };
import services from "../../../_data/services.json" with { type: "json" };
export default {
  layout: "layouts/post.njk",
  section: "blog",
  eleventyComputed: {
    // URL-Muster zentral in site.config.json (urls.post)
    permalink: (d) => config.urls.post.replace("{slug}", d.slug),
    heroAsset: (d) => (services.find((s) => (d.categories || []).some((c) => s.topics.includes(c))) || { asset: "wall" }).asset,
    crumbs: (d) => [{ label: "Ratgeber", href: config.urls.blog }, { label: (d.categories || []).find((c) => c !== "Ratgeber") || "" }],
  },
};
