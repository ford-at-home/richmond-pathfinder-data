/**
 * Copies the data model's published files from a commit of the regional economic
 * data store, byte for byte, and records the commit and each file's SHA-256.
 *
 * The store owns the registry, the facts and the claims. This site renders
 * them and adds no number or quotation of its own: change them in the store,
 * then run this.
 *
 * Run: node scripts/pin-model.mjs
 * Override source: DATA_STORE=/path/to/regional-economic-data
 * Override commit: DATA_STORE_REF=<sha or branch> (default HEAD)
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const clone = process.env.DATA_STORE ?? join(ROOT, "..", "regional-economic-data");
const wanted = process.env.DATA_STORE_REF ?? "HEAD";
const out = join(ROOT, "src", "content", "data", "model");
// answers.json is the store's small cut of its claims: those that answer a named question.
const FILES = ["registry.json", "observations.json", "answers.json"];

if (!existsSync(join(clone, ".git"))) {
  throw new Error(
    `No data store at ${clone}\nSet DATA_STORE to the repository root. This script has no fallback.`,
  );
}

const git = (...args) => execFileSync("git", ["-C", clone, ...args], { maxBuffer: 64 << 20 });
const ref = git("rev-parse", `${wanted}^{commit}`).toString().trim();

mkdirSync(out, { recursive: true });
const files = {};
for (const name of FILES) {
  const bytes = git("show", `${ref}:dist/${name}`);
  writeFileSync(join(out, name), bytes);
  files[name] = createHash("sha256").update(bytes).digest("hex");
}
writeFileSync(
  join(out, "model.lock.json"),
  JSON.stringify({ store: "ford-at-home/regional-economic-data", ref, files }, null, 2) + "\n",
);
console.log(`Pinned the data model at ${ref.slice(0, 7)}: ${FILES.join(", ")}`);
