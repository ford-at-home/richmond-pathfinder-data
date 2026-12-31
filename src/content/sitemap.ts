import { SITE_ORIGIN } from "@/config/site";
import { REPORTS } from "@/content/figures";
import { workforceOccupations } from "@/content/workforce";

export { SITE_ORIGIN };

/**
 * Every page a search engine should know about: the door, the 39 job pages,
 * the routes finder, the reports and the evidence pages. `/data` is left out
 * because its address is a set of filters, not a page.
 */
export function sitemapPaths(): string[] {
  return [
    "/",
    ...workforceOccupations.map((o) => `/job/${o.soc}`),
    "/routes",
    "/research",
    ...REPORTS.map((r) => `/research/${r.slug}`),
    "/methodology",
    "/transition-map",
    "/transition-capacity",
    "/richmond-region",
    "/feedback",
  ];
}

export function sitemapXml(): string {
  const urls = sitemapPaths()
    .map((p) => `  <url><loc>${SITE_ORIGIN}${p === "/" ? "/" : p}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
