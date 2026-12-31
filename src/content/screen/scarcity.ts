import { constraints, type Constraint } from "@/content/analysis";
import type { Claimed } from "@/content/claims";
import { occupations } from "@/content/occupations";
import { workforceOccupations } from "@/content/workforce";

/**
 * Why a job has no move out that the study's first screen accepts.
 *
 * The screen compares a shrinking job with each job O*NET calls related to it and
 * keeps a related job only if it passes four conditions. For nine of the 39
 * starting jobs none passes, and seven of those nine are computer jobs. A reader
 * on one of those screens is shown the tally, so "nothing here" arrives with its
 * reasons rather than as a blank.
 *
 * Every count is read from the pinned `binding_constraints` export. The exposure
 * cut point is described in words and never printed.
 */

export type Scarcity = {
  intro: Claimed;
  /** One sentence per condition, in the export's order. */
  fails: Claimed[];
  overlap: Claimed;
  /** Which condition fails most often. */
  most: Claimed;
  /** Present when this is one of the best-paid starting jobs. */
  payCeiling: Claimed | null;
  /** Present when the map's own list is not empty, to say why the two differ. */
  stricter: Claimed | null;
  /** How large the measured loss is, and whether it clears sampling error. */
  change: Claimed | null;
  /** Present when most shrinking jobs in the same family have no passing move. */
  family: Claimed | null;
  /** The other starting jobs in the family with no passing move. */
  siblings: { soc: string; title: string }[];
};

const CLAIM = "study.four-conditions" as const;

function tally(n: number, one: string, many: string): string {
  if (n === 0) return `None ${one}.`;
  if (n === 1) return `One ${one}.`;
  return `${n} ${many}.`;
}

const REASONS: [keyof Constraint, string][] = [
  ["absent", "is rare or missing in the region"],
  ["exposed", "is exposed to AI as well"],
  ["shrinking", "is losing positions here too"],
  ["paysLess", "pays less"],
];

function mostCommon(c: Constraint): string {
  const top = Math.max(...REASONS.map(([k]) => c[k] as number));
  const names = REASONS.filter(([k]) => c[k] === top).map(([, text]) => text);
  return names.length === 1
    ? `The reason that comes up most is that the related job ${names[0]}.`
    : `The reasons that come up most are that the related job ${names.slice(0, -1).join(", ")} and that it ${names.at(-1)}.`;
}

const family = (soc: string) => soc.slice(0, 2);

function familyName(group: string): string {
  return group.replace("&", "and").toLowerCase();
}

export function scarcityFor(job: {
  soc: string;
  group: string;
  wage: number | null;
  routeCount: number;
}): Scarcity | null {
  const c = constraints.find((row) => row.code === job.soc);
  if (!c || c.viable !== 0) return null;

  const n = c.neighbours;
  const fails: Claimed[] = [
    tally(
      c.absent,
      "is missing from Greater Richmond's job counts, or has fewer than 500 jobs here",
      "are missing from Greater Richmond's job counts, or have fewer than 500 jobs here",
    ),
    tally(
      c.exposed,
      "has enough measured AI use of its own to count as exposed",
      "have enough measured AI use of their own to count as exposed",
    ),
    tally(
      c.shrinking,
      "lost jobs here between 2023 and 2025",
      "lost jobs here between 2023 and 2025",
    ),
    tally(c.paysLess, "pays less on average than this job", "pay less on average than this job"),
  ].map((text) => ({ text, claim: CLAIM }));

  const higherPaid =
    job.wage == null
      ? null
      : workforceOccupations.filter((o) => o.wage != null && o.wage > job.wage!).length;

  const measured = occupations.find((o) => o.code === job.soc);
  const insideError = measured?.z != null && Math.abs(measured.z) < 1.96;

  const shrinkingKin = constraints.filter((row) => family(row.code) === family(job.soc));
  const stuckKin = shrinkingKin.filter((row) => row.viable === 0);
  const siblings = stuckKin
    .filter((row) => row.code !== job.soc && workforceOccupations.some((o) => o.soc === row.code))
    .map((row) => ({ soc: row.code, title: row.title }));

  return {
    intro: {
      text: `The study's first screen compared this job with the ${n} jobs most like it. It keeps a related job only if that job passes four conditions, and none of the ${n} passes all four.`,
      claim: CLAIM,
    },
    fails,
    overlap: {
      text: `A related job can fail more than one condition, so these counts add up to more than ${n}.`,
      claim: CLAIM,
    },
    most: { text: mostCommon(c), claim: CLAIM },
    payCeiling:
      higherPaid != null && higherPaid < 10 && c.paysLess > 0
        ? {
            text:
              higherPaid === 0
                ? "No other starting job on this map pays more on average, which leaves few related jobs that would be a raise."
                : higherPaid === 1
                  ? "Only one of the 39 starting jobs on this map pays more on average, which leaves few related jobs that would be a raise."
                  : `Only ${higherPaid} of the 39 starting jobs on this map pay more on average, which leaves few related jobs that would be a raise.`,
            claim: "study.pay-ceiling",
          }
        : null,
    stricter:
      job.routeCount > 0
        ? {
            text: "This is a stricter bar than the list of similar jobs on this page, which asks only that a job pay more and use AI less.",
            claim: CLAIM,
          }
        : null,
    change:
      measured?.emp23 != null && c.lost > 0
        ? {
            text: insideError
              ? `Greater Richmond counted ${c.lost.toLocaleString("en-US")} fewer of these jobs in 2025 than in 2023. A change that size is inside the survey's sampling error, so it may not be a real decline.`
              : `Greater Richmond counted ${c.lost.toLocaleString("en-US")} fewer of these jobs in 2025 than in 2023, which is more than the survey's sampling error.`,
            claim: "oews.change-and-error",
          }
        : null,
    family:
      shrinkingKin.length >= 3 && stuckKin.length * 2 > shrinkingKin.length
        ? {
            text: `This is a pattern across ${familyName(job.group)} work. Of the ${shrinkingKin.length} jobs in that family that lost positions here, ${stuckKin.length} have no related job that passes all four conditions.`,
            claim: CLAIM,
          }
        : null,
    siblings,
  };
}
