/**
 * Copies the tested-routes export and its report from a commit of the analysis
 * repository, byte for byte, and records the commit and each file's SHA-256.
 *
 * The analysis writes the prose and data behind its route finder to
 * `output/routes_page/page.json`. This site renders that file and adds no
 * sentence or number of its own to it.
 *
 * Run: node scripts/pin-routes.mjs
 * Override source: ANALYSIS_REPO=/path/to/richmond-ai-impact-analysis
 * Override commit: ANALYSIS_REF=<sha or branch> (default origin/main)
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "hack4rva/richmond-ai-impact-analysis";
const clone =
  process.env.ANALYSIS_REPO ?? join(ROOT, "..", "workforce-rva", "richmond-ai-impact-analysis");
const wanted = process.env.ANALYSIS_REF ?? "origin/main";

const FILES = {
  "output/routes_page/page.json": join(ROOT, "data", "source", "routes", "page.json"),
  "reports/tested-routes.md": join(ROOT, "data", "source", "reports", "tested-routes.md"),
};

if (!existsSync(join(clone, ".git"))) {
  throw new Error(
    `No analysis clone at ${clone}\nSet ANALYSIS_REPO to the repository root. This script has no fallback.`,
  );
}

const git = (...args) => execFileSync("git", ["-C", clone, ...args], { maxBuffer: 64 << 20 });
const ref = git("rev-parse", `${wanted}^{commit}`).toString().trim();

const files = {};
for (const [path, out] of Object.entries(FILES)) {
  const bytes = git("show", `${ref}:${path}`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, bytes);
  files[path] = createHash("sha256").update(bytes).digest("hex");
}

const page = JSON.parse(git("show", `${ref}:output/routes_page/page.json`).toString("utf8"));
const lock = {
  repo: REPO,
  ref,
  refName: wanted.replace(/^origin\//, ""),
  pinnedAt: new Date().toISOString(),
  routeCount: page.data.routes.length,
  sourceCount: page.data.sources.length,
  // The job pages link to the finder for these codes without loading the export.
  sources: page.data.sources.map((s) => s.src).sort(),
  files,
};
writeFileSync(
  join(ROOT, "src", "content", "data", "routes.lock.json"),
  `${JSON.stringify(lock, null, 2)}\n`,
);
console.log(`Pinned ${Object.keys(files).length} files from ${REPO} at ${ref}`);
