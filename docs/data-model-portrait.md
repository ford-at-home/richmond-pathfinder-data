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

| Key | Standard | Example | Where it gets hard |
|---|---|---|---|
| Occupation | 2018 federal occupation code, six digits | `43-6014` | Census groups some jobs into broader codes: 30 of the 39 starting jobs match exactly. The training provider file writes codes two ways |
| Place | Federal area codes: metro, county, sub-county survey area | `40060` | Workforce regions and planning districts are groups of counties and need a lookup |
| Period | The date the data describes, stored apart from the date it was released | `2025-05` | May 2025 wages were released in May 2026 |

## Layer 1: registry

- `publisher`: name, type, its own description of its mission, stated funders.
- `source`: a dataset or a report series, its publisher, its release rhythm.
- `release`: one dated edition: address, date fetched, file fingerprint, terms of use.

Adding a year of data adds one release and loads its rows. Nothing already loaded is
overwritten, so an old answer can be reproduced.

## Layer 2: facts

`observation`: occupation, place, period, measure, value, release.

| occupation | place | period | measure | value | release |
|---|---|---|---|---|---|
| 15-1252 | 40060 | 2025-05 | employment | 7,680 | oews-2025 |
| 15-1252 | 40060 | 2025-05 | mean_pay | 139,340 | oews-2025 |

A `measure` is defined once: name, unit, and whose definition it follows. Two AI
scores from two publishers are two measures and are never averaged into one.

Two things get their own tables: `program` (provider, cost, length, target
occupations) and `occupation_link` (related on paper; tested in the December study).

## Layer 3: claims

| Field | What it holds |
|---|---|
| Quote and page | The publisher's exact words and where they appear |
| Question | The shared question it answers, written once and reused across publishers |
| About | The occupations, places and periods it covers, using the spine |
| Direction | Up, down, no change or mixed, for the measure the question asks about |
| Cites | The releases it rests on, where the report names them |
| Relation | Agrees with, contradicts or qualifies another claim on the same question |
| Standing | Proposed by a model, or checked by a person against the page |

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

| Request | Returns |
|---|---|
| `/occupations/15-1252` | The job and its latest facts, each with its release |
| `/observations?occupation=&place=&measure=` | Rows from the facts table |
| `/sources` | The registry: publishers, releases, terms, last checked |
| `/questions` | The shared questions, with a count of claims by direction |
| `/questions/{id}/claims` | Every claim on a question, grouped by direction |
| `/claims?occupation=15-1252` | Everything any report has concluded about one job |

## Open decisions

- Who writes the shared questions, and how many to start with.
- Whether a claim no person has checked is ever shown, and how it is marked.
- Each annual report's terms for quoting and for reusing its figures.
- Where this lives: beside the analysis, or in a repository of its own.
