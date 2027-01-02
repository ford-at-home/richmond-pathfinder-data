import { describe, expect, it } from "vitest";

import {
  answers,
  observations,
  occupationRecord,
  programs,
  provenance,
  questions,
  registry,
  reportClaims,
} from "@/content/model";
import { cardFor } from "@/content/screen/card";
import { occupationBySoc } from "@/content/workforce";

/**
 * The one-job proof of the three-layer model. These hold the layers together:
 * a fact without a registered release, or a quotation nobody checked, is the
 * failure the model exists to prevent.
 */
describe("registry", () => {
  it("resolves every release to a source and a publisher", () => {
    for (const r of registry.releases) expect(provenance(r.id).publisher.name).toBeTruthy();
    expect(new Set(registry.releases.map((r) => r.id)).size).toBe(registry.releases.length);
  });

  it("holds a file hash for every release a fact was read from", () => {
    for (const id of new Set([...observations, ...programs].map((o) => o.release))) {
      expect(provenance(id).release.sha256, id).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

describe("facts", () => {
  it("keys every row by occupation, place and period and points it at a release", () => {
    const keys = new Set<string>();
    for (const o of observations) {
      expect(o.subject.code).toMatch(/^\d{2}-\d{4}$/);
      expect(
        registry.domains.some((d) => d.id === o.domain),
        o.domain,
      ).toBe(true);
      expect(
        registry.places.some((p) => p.id === o.place),
        o.place,
      ).toBe(true);
      expect(o.period).toMatch(/^\d{4}(-\d{2})?$/);
      expect(typeof o.value).toBe("number");
      provenance(o.release);
      const key = [o.subject.code, o.place, o.period, o.measure, o.release].join("|");
      expect(keys.has(key), key).toBe(false);
      keys.add(key);
    }
  });

  it("agrees with what the site already publishes for software developers", () => {
    const job = occupationBySoc("15-1252")!;
    const at = (measure: string, period: string) =>
      observations.find((o) => o.measure === measure && o.period === period)!.value;
    expect(at("employment", "2025-05")).toBe(job.employment);
    expect(at("pay.mean", "2025-05")).toBe(job.wage);
    expect(at("pay.p10", "2025-05")).toBeLessThan(at("pay.median", "2025-05"));
    expect(at("pay.median", "2025-05")).toBeLessThan(at("pay.p90", "2025-05"));
  });

  it("keeps both releases of the exposure file, because the two give different scores", () => {
    const scores = observations.filter((o) => o.measure === "ai.observed-exposure");
    expect(scores.map((o) => o.release).sort()).toEqual([
      "aei-job-exposure-2026-03",
      "aei-job-exposure-2026-12",
    ]);
    expect(new Set(scores.map((o) => o.value)).size).toBe(2);
  });

  it("returns a withheld training count as null, never as −1", () => {
    expect(programs.length).toBeGreaterThan(0);
    for (const p of programs) {
      for (const v of [p.served, p.completed, p.medianEarningsSecondQuarterAfterExit]) {
        expect(v === null || v >= 0, p.program).toBe(true);
      }
    }
  });
});

describe("claims", () => {
  it("ties every claim to a question, a release and claims that exist", () => {
    const ids = new Set(reportClaims.map((c) => c.id));
    expect(ids.size).toBe(reportClaims.length);
    for (const c of reportClaims) {
      if (c.question != null) {
        expect(
          questions.some((q) => q.id === c.question),
          c.id,
        ).toBe(true);
      }
      expect(
        registry.domains.some((d) => d.id === c.domain),
        c.id,
      ).toBe(true);
      expect(
        registry.places.some((p) => p.id === c.about.place),
        c.id,
      ).toBe(true);
      provenance(c.release);
      for (const r of c.relations) {
        expect(ids.has(r.to), `${c.id} -> ${r.to}`).toBe(true);
        expect(r.to).not.toBe(c.id);
        expect(r.note.length).toBeGreaterThan(20);
      }
    }
  });

  it("marks a claim checked only with the hash of the text it was found in", () => {
    for (const c of reportClaims) {
      if (c.standing === "checked") expect(c.check?.textSha256, c.id).toMatch(/^[0-9a-f]{64}$/);
      else expect(c.check, c.id).toBeUndefined();
    }
    expect(answers.filter((c) => c.standing === "checked")).toHaveLength(10);
    // The site pins only the store's answers file, so every claim here answers a question or is pointed to by one.
    expect(reportClaims.length).toBeGreaterThanOrEqual(answers.length);
  });

  it("holds a real disagreement on each question", () => {
    for (const q of questions) {
      const mine = answers.filter((c) => c.question === q.id);
      expect(new Set(mine.map((c) => provenance(c.release).publisher.id)).size).toBeGreaterThan(1);
      expect(
        mine.some((c) => c.relations.some((r) => r.kind === "contradicts")),
        q.id,
      ).toBe(true);
    }
  });
});

describe("one occupation, served whole", () => {
  it("returns facts, programs and claims with a source written on every row", () => {
    const record = occupationRecord("15-1252")!;
    expect(record.occupation.title).toBe("Software Developers");
    expect(record.questions).toHaveLength(2);
    for (const row of [
      ...record.observations,
      ...record.programs,
      ...record.questions.flatMap((q) => q.claims),
    ]) {
      expect(row.cite.publisher).toBeTruthy();
      expect(row.cite.url).toMatch(/^https:\/\//);
    }
    expect(occupationRecord("43-4051")).toBeNull();
  });

  it("puts only checked quotations on the job page", () => {
    const card = cardFor(occupationBySoc("15-1252")!);
    const shown = card.published!.questions.flatMap((q) => q.claims);
    expect(shown).toHaveLength(10);
    // Checked since 2027-01-02, against the journal's abstract.
    expect(shown.some((c) => c.id === "cui-three-experiments")).toBe(true);
    expect(cardFor(occupationBySoc("43-4051")!).published).toBeNull();
  });
});

describe("the pin", () => {
  it("holds the store's files byte for byte", async () => {
    const { createHash } = await import("node:crypto");
    const { readFileSync } = await import("node:fs");
    const dir = new URL("../src/content/data/model/", import.meta.url);
    const lock = JSON.parse(readFileSync(new URL("model.lock.json", dir), "utf8")) as {
      ref: string;
      files: Record<string, string>;
    };
    expect(lock.ref).toMatch(/^[0-9a-f]{40}$/);
    for (const [name, sha] of Object.entries(lock.files)) {
      const bytes = readFileSync(new URL(name, dir));
      expect(createHash("sha256").update(bytes).digest("hex"), name).toBe(sha);
    }
  });
});
