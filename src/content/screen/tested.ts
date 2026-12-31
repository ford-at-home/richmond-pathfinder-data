import type { Claimed } from "@/content/claims";
import { routesData } from "@/content/routes";

/**
 * What the December study found for one job, as sentences for its job screen.
 *
 * The job screens list next jobs from job descriptions alone. The study tested
 * moves against hiring and starting pay, and only a handful of pairs appear in
 * both. A reader on a job screen is told what was tested for their job, and is
 * told when a listed next job is itself one the study counts as shrinking.
 *
 * Every figure is counted from the pinned export, the same one `/routes` shows.
 */

export type TestedMoves = {
  intro: Claimed;
  /** Titles of the moves the study calls usable, in the export's order. */
  usable: string[];
};

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export function testedFor(soc: string): TestedMoves | null {
  const all = routesData.routes.filter((r) => r.src === soc);
  if (all.length === 0) return null;
  const usable = all.filter((r) => r.usable);

  const tested = `The December 2026 study tested ${count(all.length, "move")} out of this job against hiring and starting pay.`;
  const outcome =
    usable.length === 0
      ? "None of them both passed the tests and has a known way in that takes two years of training or less."
      : usable.length === 1
        ? "One of them passed both tests and has a known way in that takes two years of training or less."
        : `${usable.length} of them passed both tests and have a known way in that takes two years of training or less.`;

  return {
    intro: { text: `${tested} ${outcome}`, claim: "routes.tested" },
    usable: usable.map((r) => r.dst_title),
  };
}

/** Present when a next job is itself on the study's list of shrinking jobs. */
export function shrinkingNote(soc: string): Claimed | null {
  const source = routesData.sources.find((s) => s.src === soc);
  if (!source || source.lost <= 0) return null;
  return {
    text: `The December 2026 study counts this job among the shrinking ones: Greater Richmond lost ${source.lost.toLocaleString("en-US")} of these jobs between May 2023 and May 2025.`,
    claim: "routes.tested",
  };
}

/**
 * Present on a next-job row when the study tested that exact move. The wording
 * follows the study's own definitions: two tests, and a usable route is one that
 * passes both and has a known way in needing 24 months of training or less.
 */
export function pairNote(src: string, dst: string): Claimed | null {
  const route = routesData.routes.find((r) => r.src === src && r.dst === dst);
  if (!route) return null;
  const outcome = route.usable
    ? "It passed on hiring and starting pay, and has a known way in that takes two years of training or less."
    : route.passes_both
      ? "It passed on hiring and starting pay, but the study does not count it as usable."
      : "It did not pass both tests, on hiring and on starting pay.";
  return {
    text: `The December 2026 study tested this move. ${outcome}`,
    claim: "routes.tested",
  };
}

/** For a job that is only somewhere to go: what the study found on moves into it. */
export function testedInto(soc: string): Claimed | null {
  const all = routesData.routes.filter((r) => r.dst === soc);
  if (all.length === 0) return null;
  const usable = all.filter((r) => r.usable).length;
  const tested = `The December 2026 study tested ${count(all.length, "move")} into this job against hiring and starting pay.`;
  const outcome =
    all.length === 1
      ? usable === 1
        ? "It passed both tests and has a known way in that takes two years of training or less."
        : "It did not both pass the tests and have a known way in that takes two years of training or less."
      : usable === 0
        ? "None of them both passed the tests and has a known way in that takes two years of training or less."
        : usable === 1
          ? "One of them passed both tests and has a known way in that takes two years of training or less."
          : `${usable} of them passed both tests and have a known way in that takes two years of training or less.`;
  return { text: `${tested} ${outcome}`, claim: "routes.tested" };
}

/** The shrinking jobs whose tested moves lead into this one, each once, in the export's order. */
export function testedOrigins(soc: string): { soc: string; title: string }[] {
  const seen = new Set<string>();
  return routesData.routes
    .filter((r) => r.dst === soc && !seen.has(r.src) && seen.add(r.src))
    .map((r) => ({
      soc: r.src,
      title: routesData.sources.find((s) => s.src === r.src)?.title ?? r.src,
    }));
}
