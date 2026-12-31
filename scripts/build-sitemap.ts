/**
 * Writes public/sitemap.xml from the job list and the report list, so it cannot
 * disagree with the pages. Run it after a job or report is added:
 *
 *   bun scripts/build-sitemap.ts
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { sitemapPaths, sitemapXml } from "@/content/sitemap";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
writeFileSync(join(ROOT, "public", "sitemap.xml"), sitemapXml());
console.log(`Wrote ${sitemapPaths().length} addresses to public/sitemap.xml`);
