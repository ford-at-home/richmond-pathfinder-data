import { describe, expect, it } from "vitest";

import { primaryNav, siteConfig } from "@/config/site";
import { capacityStages } from "@/content/capacity";
import { countSteps, listCounts } from "@/content/listCounts";
import { getStory, researchStories } from "@/content/research";
import { localities, qcewCurrent, qcewGeographyComparison, QCEW_YEARS } from "@/content/region";

describe("navigation content", () => {
  it("puts the two worker doors, then evidence and feedback, in primary nav", () => {
    expect(primaryNav.map((i) => [i.label, i.to])).toEqual([
      ["Find your job", "/"],
      ["Tested routes", "/routes"],
      ["Evidence", "/research"],
      ["Feedback", "/feedback"],
    ]);
  });

  it("states the four-family exposed-job question in the tagline", () => {
    expect(siteConfig.tagline.toLowerCase()).toContain("job");
    expect(siteConfig.tagline.toLowerCase()).toContain("ai");
    expect(siteConfig.tagline).not.toMatch(/occupation-level evidence/i);
  });
  it("keeps the map as a cut of the reports, not a rewrite of them", () => {
    const n = listCounts();
    expect(n.measured).toBe(523);
    expect(n.exposed).toBe(71);
    expect(n.mapOrigins).toBe(39);
    expect(n.families).toBe(4);
    expect(n.publishedPairs).toBe(28);
    expect(n.mapOrigins).toBeLessThan(n.exposed);
    expect(n.exposed).toBeLessThan(n.measured);
    expect(countSteps(n).map((s) => s.value)).toEqual(["523", "71", "39", "28"]);
  });

  it("exposes the five published reports and no placeholder stories", () => {
    expect(researchStories.map((s) => s.slug)).toEqual([
      "ai-exposure-and-employment-change",
      "transition-capacity",
      "technical-appendix",
      "training-bridges-and-career-ladders",
      "tested-routes",
    ]);
    for (const story of researchStories) {
      expect(story.isPlaceholder).toBe(false);
    }
  });

  it("keeps source slugs so /report/:slug can redirect", () => {
    expect(getStory("ai-exposure-and-employment-change")).toBeTruthy();
    expect(getStory("placeholder-story-one")).toBeUndefined();
  });

  it("does not fill the scaffold capacity calculator", () => {
    for (const stage of capacityStages) {
      expect(stage.value).toBeNull();
    }
  });

  it("does not invent occupation × locality rows", () => {
    expect(localities).toEqual([]);
  });

  it("keeps QCEW industry series on the current 17-county set", () => {
    expect(QCEW_YEARS).toEqual([2019, 2020, 2021, 2022, 2023, 2024, 2025]);
    expect(qcewCurrent.length).toBeGreaterThan(0);
    for (const row of qcewCurrent) {
      expect(row.countySet).toBe("current_17");
      expect(row.series).toHaveLength(7);
    }
    expect(qcewGeographyComparison.length).toBe(7);
    const latest = qcewGeographyComparison.find((r) => r.countySet === "legacy_vs_current_2025");
    expect(latest?.difference).not.toBeNull();
  });
});

describe("the section a page sits under", () => {
  it("places job and evidence pages, and gives an unknown address none", async () => {
    const { sectionOf } = await import("@/config/site");
    expect(sectionOf("/job/43-4051")).toBe("/");
    expect(sectionOf("/methodology")).toBe("/research");
    expect(sectionOf("/research/tested-routes")).toBe("/research");
    expect(sectionOf("/routes")).toBe("/routes");
    expect(sectionOf("/nope/nothing")).toBe("");
  });
});
