import claimsJson from "@/content/data/model/answers.json";
import observationsJson from "@/content/data/model/observations.json";
import registryJson from "@/content/data/model/registry.json";
import { occupations } from "@/content/occupations";

/**
 * The three-layer data model, built for one job as a proof.
 *
 * Registry: who published what, and which dated release of it we hold.
 * Facts: one number per row, keyed by occupation, place and period, each
 * pointing at a release.
 * Claims: a report's conclusion in its own words, with the page, the shared
 * question it answers and how it relates to the other answers.
 *
 * All three are owned by the regional economic data store, a separate
 * repository (ford-at-home/regional-economic-data), and
 * copied here byte for byte by scripts/pin-model.mjs (see model.lock.json).
 * Nothing in this module computes a figure, and nothing here is edited by
 * hand. docs/data-model-portrait.md is the design.
 */
export type Publisher = { id: string; name: string; kind: string };
export type Source = {
  id: string;
  publisher: string;
  name: string;
  url: string;
  license: string;
  cadence: string;
};
export type Release = {
  id: string;
  source: string;
  label: string;
  period?: string;
  published?: string;
  retrieved: string;
  url?: string;
  note?: string;
  sha256?: string;
};
export type Subject = { type: "occupation" | "industry" | "place" | "organization"; code: string };
export type Observation = {
  subject: Subject;
  domain: string;
  place: string;
  period: string;
  measure: string;
  value: number;
  unit: string;
  release: string;
  note?: string;
};
export type Program = {
  subject: Subject;
  domain: string;
  provider: string;
  program: string;
  city: string;
  zip: string;
  richmondArea: boolean;
  onlineOnly: boolean;
  format: string | null;
  credential: string | null;
  tuition: number | null;
  served: number | null;
  completed: number | null;
  medianEarningsSecondQuarterAfterExit: number | null;
  release: string;
};
export type Relation = { to: string; kind: "agrees" | "contradicts" | "qualifies"; note: string };
export type ReportClaim = {
  id: string;
  /** Set where the claim answers a shared question; most claims from a whole reading do not. */
  question?: string;
  release: string;
  /** A sentence. On a graphic the store records `parts` instead. */
  quote?: string;
  parts?: string[];
  page: number | null;
  locator?: string;
  kind: string;
  domain: string;
  about: { subject?: Subject; place: string; population: string };
  direction: string;
  cites: string[];
  relations: Relation[];
  standing: "proposed" | "checked";
  check?: { on: string; textSha256?: string; against?: string; by?: string };
};
export type Question = { id: string; text: string };

export const registry = registryJson as {
  domains: { id: string; name: string; covers: string }[];
  places: { id: string; name: string; definedBy?: string }[];
  publishers: Publisher[];
  sources: Source[];
  releases: Release[];
};
export const observations = observationsJson.observations as Observation[];
export const programs = observationsJson.programs as Program[];
export const questions = claimsJson.questions as Question[];
export const reportClaims = claimsJson.claims as ReportClaim[];

const isOccupation = (s: Subject | undefined, soc: string) =>
  s?.type === "occupation" && s.code === soc;
/** Claims that answer a shared question with a sentence: the ones a job page can quote. */
export const answers = reportClaims.filter(
  (c): c is ReportClaim & { question: string; quote: string } =>
    c.question != null && c.quote != null,
);

export type Provenance = { release: Release; source: Source; publisher: Publisher };

export function provenance(releaseId: string): Provenance {
  const release = registry.releases.find((r) => r.id === releaseId);
  const source = release && registry.sources.find((s) => s.id === release.source);
  const publisher = source && registry.publishers.find((p) => p.id === source.publisher);
  if (!release || !source || !publisher) throw new Error(`Unregistered release: ${releaseId}`);
  return { release, source, publisher };
}

/** Occupations the model holds facts for. One, while this is a proof. */
export const MODELLED_OCCUPATIONS: readonly string[] = [
  ...new Set(
    observations.filter((o) => o.subject.type === "occupation").map((o) => o.subject.code),
  ),
];

/**
 * Everything the model holds about one occupation, with each row's source
 * written out so a reader of the response never has to make a second request
 * to learn where a number came from.
 */
export function occupationRecord(soc: string) {
  if (!MODELLED_OCCUPATIONS.includes(soc)) return null;
  const title = occupations.find((o) => o.code === soc)?.title ?? soc;
  const cite = (releaseId: string) => {
    const { release, source, publisher } = provenance(releaseId);
    return {
      publisher: publisher.name,
      source: source.name,
      release: release.label,
      url: release.url ?? source.url,
      license: source.license,
      retrieved: release.retrieved,
    };
  };
  const mine = observations.filter((o) => isOccupation(o.subject, soc));
  // A question belongs to the job when any answer to it is about the job.
  const asked = questions.filter((q) =>
    answers.some((c) => c.question === q.id && isOccupation(c.about.subject, soc)),
  );
  return {
    occupation: { soc, title },
    observations: mine.map((o) => ({ ...o, cite: cite(o.release) })),
    programs: programs
      .filter((p) => isOccupation(p.subject, soc))
      .map((p) => ({ ...p, cite: cite(p.release) })),
    questions: asked.map((q) => ({
      ...q,
      claims: answers
        .filter((c) => c.question === q.id)
        .map((c) => ({ ...c, cite: cite(c.release) })),
    })),
    notes: [
      "A claim with standing “proposed” has not been checked against the report's text and should not be shown as a quotation.",
      "A count of −1 in the training file means withheld; it is returned as null.",
    ],
  };
}

export type OccupationRecord = NonNullable<ReturnType<typeof occupationRecord>>;
