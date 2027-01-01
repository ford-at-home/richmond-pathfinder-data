# Data baseline, version 1

Checked 2027-01-01. This is the first list of outside data the project can use and
the organization to cite for each. It covers sources beyond the pinned analysis in
`data/source/`, which has its own register in `data/source/docs/data-sources.md`.

Each source has one of three standings:

- **Verified**: the file was downloaded on the check date, opened, and joined to the
  39 starting jobs by occupation code.
- **Page confirmed**: the publisher's page was read on the check date and shows the
  data, but no file was pulled and the join is untested.
- **Not usable yet**: the reason is given.

A source is "maintained" when its publisher has a stated release rhythm and the
latest release is inside it.

## Verified

| Source | Cite as | What it holds | Updates | Latest checked | Terms | Join to the 39 jobs |
|---|---|---|---|---|---|---|
| Occupational Employment and Wage Statistics, metropolitan file | U.S. Bureau of Labor Statistics | Employment, mean pay, and pay at the 10th, 25th, 50th, 75th and 90th percentiles for each occupation in each metro area | Yearly, May reference date | May 2025, released 2026-05-15 | U.S. government work | Already joined in the analysis. The percentile columns (`A_PCT10` to `A_PCT90`, `A_MEDIAN`) are in the file the study holds and are not yet published on the site |
| Eligible Training Provider results (form ETA-9171) | U.S. Department of Labor, Employment and Training Administration | Every training program approved for federal workforce funding: provider, program, tuition, length, up to three target occupations, completions, employment and median earnings | Yearly | Programs approved as of 2025-06-30 | U.S. government work | 77,085 programs; 2,227 in Virginia; 283 in the Richmond area; those 283 name 14 of the 39 jobs. Earnings are present on 50 of the 283 |
| IPEDS Completions | National Center for Education Statistics | Awards by institution, field of study (CIP code) and award level | Yearly | 2024-25, provisional, released 2026-07-28 | U.S. government work | 307,707 rows. Joins by field of study, so it needs the federal CIP-to-SOC crosswalk |
| O*NET database | U.S. Department of Labor, O*NET Resource Center | Skills, tasks, technology, job zones and related occupations | Quarterly; main update in the third quarter | 31.1 | CC BY 4.0 | Already joined in the analysis at an earlier release |
| Anthropic Economic Index, job exposure | Anthropic | Observed AI exposure by occupation | Monthly since December 2026, about 45 days after month end | `labor_market_impacts/2026_12` | CC BY (data) | 756 occupations; 39 of 39 |
| Working with AI, applicability scores | Microsoft Research (Tomlinson, Jaffe, Wang, Counts, Suri) | AI applicability by occupation, from Copilot use | Revised with the paper | v1.1 | CC BY 4.0 | 785 occupations; 39 of 39 |
| American Community Survey, public use microdata | U.S. Census Bureau | One row per surveyed person: occupation, sub-county area, pay, age, education, race, sex | Yearly | 2024 one-year file; 2025 date not yet set | U.S. government work | 89,404 Virginia persons; 30 of 39 jobs match exactly. The other nine are grouped into broader Census codes and need the Census occupation crosswalk |

## Page confirmed

| Source | Cite as | What it holds | Updates | What is not yet known |
|---|---|---|---|---|
| High Demand Occupations list and dashboard | Virginia Office of Education Economics | Employment, median pay, yearly openings and a five-year projection by occupation for the Capital Region, with FastForward, G3 and apprenticeship flags | Yearly, January | Whether the list can be downloaded as a file. The page shows a dashboard only |
| WARN notices | Virginia Works | Closing and layoff notices by employer, date and region | As notices arrive | The page offers "Download filtered list". The file was not pulled and it carries no occupation code |
| Post-completion wages of graduates | State Council of Higher Education for Virginia | Earnings 18 months, five and eight years after each Virginia program | Recurring; guide page last modified 2024-03-22 | Download format and the latest cohort |
| Registered apprenticeship statistics | U.S. Department of Labor | Apprentices, programs and completions by state | Ongoing | The page shows dashboards; no file was found |

## Not usable yet

| Source | Why |
|---|---|
| Virginia occupational projections for the Capital Region | Virginia Works' own Richmond profile says "no data available" for occupations at this level and falls back to statewide figures. The state open data portal refused automated reading |
| Occupation-to-occupation moves from resumes (Schubert, Stansbury and Taska) | A one-time research release, not updated |
| Census Job-to-Job Flows | Maintained quarterly, but counts moves between industries, not occupations |
| AI exposure scores by Felten, Raj and Seamans, and by Eloundou and others | One-time releases |
| Job postings | No free maintained source was found |

## Organizations that publish on a rhythm

These publish conclusions, not only tables. They are the input to the claims layer
described in `docs/data-model-portrait.md`.

| Organization | Publication | Rhythm | Latest seen |
|---|---|---|---|
| Stanford Institute for Human-Centered AI | AI Index Report (Economy chapter, jobs section); raw data published alongside; CC BY-ND | Yearly | 2026 |
| PwC | Global AI Jobs Barometer | Yearly, June | 2026 |
| Microsoft | Work Trend Index annual report | Yearly, May | 2026 |
| Virginia Works | Occupational Employment and Wage Report | Yearly, June | 2025 data, June 2026 |
| Virginia Board of Workforce Development | Annual report to the Governor | Yearly, December | Program year 2025 |
| Virginia Office of Education Economics | High Demand Occupations list | Yearly, January | 2026 |
| Greater Richmond Partnership | Annual report, and a live data dashboard | Yearly, September | 2024-25 |
| PlanRVA | Work program annual report; workforce and occupation dashboards | Yearly | Fiscal year 2026 |
| International Monetary Fund | AI Jobs and Productivity dataset, with an API | Yearly | 2026 |
| Anthropic | Economic Index reports | Periodic, with monthly data | December 2026 |

## Cautions found while checking

- The training provider file's tuition field has implausible values (one Richmond-area
  program lists a cost of 8). It needs a range check before any price is shown.
- The same file writes occupation codes in two forms (`29-2072` and `15-121200`).
- The Census data API now requires a key for every query. The bulk files do not.
- The Bureau of Labor Statistics site refused automated downloads on the check date.
  The study already holds the file.
- Several web results were unofficial resellers of these same public files. None is
  listed here.
- The license of each annual report was read only for Stanford's. Quoting a finding
  with attribution is different from republishing a report's data, and the second
  needs each publisher's terms read first.
