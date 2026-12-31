/**
 * The tested routes, read from the analysis repository's own page export.
 *
 * `data/source/routes/page.json` is a byte-for-byte copy of
 * `output/routes_page/page.json` at the commit in `routes.lock.json`. Every
 * sentence and number on /routes was written and checked upstream; this module
 * shapes the file and adds nothing. Refresh with `node scripts/pin-routes.mjs`.
 */
import raw from "../../data/source/routes/page.json";
import lock from "./data/routes.lock.json";

export type TestedRoute = {
  src: string;
  src_lost: number;
  dst: string;
  dst_title: string;
  grade: "A" | "B" | "C";
  via: string | null;
  dst_emp: number;
  dst_added: number;
  dst_p25: number | null;
  dst_median: number | null;
  gain_mean: number | null;
  gain_entry: number | null;
  test_growth: boolean;
  test_entry: boolean;
  passes_both: boolean;
  openings_est: number | null;
  usable: boolean;
};

export type RouteSource = {
  src: string;
  title: string;
  lost: number;
  median: number | null;
};

export type RouteTraining = {
  name: string;
  provider: string | null;
  cost: number | string | null;
  months: number | string | null;
  url: string | null;
  as_of: string | null;
};

export type RoutePosting = {
  employer: string;
  title: string;
  pay: string | null;
  posted: string | null;
  url: string | null;
  status: string | null;
  accepts_clerical_experience: boolean | null;
};

export type RouteFacts = {
  entry_education: string | null;
  months_training_min: number | null;
  months_training_max: number | null;
  cost_min: number | null;
  cost_max: number | null;
  licence: string | null;
  plain_note: string | null;
  training: RouteTraining[];
  postings: RoutePosting[];
};

export type RoutesData = {
  sources: RouteSource[];
  routes: TestedRoute[];
  facts: Record<string, RouteFacts>;
};

const PROSE = [
  "headline",
  "standfirst",
  "baseline",
  "intro",
  "checks",
  "limits",
  "method",
] as const;

export type RoutesProse = Record<(typeof PROSE)[number], string>;

function loadProse(): RoutesProse {
  const page = raw as Record<string, unknown>;
  const out = {} as RoutesProse;
  for (const key of PROSE) {
    const value = page[key];
    if (typeof value !== "string" || value === "") {
      throw new Error(`The routes export has no "${key}". The analysis changed its page format.`);
    }
    out[key] = value;
  }
  return out;
}

function loadData(): RoutesData {
  const data = (raw as { data?: Partial<RoutesData> }).data;
  if (!data?.sources?.length || !data.routes?.length || !data.facts) {
    throw new Error("The routes export has no sources, routes or facts.");
  }
  return { sources: data.sources, routes: data.routes, facts: data.facts };
}

export const routesProse = loadProse();
export const routesData = loadData();

/** The standfirst arrives as one paragraph of HTML; the page header wants its text. */
export const routesLead = routesProse.standfirst.replace(/<[^>]+>/g, "").trim();

export const routesPin = lock;
export const routesPinShort = lock.ref.slice(0, 12);
export const routesPinDate = lock.pinnedAt.slice(0, 10);
export const routesPinUrl = `https://github.com/${lock.repo}/commit/${lock.ref}`;
