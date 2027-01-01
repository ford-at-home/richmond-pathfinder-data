/**
 * Confirms that every quoted claim appears word for word in the report it names.
 *
 * A model may propose a claim. This script is what lets it be shown: it finds
 * the quote in a local copy of the report's text, on the stated page where the
 * text has pages, and records the text's hash. A claim with no local text, or
 * whose quote is not found, is left "proposed" and the run says so.
 *
 * Run: node scripts/model/check-quotes.mjs <folder of report texts>
 * The folder holds one file per release, named <release id>.txt. Report texts
 * are not committed: most are under copyright.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const file = join(ROOT, "src", "content", "data", "model", "claims.json");
const texts = process.argv[2];
if (!texts) throw new Error("Give the folder that holds the report texts.");

/** Layout is not wording: spacing, markdown emphasis and the shape of a dash or quote mark are ignored. */
const flat = (s) =>
  s
    .normalize("NFKC")
    .replace(/[*_]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/\s+/g, "");

/** Pages of a text: form feeds from a PDF, or a running header that carries the page number. */
function pagesOf(text) {
  if (text.includes("\f")) return text.split("\f").map((body, i) => ({ page: i + 1, body }));
  const marks = [...text.matchAll(/Barometer (\d+) \*\*PwC/g)];
  if (marks.length === 0) return null;
  return marks.map((m, i) => ({
    page: Number(m[1]),
    body: text.slice(m.index, marks[i + 1]?.index ?? text.length),
  }));
}

const data = JSON.parse(readFileSync(file, "utf8"));
const today = new Date().toISOString().slice(0, 10);
let checked = 0;
const problems = [];

for (const c of data.claims) {
  const path = join(texts, `${c.release}.txt`);
  if (!existsSync(path)) {
    c.standing = "proposed";
    delete c.check;
    problems.push(`${c.id}: no local text for ${c.release}; left proposed`);
    continue;
  }
  const buf = readFileSync(path);
  const text = buf.toString("utf8");
  const pages = pagesOf(text);
  const scope = c.page != null && pages ? (pages.find((p) => p.page === c.page)?.body ?? "") : text;
  if (c.page != null && !pages) {
    c.standing = "proposed";
    delete c.check;
    problems.push(`${c.id}: a page is given but the text has no pages`);
    continue;
  }
  if (!flat(scope).includes(flat(c.quote))) {
    c.standing = "proposed";
    delete c.check;
    problems.push(`${c.id}: quote NOT FOUND${c.page != null ? ` on page ${c.page}` : ""}`);
    continue;
  }
  const sha = createHash("sha256").update(buf).digest("hex");
  // Keep the first date a given text was checked, so a re-run changes nothing.
  c.check = { on: c.check?.textSha256 === sha ? c.check.on : today, textSha256: sha };
  c.standing = "checked";
  checked += 1;
}

writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
console.log(`${checked} of ${data.claims.length} claims checked word for word.`);
for (const p of problems) console.log("  " + p);
