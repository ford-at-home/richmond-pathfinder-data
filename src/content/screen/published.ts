import type { Claimed } from "@/content/claims";
import {
  answers,
  MODELLED_OCCUPATIONS,
  observations,
  provenance,
  questions,
} from "@/content/model";

/**
 * What published reports say about this job, in their own words.
 *
 * The only section on the screen that prints someone else's sentence. It does
 * so because the reports disagree, and a summary would have to pick a side.
 * Only claims whose quote was found word for word in the report are shown;
 * a proposed claim stays in the data and off the screen.
 */
export type QuotedClaim = {
  id: string;
  publisher: string;
  report: string;
  where: string;
  url: string;
  who: string;
  quote: Claimed;
  notes: Claimed[];
};
export type Published = {
  intro: Claimed;
  payRange: Claimed | null;
  questions: { id: string; text: string; claims: QuotedClaim[] }[];
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export function publishedFor(soc: string): Published | null {
  if (!MODELLED_OCCUPATIONS.includes(soc)) return null;

  const shown = answers.filter((c) => c.standing === "checked");
  const asked = questions
    .filter((q) =>
      shown.some(
        (c) =>
          c.question === q.id &&
          c.about.subject?.type === "occupation" &&
          c.about.subject.code === soc,
      ),
    )
    .map((q) => ({
      id: q.id,
      text: q.text,
      claims: shown
        .filter((c) => c.question === q.id)
        .map((c): QuotedClaim => {
          const { release, source, publisher } = provenance(c.release);
          return {
            id: c.id,
            publisher: publisher.name,
            report: `${source.name}, ${release.label}`,
            where: c.page != null ? `page ${c.page}` : (c.locator ?? ""),
            url: release.url ?? source.url,
            who: c.about.population,
            quote: { text: c.quote, claim: "model.quoted" },
            notes: c.relations
              .filter((r) => shown.some((o) => o.id === r.to))
              .map((r) => ({ text: r.note, claim: "model.relation" })),
          };
        }),
    }));
  if (asked.length === 0) return null;

  const pay = (measure: string) =>
    observations.find(
      (o) => o.subject.code === soc && o.measure === measure && o.place === "metro:40060",
    )?.value;
  const [low, mid, high] = [pay("pay.p10"), pay("pay.median"), pay("pay.p90")];

  return {
    intro: {
      text: "Organizations that study this job do not agree about it. Below are their own sentences, each checked word for word against the report it came from, with a note where two of them pull apart.",
      claim: "model.quoted",
    },
    payRange:
      low != null && mid != null && high != null
        ? {
            text: `Pay in this job is spread wide. In the Richmond area, one person in ten earns less than ${usd(low)} a year, the person in the middle earns ${usd(mid)}, and one in ten earns more than ${usd(high)}.`,
            claim: "oews.percentiles",
          }
        : null,
    questions: asked,
  };
}
