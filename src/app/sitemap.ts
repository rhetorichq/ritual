import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacy.html", "/terms.html", "/privacy.ko.html", "/terms.ko.html"].map(
    (path) => ({ url: "https://madeinritual.com" + path }),
  );
}
