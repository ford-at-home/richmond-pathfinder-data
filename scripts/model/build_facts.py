"""Builds the registry and the facts for the one-job proof of the data model.

Reads the publishers' own files from a local folder and writes
src/content/data/model/registry.json and observations.json. Nothing is typed in
by hand: a value that is not in a source file is not written.

Run (python with openpyxl):
  python -I scripts/model/build_facts.py <downloads> <study-repo> <out-dir>

<downloads> holds one folder per source, as docs/data-baseline.md lists them:
  aei/job_exposure.csv  ms/scores.csv  etp/DownloadPrograms.xlsx
<study-repo> is a clone of hack4rva/richmond-ai-impact-analysis.
"""
import csv, hashlib, json, re, sys
from pathlib import Path

import openpyxl

DL, STUDY, OUT = (Path(p) for p in sys.argv[1:4])
SOC = "15-1252"
RICHMOND = "40060"
# Provider ZIP prefixes counted as the Richmond area: Richmond, its suburbs, Petersburg.
RICHMOND_ZIPS = ("230", "231", "232", "238")
TODAY = "2027-01-01"


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


files = {
    "oews-2025-05": STUDY / "data/oesm25ma/MSA_M2025_dl.xlsx",
    "aei-job-exposure-2026-03": STUDY / "data/job_exposure.csv",
    "aei-job-exposure-2026-12": DL / "aei/job_exposure.csv",
    "ms-working-with-ai-1.1": DL / "ms/scores.csv",
    "etp-2027-01": DL / "etp/DownloadPrograms.xlsx",
    "study-2026-07": STUDY / "output/richmond_three_point.csv",
}

publishers = [
    {"id": "bls", "name": "U.S. Bureau of Labor Statistics", "kind": "federal statistical agency"},
    {"id": "dol-eta", "name": "U.S. Department of Labor, Employment and Training Administration", "kind": "federal agency"},
    {"id": "anthropic", "name": "Anthropic", "kind": "AI company"},
    {"id": "microsoft", "name": "Microsoft Research", "kind": "corporate research lab"},
    {"id": "hack4rva", "name": "Richmond AI impact analysis (Hack for RVA)", "kind": "civic volunteer study"},
    {"id": "stanford-hai", "name": "Stanford Institute for Human-Centered AI", "kind": "university institute"},
    {"id": "pwc", "name": "PwC", "kind": "professional services firm"},
    {"id": "metr", "name": "METR (Model Evaluation and Threat Research)", "kind": "nonprofit research organization"},
    {"id": "mgmt-science", "name": "Management Science (INFORMS)", "kind": "peer-reviewed journal"},
]
sources = [
    {"id": "oews", "publisher": "bls", "name": "Occupational Employment and Wage Statistics, metropolitan file", "url": "https://www.bls.gov/oes/tables.htm", "license": "U.S. government work, public domain", "cadence": "yearly"},
    {"id": "etp", "publisher": "dol-eta", "name": "Eligible Training Provider results", "url": "https://www.trainingproviderresults.gov/", "license": "U.S. government work, public domain", "cadence": "yearly"},
    {"id": "aei-job-exposure", "publisher": "anthropic", "name": "Anthropic Economic Index, observed exposure by occupation", "url": "https://huggingface.co/datasets/Anthropic/EconomicIndex", "license": "CC BY (data)", "cadence": "irregular; the file is revised in place"},
    {"id": "ms-working-with-ai", "publisher": "microsoft", "name": "Working with AI, AI applicability scores", "url": "https://github.com/microsoft/working-with-ai", "license": "CC BY 4.0", "cadence": "irregular"},
    {"id": "study", "publisher": "hack4rva", "name": "AI exposure and employment change in the Richmond region", "url": "https://github.com/hack4rva/richmond-ai-impact-analysis", "license": "see repository", "cadence": "irregular"},
    {"id": "ai-index", "publisher": "stanford-hai", "name": "AI Index Report", "url": "https://hai.stanford.edu/ai-index", "license": "CC BY-ND 4.0, as the report states", "cadence": "yearly"},
    {"id": "ai-jobs-barometer", "publisher": "pwc", "name": "Global AI Jobs Barometer", "url": "https://www.pwc.com/gx/en/services/ai/ai-jobs-barometer.html", "license": "all rights reserved; short quotation only", "cadence": "yearly"},
    {"id": "metr-uplift", "publisher": "metr", "name": "Developer productivity studies", "url": "https://metr.org/", "license": "see each paper", "cadence": "irregular"},
    {"id": "cui-field-experiments", "publisher": "mgmt-science", "name": "Cui, Demirer, Jaffe, Musolff, Peng and Salz: three field experiments with software developers", "url": "https://pubsonline.informs.org/doi/full/10.1287/mnsc.2025.00535", "license": "all rights reserved; short quotation only", "cadence": "one paper"},
]
releases = [
    {"id": "oews-2025-05", "source": "oews", "label": "May 2025", "period": "2025-05", "retrieved": "2026-07", "note": "The copy the study holds."},
    {"id": "etp-2027-01", "source": "etp", "label": "Program file as downloaded 1 January 2027", "retrieved": TODAY},
    {"id": "aei-job-exposure-2026-03", "source": "aei-job-exposure", "label": "File created 5 March 2026", "published": "2026-03-05", "retrieved": "2026-07", "note": "The copy the study is built on."},
    {"id": "aei-job-exposure-2026-12", "source": "aei-job-exposure", "label": "File revised 16 December 2026", "published": "2026-12-16", "retrieved": TODAY, "note": "Publisher's commit note: “Update observed exposure with improved O*NET task matching”. Same file name, new values."},
    {"id": "ms-working-with-ai-1.1", "source": "ms-working-with-ai", "label": "Version 1.1", "retrieved": TODAY},
    {"id": "study-2026-07", "source": "study", "label": "Analysis pinned July 2026", "published": "2026-07", "retrieved": "2026-07-31", "url": "https://workforcerichmond.org/research/ai-exposure-and-employment-change"},
    {"id": "ai-index-2026", "source": "ai-index", "label": "2026 report", "period": "2026", "retrieved": TODAY, "url": "https://hai.stanford.edu/assets/files/ai_index_report_2026.pdf"},
    {"id": "ai-jobs-barometer-2026", "source": "ai-jobs-barometer", "label": "2026 report", "period": "2026", "published": "2026-06", "retrieved": TODAY, "url": "https://www.pwc.com/gx/en/issues/artificial-intelligence/job-barometer/2026/2026-global-ai-jobs-barometer-full-report.pdf"},
    {"id": "metr-2025-07", "source": "metr-uplift", "label": "arXiv 2507.09089, July 2025", "published": "2025-07", "retrieved": TODAY, "url": "https://arxiv.org/abs/2507.09089"},
    {"id": "metr-2026-02", "source": "metr-uplift", "label": "Update of 24 February 2026", "published": "2026-02-24", "retrieved": TODAY, "url": "https://metr.org/blog/2026-02-24-uplift-update/"},
    {"id": "cui-2026", "source": "cui-field-experiments", "label": "Management Science, 2026", "published": "2026", "retrieved": TODAY, "url": "https://pubsonline.informs.org/doi/full/10.1287/mnsc.2025.00535"},
]
for r in releases:
    if r["id"] in files:
        r["sha256"] = sha(files[r["id"]])

obs = []


def add(measure, value, unit, release, place, period, **extra):
    obs.append({"occupation": SOC, "place": place, "period": period, "measure": measure, "value": value, "unit": unit, "release": release, **extra})


# 1. Pay and employment, Richmond metro, May 2025.
wb = openpyxl.load_workbook(files["oews-2025-05"], read_only=True)
it = wb[wb.sheetnames[0]].iter_rows(values_only=True)
hdr = list(next(it))
row = next(d for d in (dict(zip(hdr, r)) for r in it) if str(d["AREA"]) == RICHMOND and d["OCC_CODE"] == SOC)
for col, measure, unit in [
    ("TOT_EMP", "employment", "jobs"), ("A_MEAN", "pay.mean", "USD a year"),
    ("A_PCT10", "pay.p10", "USD a year"), ("A_PCT25", "pay.p25", "USD a year"),
    ("A_MEDIAN", "pay.median", "USD a year"), ("A_PCT75", "pay.p75", "USD a year"),
    ("A_PCT90", "pay.p90", "USD a year"), ("LOC_QUOTIENT", "location-quotient", "ratio to the national share"),
    ("EMP_PRSE", "employment.relative-standard-error", "percent"),
]:
    add(measure, row[col], unit, "oews-2025-05", "metro:40060", "2025-05")

# 2. Earlier years as the study carries them.
with open(files["study-2026-07"], newline="") as f:
    s = next(r for r in csv.DictReader(f) if r["occ_code"] == SOC)
add("employment", int(float(s["emp_23"])), "jobs", "study-2026-07", "metro:40060", "2023-05", note="OEWS May 2023 as carried in the study's three-year table.")
add("employment", int(float(s["emp_24"])), "jobs", "study-2026-07", "metro:40060", "2024-05", note="OEWS May 2024 as carried in the study's three-year table.")

# 3. Two measures of AI and the job, and two releases of one of them.
def score(path, key, col):
    with open(path, newline="", encoding="utf-8-sig") as f:
        return next(float(r[col]) for r in csv.DictReader(f) if r[key] == SOC)

add("ai.observed-exposure", score(files["aei-job-exposure-2026-03"], "occ_code", "observed_exposure"), "share, 0 to 1", "aei-job-exposure-2026-03", "us", "2026-03")
add("ai.observed-exposure", score(files["aei-job-exposure-2026-12"], "occ_code", "observed_exposure"), "share, 0 to 1", "aei-job-exposure-2026-12", "us", "2026-12")
add("ai.applicability", round(score(files["ms-working-with-ai-1.1"], "SOC Code", "ai_applicability_score"), 4), "score, 0 to 1", "ms-working-with-ai-1.1", "us", "2025")

# 4. Training programs that name the job.
wb = openpyxl.load_workbook(files["etp-2027-01"], read_only=True)
it = wb[wb.sheetnames[0]].iter_rows(values_only=True)
hdr = list(next(it))
programs, richmond_all = [], 0
digits = re.sub(r"\D", "", SOC)
for r in it:
    d = dict(zip(hdr, r))
    if d["state"] != "VA":
        continue
    zip5 = str(d["zip"] or "")[:5]
    local = zip5.startswith(RICHMOND_ZIPS)
    richmond_all += local
    socs = [re.sub(r"\D", "", str(d[k] or ""))[:6] for k in ("d117_program_soc_occupation_1", "d118_program_soc_occupation_2", "d119_program_soc_occupation_3")]
    if digits not in socs:
        continue

    def shown(v):  # the file writes -1 where a count is withheld
        return None if v in (None, -1, "-1") else v

    tuition = d["d111_non_wioa_tuition_cost"]
    programs.append({
        "provider": d["d101_eligible_training_provider"], "program": d["d105_program_name"],
        "city": d["city"], "zip": zip5, "richmondArea": bool(local),
        "onlineOnly": "online instruction" in str(d["d116_program_format"] or "") and "only" in str(d["d116_program_format"] or ""),
        "format": d["d116_program_format"], "credential": d["d109_associated_credential"],
        "tuition": tuition if isinstance(tuition, (int, float)) and tuition >= 100 else None,
        "served": shown(d["d120_total_served"]), "completed": shown(d["d122_total_completed"]),
        "medianEarningsSecondQuarterAfterExit": shown(d["d125_median_earnings"]),
        "release": "etp-2027-01",
    })
programs.sort(key=lambda p: (p["provider"], p["program"]))
add("training.programs-naming-job", len(programs), "programs", "etp-2027-01", "state:VA", "2027-01")
add("training.programs-naming-job", sum(p["richmondArea"] for p in programs), "programs", "etp-2027-01", "metro:40060", "2027-01", note="Counted by provider ZIP code starting 230, 231, 232 or 238.")
add("training.programs-naming-job.online-only", sum(p["onlineOnly"] for p in programs), "programs", "etp-2027-01", "state:VA", "2027-01")
add("training.programs-naming-job.with-earnings", sum(p["medianEarningsSecondQuarterAfterExit"] is not None for p in programs), "programs", "etp-2027-01", "state:VA", "2027-01")

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "registry.json").write_text(json.dumps({"publishers": publishers, "sources": sources, "releases": releases}, indent=2, ensure_ascii=False) + "\n")
(OUT / "observations.json").write_text(json.dumps({"observations": obs, "programs": programs}, indent=2, ensure_ascii=False) + "\n")
print(len(obs), "observations,", len(programs), "programs; Richmond-area programs in the whole file:", richmond_all)
for o in obs:
    print(" ", o["measure"], o["place"], o["period"], o["value"])
