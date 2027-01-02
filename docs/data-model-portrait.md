# Data model portrait, version 1

Written 2027-01-01. Nothing here is built. It describes how the sources in
`docs/data-baseline.md` could be organized behind one API. The same portrait, with
its diagram, is published as a private page titled "Workforce data model portrait".

## Three layers

1. **Registry**: who published what, and when. Publisher, source, release.
2. **Facts**: one number per row, keyed by occupation, place and period.
3. **Claims**: what reports conclude, stored as quoted sentences that cite the facts
   and can agree with or contradict each other.

Every number traces up to a dated release. Every conclusion traces down to the
numbers it cites and across to other conclusions on the same question.

## The spine

| Key        | Standard                                                                | Example   | Where it gets hard                                                                                                                     |
| ---------- | ----------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Occupation | 2018 federal occupation code, six digits                                | `43-6014` | Census groups some jobs into broader codes: 30 of the 39 starting jobs match exactly. The training provider file writes codes two ways |
| Place      | Federal area codes: metro, county, sub-county survey area               | `40060`   | Workforce regions and planning districts are groups of counties and need a lookup                                                      |
| Period     | The date the data describes, stored apart from the date it was released | `2025-05` | May 2025 wages were released in May 2026                                                                                               |

## Layer 1: registry

- `publisher`: name, type, its own description of its mission, stated funders.
- `source`: a dataset or a report series, its publisher, its release rhythm.
- `release`: one dated edition: address, date fetched, file fingerprint, terms of use.

Adding a year of data adds one release and loads its rows. Nothing already loaded is
overwritten, so an old answer can be reproduced.

## Layer 2: facts

`observation`: occupation, place, period, measure, value, release.

| occupation | place | period  | measure    | value   | release   |
| ---------- | ----- | ------- | ---------- | ------- | --------- |
| 15-1252    | 40060 | 2025-05 | employment | 7,680   | oews-2025 |
| 15-1252    | 40060 | 2025-05 | mean_pay   | 139,340 | oews-2025 |

A `measure` is defined once: name, unit, and whose definition it follows. Two AI
scores from two publishers are two measures and are never averaged into one.

Two things get their own tables: `program` (provider, cost, length, target
occupations) and `occupation_link` (related on paper; tested in the December study).

## Layer 3: claims

| Field          | What it holds                                                             |
| -------------- | ------------------------------------------------------------------------- |
| Quote and page | The publisher's exact words and where they appear                         |
| Question       | The shared question it answers, written once and reused across publishers |
| About          | The occupations, places and periods it covers, using the spine            |
| Direction      | Up, down, no change or mixed, for the measure the question asks about     |
| Cites          | The releases it rests on, where the report names them                     |
| Relation       | Agrees with, contradicts or qualifies another claim on the same question  |
| Standing       | Proposed by a model, or checked by a person against the page              |

### One question, three publishers

Is employment falling in the jobs most exposed to AI?

- **Down, for the young.** "Employment for software developers ages 22 to 25 has
  fallen nearly 20% from 2024." Stanford HAI, AI Index Report 2026.
- **Up.** "greater AI exposure is linked to headcount growth, not decrease". PwC,
  2026 Global AI Jobs Barometer, built on job advertisements.
- **No relationship found.** "Exposure does not predict whether an occupation
  declines". This project's Richmond analysis, built on federal wage survey counts.

The two outside quotes were read in search excerpts on 2027-01-01, not in the full
reports. In the model they would be marked proposed.

### Describing the publisher without judging it

The model records what an organization states about itself: its type, its mission in
its own words, its funders, and whether it sells a product the conclusion favors. A
label such as conservative or progressive is stored only as another named party's
rating. The project never assigns one.

### How a report becomes claims

1. A new edition is registered as a release, with its file fingerprint.
2. A model reads it and proposes claims, each with an exact quote and page number.
3. A script confirms every quote appears word for word in the file. One that does
   not match is dropped.
4. A person checks the question, direction and citations, and marks the claim checked.
5. Next year's edition is read the same way and compared with last year's claims.

The model's reading is the only step that can vary between runs. The quote check
pins it to the page.

## What the API would answer

| Request                                     | Returns                                                   |
| ------------------------------------------- | --------------------------------------------------------- |
| `/occupations/15-1252`                      | The job and its latest facts, each with its release       |
| `/observations?occupation=&place=&measure=` | Rows from the facts table                                 |
| `/sources`                                  | The registry: publishers, releases, terms, last checked   |
| `/questions`                                | The shared questions, with a count of claims by direction |
| `/questions/{id}/claims`                    | Every claim on a question, grouped by direction           |
| `/claims?occupation=15-1252`                | Everything any report has concluded about one job         |

## Open decisions

- Who writes the shared questions, and how many to start with.
- Whether a claim no person has checked is ever shown, and how it is marked.
- Each annual report's terms for quoting and for reusing its figures.
- Where this lives: beside the analysis, or in a repository of its own.

## The one-job proof (built 2027-01-01)

The model is built for one job, Software Developers, to find out whether it
holds before it is widened.

- **Registry and facts:** the store's `facts/build.py` reads the publishers'
  files and writes the registry and the facts. 18 facts and 22 Virginia training programs, each
  pointing at a release with the file's hash.
- **Claims:** `claims/claims.json` in the store holds ten quoted conclusions
  on two questions. The store's `claims/check.py` found nine word for word in
  the report texts, on the stated pages. The tenth (Cui and co-authors) was
  left "proposed" until 2027-01-02, when its quote was found in the journal's
  abstract; it is now checked and on the page.
- **One address:** `/api/occupations/15-1252` returns all of it, with the
  source written on every row. Any other code answers 404.
- **On the site:** the job page carries "What published reports say about this
  job", built from the checked claims only.

What the proof turned up:

1. **A publisher put out a new release and nothing on our side noticed.**
   Anthropic published a second `job_exposure.csv` on 16 December 2026
   ("Update observed exposure with improved O\*NET task matching"), in a
   folder dated 2026_12 beside the March one. 91 of 756 occupations differ, 90
   of them upward. Software Developers went from 0.288 to 0.6894. Fifteen
   occupations cross the study's 0.25 line in the December file that did not
   in March; none of the 39 starting jobs falls below it. The study is built
   on the March file, which is still published unchanged. The registry keeps
   both as separate releases. (An earlier version of this note said the file
   had been revised in place. That was wrong: an old download address had
   stopped working, and the March file had moved, not changed.)
2. **One report can disagree with itself.** Stanford's summary dates the fall
   in young developers' employment "from 2024"; its chapter dates the same
   fall "from its 2022 peak". Both are stored, linked as "qualifies".
3. **A contradiction is usually a difference in who was counted.** PwC's
   "headcount growth, not decrease" counts whole companies; Stanford counts
   developers aged 22 to 25. Every relation carries a sentence saying so.
4. **No program in the federal training file that names this job is in the
   Richmond area** (by provider ZIP code). Six of the 22 are online only, and
   one reports earnings.
5. **The PwC report could not be downloaded directly** (its site refuses
   automated requests). Its text was read through a fetch service, with page
   numbers taken from the running header. The other texts are direct
   downloads.

Not in the proof: college completions, Census microdata and O\*NET, which need
a program-to-occupation crosswalk or a broader occupation code first.

## The store has its own home (2027-01-01)

The registry, the pull and watch scripts, the facts builder, the claims and the
quote check moved to a separate repository, `regional-economic-data`, so they outlive
this site. This site copies the store's three published files at a pinned
commit with `node scripts/pin-model.mjs` and edits none of them. The store's
`pulls/watch.py` compares each watched publisher file with the hash in the
registry and lists new dated releases. The store is a local repository until
Ford decides where it is published.

## Wider than workforce (2027-01-01)

The store is regional economic data, and workforce is one domain of it. It is
public at `ford-at-home/regional-economic-data`. Rows are keyed by subject,
place, period and domain, and a report is read whole: every page accounted
for, every statement recorded, in whatever domain it falls. The first whole
reading is the Greater Richmond Partnership's annual report for fiscal year
2024-2025: 8 pages, 68 claims in six domains. The reading rules are in the
store, `claims/READING.md`. This site shows only the claims that answer a
question about one of its jobs.

On the December exposure release: the study stays on the March file for now.
Applied to Richmond's 2025 employment, the December scores put 84 occupations
at or above 0.25 where March puts 71, holding 148,310 jobs against 143,640
(25.4% of the total against 24.6%). Two of the thirteen newcomers are in the
site's four families: Insurance Claims and Policy Processing Clerks (1,530
jobs) and Loan Officers (1,480). A full re-run could not be done from the
study's clone as it stands: its first step needs a cached table that is not in
the repository, and its third needs an output file that is not either.

## Eight reports read whole (2027-01-01)

The store now holds 4,998 claims from twelve reports, 4,517 checked word for
word. Eight were read whole under `claims/READING.md` (72 rules, each from
something a reader met; the record is `claims/LESSONS.md` in the store): the
Greater Richmond Partnership and PlanRVA annual reports, the Virginia Board of
Workforce Development annual report, the Virginia Works wage report, PwC's Jobs
Barometer (from text alone; the publisher blocks the file), Anthropic's December
Economic Index report, Microsoft's Work Trend Index, and the Economy chapter of
Stanford's AI Index. The store records 886 links between claims, 47 of them
contradictions, most of them a report disagreeing with itself.

Update, 2027-01-02 (later the same day): the Stanford AI Index is now read
whole, all 425 pages, by 27 readers in four rounds. The store holds 17,985
claims; 17,984 are checked: 15,283 word for word against the text and 2,701,
whose words exist only inside pictures, by a second reader against the page
image. One stays unchecked because a data dot covers a digit. Links between
claims: 5,118, of them 385 contradictions, nearly all a report disagreeing with
itself.

This site pins `dist/answers.json`, the small cut of claims that answer a named
question, not the whole store.
