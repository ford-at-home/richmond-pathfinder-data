import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { sitemapPaths, sitemapXml } from "@/content/sitemap";
import { workforceOccupations } from "@/content/workforce";

describe("sitemap", () => {
  it("is the file the job and report lists would write today", () => {
    const published = readFileSync(join(__dirname, "..", "public", "sitemap.xml"), "utf8");
    expect(published).toBe(sitemapXml());
  });

  it("lists every job page and the routes finder", () => {
    const paths = sitemapPaths();
    for (const o of workforceOccupations) expect(paths).toContain(`/job/${o.soc}`);
    expect(paths).toContain("/routes");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("is named in robots.txt", () => {
    const robots = readFileSync(join(__dirname, "..", "public", "robots.txt"), "utf8");
    expect(robots).toContain("Sitemap: https://workforcerichmond.org/sitemap.xml");
  });
});
