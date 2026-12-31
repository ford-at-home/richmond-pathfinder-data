import { describe, expect, it } from "vitest";
import { researchStories, getSources, storyPin } from "@/content/research";
import { pinRef, pinRepoUrl } from "@/lib/pin";
import { routesPin } from "@/content/routes";

const OWN_CITATION = ["training-bridges-and-career-ladders", "tested-routes"];

describe("single report source for research findings", () => {
  it.each(researchStories.filter((s) => !OWN_CITATION.includes(s.slug)))(
    "gives $slug exactly one citeable pinned report source",
    (story) => {
      expect(Object.keys(story.citation).sort()).toEqual(["reference", "title", "url"]);
      expect(story.citation.url).toBe(`${pinRepoUrl}/blob/${pinRef}/reports/${story.slug}.md`);
      expect(story.citation.title).toBe(story.title);
      expect(story.citation.reference).toContain(pinRef);
    },
  );
  it("retains all underlying datasets rather than selecting one arbitrarily", () => {
    expect(researchStories.map((story) => getSources(story.sourceIds).length)).toEqual([
      2, 3, 5, 4, 3,
    ]);
  });
  it("cites the November 2026 training report at its own dated page", () => {
    const story = researchStories.find((s) => s.slug === "training-bridges-and-career-ladders")!;
    expect(story.citation.url).toBe(
      "https://workforcerichmond.org/research/training-bridges-and-career-ladders",
    );
    expect(story.keyFindings).toHaveLength(3);
  });
  it("cites the December 2026 routes report at the commit it was copied from", () => {
    const story = researchStories.find((s) => s.slug === "tested-routes")!;
    expect(routesPin.ref).not.toBe(pinRef);
    expect(story.citation.url).toBe(`${pinRepoUrl}/blob/${routesPin.ref}/reports/tested-routes.md`);
    expect(story.citation.reference).toContain(routesPin.ref);
    expect(story.citation.reference).toContain("December 2026");
    expect(story.keyFindings.length).toBeGreaterThan(0);
    expect(storyPin("tested-routes").short).toBe(routesPin.ref.slice(0, 12));
    expect(storyPin("transition-capacity").short).toBe(pinRef.slice(0, 12));
  });
});
