<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

The public door is **Find your job** (`/`): 39 exposed starting jobs in the four
families that hold three-quarters of Richmond's measured AI use. `/job/$soc`
shows the next jobs that pay more and use AI less.

Do not restore six equal research peers as primary nav. It holds four items:
Find your job, Tested routes (`/routes`), Evidence and Feedback. Evidence lives at
`/research`. `/transition-map` is the 28-row published pair table, not the
front-door engine. Do not fill the capacity calculator or invent occupation ×
locality rows. Do not copy mock destinations. Refresh the route slice with
`node scripts/pin-workforce.mjs` until phase C lands.

Job-screen sentences are built in `src/content/screen/card.ts`, not written into
JSX, and each one names a claim in `src/content/claims.ts`. A sentence added to a
component is invisible to `scripts/build-appendix.ts` and has no audit row.
`tests/screen-copy.test.ts` runs the pre-publish checklist over all 39 cards:
never print the exposure score, every number gets a noun, every pay figure says
it is an average, every empty is a written empty state. Regenerate the appendix
with `bun run appendix` after any copy change.

The public data explorer reads allowlisted pinned CSVs through a public read-only server function and TanStack Query; keep source columns and blank suppressed cells intact in exports so downloads remain auditable.
Explorer filters, sorting, and pagination live in validated URL search parameters so shared links reproduce the same view.

Research findings cite one immutable pinned report URL through the required report citation object; keep dataset source registers separate so a single report citation never hides the underlying evidence.


`/routes` and the Tested Routes report are a byte-for-byte copy of the analysis repository's own page export (`data/source/routes/page.json`, `data/source/reports/tested-routes.md`), pinned in `src/content/data/routes.lock.json` at a later commit than the July analysis pin. Do not write or edit a sentence or number on that page here: change it in the analysis and run `node scripts/pin-routes.mjs`. `tests/routes.test.ts` fails if the copies differ from the lock.

`public/sitemap.xml` is generated from the job and report lists. After adding a job or a report, run `bun run sitemap`; `tests/sitemap.test.ts` fails until the file matches.

Say a thing once per page. On a job screen, how a skill family is built lives in one "Ways to build the skills" entry that rows link to, and a caveat that is the same on every row sits behind a click-to-open `InfoNote` (`src/components/page/InfoNote.tsx`). Evidence pages carry a trail back to `/research` and long pages open with `OnThisPage` (`src/components/page/Wayfinding.tsx`). The menu marks the section a page belongs to through `sectionOf` in `src/config/site.ts`.

The data model under `src/content/data/model/` (registry, facts, and `answers.json`, the store's cut of quoted claims that answer a named question) is a byte-for-byte copy from the separate `regional-economic-data` store, pinned in `model.lock.json`. Do not edit those files or add a fact or quotation here: change the store, run its checks, then `node scripts/pin-model.mjs`. `/api/occupations/$soc` and the job page's "What published reports say" section read only from it, and the page shows only claims whose standing is `checked`.
