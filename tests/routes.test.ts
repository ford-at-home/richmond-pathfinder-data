import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { routesData, routesPin, routesProse } from "@/content/routes";
import { occupations as analysisOccupations } from "@/content/occupations";
import { cardFor, destinationCardFor } from "@/content/screen/card";
import { workforceOccupations } from "@/content/workforce";

const ROOT = join(__dirname, "..");
const COPIES: Record<string, string> = {
  "output/routes_page/page.json": "data/source/routes/page.json",
  "reports/tested-routes.md": "data/source/reports/tested-routes.md",
};

describe("tested routes", () => {
  it("serves the files exactly as copied from the pinned commit", () => {
    expect(Object.keys(routesPin.files).sort()).toEqual(Object.keys(COPIES).sort());
    for (const [source, copy] of Object.entries(COPIES)) {
      const sha = createHash("sha256")
        .update(readFileSync(join(ROOT, copy)))
        .digest("hex");
      expect(sha).toBe((routesPin.files as Record<string, string>)[source]);
    }
  });

  it("carries every route and source the lock counted", () => {
    expect(routesData.routes).toHaveLength(routesPin.routeCount);
    expect(routesData.sources).toHaveLength(routesPin.sourceCount);
    expect(routesData.sources.map((s) => s.src).sort()).toEqual(routesPin.sources);
  });

  it("states counts in its prose that match the data beside it", () => {
    const passing = routesData.routes.filter((r) => r.passes_both);
    const usable = routesData.routes.filter((r) => r.usable);
    const usableSources = new Set(usable.map((r) => r.src));
    expect(routesProse.intro).toContain(`We tested ${routesData.routes.length} routes`);
    expect(routesProse.intro).toContain(`${passing.length} lead to a job`);
    expect(routesProse.headline).toContain(`${usable.length} usable routes`);
    expect(routesProse.headline).toContain(`${usableSources.size} of ${routesData.sources.length}`);
  });

  it("never marks a route usable that fails a test", () => {
    for (const r of routesData.routes) {
      if (r.usable) expect(r.passes_both).toBe(true);
      expect(r.passes_both).toBe(r.test_growth && r.test_entry);
      expect(routesData.sources.some((s) => s.src === r.src)).toBe(true);
    }
  });

  it("opens with the national baseline and says it was not checked here", () => {
    expect(routesProse.baseline).toContain("The Wall Street Journal");
    expect(routesProse.baseline).toContain("This study has not checked them.");
  });

  it("tells each job screen what the study tested for that job, counted from the export", () => {
    for (const job of workforceOccupations) {
      const card = cardFor(job);
      const all = routesData.routes.filter((r) => r.src === job.soc);
      if (all.length === 0) {
        expect(card.tested, job.soc).toBeNull();
        continue;
      }
      const usable = all.filter((r) => r.usable);
      expect(card.tested?.intro.text).toContain(
        `tested ${all.length} move${all.length === 1 ? "" : "s"} out of this job`,
      );
      expect(card.tested?.usable).toEqual(usable.map((r) => r.dst_title));
      if (usable.length === 0) expect(card.tested?.intro.text).toContain("None of them");
    }
  });

  it("marks a listed next job that the study counts as shrinking, with the study's own figure", () => {
    const shrinking = new Map(routesData.sources.map((s) => [s.src, s.lost]));
    let marked = 0;
    for (const job of workforceOccupations) {
      for (const route of cardFor(job).routes) {
        const lost = shrinking.get(route.soc);
        if (lost === undefined) {
          expect(route.shrinking, `${job.soc} to ${route.soc}`).toBeNull();
        } else {
          marked += 1;
          expect(route.shrinking?.text).toContain(
            `lost ${lost.toLocaleString("en-US")} of these jobs`,
          );
        }
      }
    }
    expect(marked).toBeGreaterThan(0);
  });

  it("marks a listed next job the study tested, and says how the test came out", () => {
    const tested = new Map(routesData.routes.map((r) => [`${r.src}>${r.dst}`, r]));
    let marked = 0;
    for (const job of workforceOccupations) {
      const card = cardFor(job);
      expect(card.routesIntro?.text ?? "has not been checked").toContain("has not been checked");
      for (const route of card.routes) {
        const found = tested.get(`${job.soc}>${route.soc}`);
        if (!found) {
          expect(route.tested, `${job.soc} to ${route.soc}`).toBeNull();
          continue;
        }
        marked += 1;
        expect(route.tested?.text).toContain(
          found.usable
            ? "has a known way in"
            : found.passes_both
              ? "does not count it as usable"
              : "did not pass both tests",
        );
      }
    }
    expect(marked).toBeGreaterThan(0);
  });

  it("gives a destination-only job screen the starting jobs that list it", () => {
    const origins = new Set(workforceOccupations.map((o) => o.soc));
    let linked = 0;
    for (const o of analysisOccupations.filter((x) => !origins.has(x.code))) {
      const card = destinationCardFor(o);
      const from = workforceOccupations.filter((w) =>
        [...w.aligned, ...w.adjacent].some((d) => d.soc === o.code),
      );
      expect(card.from?.jobs.map((j) => j.soc) ?? []).toEqual(from.map((w) => w.soc));
      if (from.length > 0) linked += 1;
      const into = routesData.routes.filter((r) => r.dst === o.code);
      if (into.length === 0) expect(card.tested).toBeNull();
      else expect(card.tested?.text).toMatch(new RegExp(`tested ${into.length} moves? into`));
    }
    expect(linked).toBeGreaterThan(0);
  });
});

describe("a destination page names where its tested moves start", () => {
  it("lists each starting job once, and only jobs the study has routes for", async () => {
    const { testedOrigins } = await import("@/content/screen/tested");
    const { routesData } = await import("@/content/routes");
    const dst = routesData.routes[0]!.dst;
    const origins = testedOrigins(dst);
    expect(origins.length).toBeGreaterThan(0);
    expect(new Set(origins.map((o) => o.soc)).size).toBe(origins.length);
    for (const o of origins) {
      expect(routesData.sources.some((s) => s.src === o.soc)).toBe(true);
      expect(o.title).not.toBe(o.soc);
    }
  });

  it("shows no job ad the study recorded as closed", async () => {
    const { routesData } = await import("@/content/routes");
    const ads = Object.values(routesData.facts).flatMap((f) => f.postings);
    expect(ads.length).toBeGreaterThan(0);
    for (const ad of ads) expect(String(ad.status ?? "").toLowerCase()).not.toMatch(/^closed/);
  });
});
