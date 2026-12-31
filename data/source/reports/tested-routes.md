# Tested Routes to Better-Paid Work, Richmond Metropolitan Area

Companion to *Transition Capacity in the Richmond Metropolitan Area*. Built by
`scripts/build_routes_page.py`. The figures are recomputed by `scripts/verify.py`.

## Context

A year-end review in The Wall Street Journal (Justin Lahart, "AI's Impact on Jobs Is Becoming
Clearer," 28 December 2026) reports that AI has so far brought a hiring freeze for junior workers
and no mass layoffs, that exposed jobs are often unaffected, that employers lean more on
referrals and experience, and that the clearest job growth is in data-center construction. Those
are the Journal's findings and were not checked here. Richmond's federal counts show something
sharper: customer service representatives fell 26.5% against 9.2% nationally, bookkeeping clerks 31.8% against 8.5% nationally and
receptionists 27.4% against 9.3% nationally between May 2023 and May 2025. None of the 105 routes tested leads into a construction trade, so this report says nothing about data-center work.

## Findings

- 105 routes were tested out of the 33 declining exposed occupations. 39 pass both
  tests: the new job's growth exceeds its sampling error, and its lower-quarter wage is at least
  the old job's median. 14 of those also have a known way in needing 24 months of training
  or less, after routes blocked by experience are removed (`data/routes_facts/experience_blocks.json`).
- Of the 28 routes already published, 10 pass both tests.
- Customer service to claims adjuster gains $35,400 comparing means, and $19,820 comparing the
  old median with the new lower quarter. At the second figure, 580 moves bring
  $11,495,600 a year. The $20 million target is not met or counted here.
- The three clerical occupations lost 7,570 jobs. The jobs their usable routes lead to have an
  estimated 780 openings a year, open to everyone. 500 of them are in one catch-all
  group, Business Operations Specialists, All Other.

## Usable routes

| From | To | Jobs added, 2023 to 2025 | Openings a year, estimated | Starting pay change |
|:---|:---|---:|---:|---:|
| Customer Service Representatives | Claims Adjusters, Examiners, and Investigators | 580 | 100 | $19,820 |
| Customer Service Representatives | Business Operations Specialists, All Other | 280 | 500 | $17,700 |
| Customer Service Representatives | Tax Examiners and Collectors, and Revenue Agents | 30 | 40 | $5,900 |
| Receptionists and Information Clerks | Court, Municipal, and License Clerks | 330 | 80 | $4,070 |
| Receptionists and Information Clerks | Library Technicians | 110 | 60 | $3,550 |
| First-Line Supervisors of Retail Sales Workers | General and Operations Managers | 2,090 | 1,250 | $29,070 |
| Medical Records Specialists | Registered Nurses | 1,960 | 820 | $28,440 |
| Medical Records Specialists | Compliance Officers | 660 | 220 | $10,390 |
| Human Resources Specialists | Human Resources Managers | 120 | 70 | $36,920 |
| Data Entry Keyers | Postal Service Mail Sorters, Processors, and Processing Machine Operators | 120 | 80 | $7,170 |
| Health Information Technologists and Medical Registrars | Registered Nurses | 1,960 | 820 | $27,710 |
| Health Information Technologists and Medical Registrars | Compliance Officers | 660 | 220 | $9,660 |
| Insurance Sales Agents | Insurance Underwriters | 250 | 50 | $3,350 |
| Insurance Sales Agents | Claims Adjusters, Examiners, and Investigators | 580 | 100 | $150 |

## Checks

**Agreement with real job moves: pass, first run.** All five tests fixed in advance passed. The routes are ones real people take, more than the other growing, better-paid jobs on offer. The data is about 16 million US online resumes, 2002 to 2016 (Schubert, Stansbury and Taska). It is national, dated, and tilted to younger, degree-holding workers, so it does not show moves by displaced Richmond workers or what they earned.
Rules and result log: [`docs/routes-holdout-protocol.md`](../docs/routes-holdout-protocol.md).

**Did the work continue under other titles?** Undecided: receptionist work may well have moved into medical-secretary codes, but growth in close neighbours could cover at most about a third of the three losses together, and no employer was found saying it retitled this work.
Detail: [`output/retitle_test.txt`](../output/retitle_test.txt).

**Did a few employers relocate or merge the work?** Not supported. The named office-type events found total 2,340 jobs in all occupations, against a fall of 7,570 in the three. Some clear cases exist, above all Wells Fargo moving 320 operations jobs out of state in 2021, but most events are small, several were transfers to another employer, and no source gives a count for the three occupations. No large local call center or shared-services closure between May 2023 and May 2025 was found. Customer service centers also arrived or grew. This is a failure to find support in the public record, not proof that such moves did not happen.

## Limits

- The data counts jobs, not people. No one has been followed along a route.
- Nothing here shows that AI caused a decline. Exposed does not mean at risk.
- Openings, prices and training times were first read as search result text, then checked
  against the source pages on 2026-12-30. Each item in data/routes_facts carries the verdict
  (confirmed, corrected, not found or unreachable) and the page read. Most job ads first
  listed had closed by then. Employer events in the two open tests are still search result text.
- The openings estimate assumes Richmond turns over at the national rate.
- Short training does not mean no experience is needed. Many postings ask for some.
- Where the new job's sampling error is published as zero, the growth test passes by default.
