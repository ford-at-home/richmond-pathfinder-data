import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { routesData, routesPin, routesProse } from "@/content/routes";
import { cardFor } from "@/content/screen/card";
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
});
