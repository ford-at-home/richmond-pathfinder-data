/**
 * Single source of truth for site identity and navigation.
 * Change the project name here and it updates everywhere.
 */

/** The published address. Canonical links and the sitemap are built from it. */
export const SITE_ORIGIN = "https://workforcerichmond.org";

export const siteConfig = {
  name: "Richmond Workforce Transition",
  shortName: "RWT",
  tagline:
    "Explore Greater Richmond jobs where workers already use AI and discover nearby occupations that pay more with less AI exposure.",
  region: "Richmond, VA metropolitan statistical area (BLS 40060)",
  /** Remaining gaps (employer/worker demos, capacity calculator, locality map) stay labelled. */
  isScaffold: false,
} as const;

export type NavItem = {
  label: string;
  to: string;
  description: string;
};

export const primaryNav: NavItem[] = [
  {
    label: "Find your job",
    to: "/",
    description:
      "See whether AI is already in a job, and which nearby jobs pay more and use it less.",
  },
  {
    label: "Tested routes",
    to: "/routes",
    description: "Moves out of shrinking jobs, tested against hiring and starting pay.",
  },
  {
    label: "Evidence",
    to: "/research",
    description: "Reports, the published pair table, geography, and method.",
  },
  {
    label: "Feedback",
    to: "/feedback",
    description: "Send a correction, question, or comment about this project.",
  },
];

/**
 * Which menu item a page belongs under, so the menu shows where the reader is
 * on every page and not only on the four it links to.
 */
export function sectionOf(pathname: string): string {
  if (pathname === "/" || pathname.startsWith("/job/")) return "/";
  if (pathname.startsWith("/routes")) return "/routes";
  if (pathname.startsWith("/feedback")) return "/feedback";
  if (EVIDENCE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return "/research";
  }
  return "";
}

/** Pages kept under Evidence in the menu. An address outside every list has no section. */
const EVIDENCE_PATHS = [
  "/research",
  "/report",
  "/methodology",
  "/data",
  "/transition-map",
  "/transition-capacity",
  "/richmond-region",
];
