import { useEffect, useState } from "react";

import type { RouteFacts, RoutesData, TestedRoute } from "@/content/routes";

// A suppressed federal cell is "not published", never zero.
const usd = (n: number | null | undefined) =>
  n == null ? "not published" : `${n < 0 ? "-$" : "$"}${Math.abs(n).toLocaleString("en-US")}`;
const num = (n: number) => n.toLocaleString("en-US");

const KIND: Record<TestedRoute["grade"], string> = {
  A: "Close match in the study",
  B: "Wider match: looser link or smaller job",
  C: "Two steps",
};

function span<T>(a: T | null, b: T | null, f: (v: T) => string): string | null {
  if (a == null && b == null) return null;
  if (a == null || b == null || a === b) return f((a ?? b) as T);
  return `${f(a)} to ${f(b)}`;
}

function Ext({ url, text }: { url: string | null; text: string }) {
  return url && /^https?:\/\//.test(url) ? (
    <a href={url} className="editorial-link" rel="noreferrer">
      {text}
    </a>
  ) : (
    <>{text}</>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b sm:grid-cols-[11rem_1fr] sm:gap-3 border-border py-2 last:border-b-0">
      <dt className="label-sm pt-0.5">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

function FactRows({ f }: { f: RouteFacts | undefined }) {
  if (!f) return <Row label="Openings, training">Not found</Row>;
  const time = span(f.months_training_min, f.months_training_max, (x) =>
    x === 0 ? "none" : `${num(x)} ${x === 1 ? "month" : "months"}`,
  );
  const cost = span(f.cost_min, f.cost_max, usd);
  return (
    <>
      <Row label="Training time">{time ?? "Not found"}</Row>
      <Row label="Cost before aid">{cost ?? "Not found"}</Row>
      <Row label="Usual entry">{f.entry_education ?? "Not found"}</Row>
      {f.licence ? <Row label="License">{f.licence}</Row> : null}
      <Row label="Job ads found">
        {f.postings.length === 0 ? (
          "No named posting found"
        ) : (
          <details>
            <summary className="cursor-pointer py-1.5 text-[color:var(--signal-700)]">
              {f.postings.length} named posting{f.postings.length === 1 ? "" : "s"}
            </summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {f.postings.map((p, i) => (
                <li key={i}>
                  <Ext url={p.url} text={p.title} />, {p.employer}
                  {p.pay ? `, ${p.pay}` : ""}
                  {p.posted
                    ? `, ${/^\d/.test(p.posted) ? `posted ${p.posted}` : p.posted}`
                    : ", no date shown"}
                  {p.status ? ` (${p.status})` : ""}
                  {p.accepts_clerical_experience === true
                    ? ". Accepts clerical or customer service experience"
                    : ""}
                </li>
              ))}
            </ul>
          </details>
        )}
      </Row>
      {f.training.length > 0 ? (
        <Row label="Programs">
          <details>
            <summary className="cursor-pointer py-1.5 text-[color:var(--signal-700)]">
              {f.training.length} option{f.training.length === 1 ? "" : "s"}
            </summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {f.training.map((t, i) => (
                <li key={i}>
                  <Ext url={t.url} text={t.name} />
                  {t.provider ? `, ${t.provider}` : ""}
                  {t.cost != null ? `: ${typeof t.cost === "number" ? usd(t.cost) : t.cost}` : ""}
                  {t.months != null
                    ? `, ${t.months}${typeof t.months === "number" ? " months" : ""}`
                    : ""}
                  {t.as_of ? ` (${t.as_of})` : ""}
                </li>
              ))}
            </ul>
          </details>
        </Row>
      ) : null}
    </>
  );
}

function Bar({
  label,
  value,
  max,
  next,
}: {
  label: string;
  value: number | null;
  max: number;
  next?: boolean;
}) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr_6rem] items-center gap-3 py-1">
      <span className="annotation">{label}</span>
      <span className="block h-2.5 bg-muted" aria-hidden="true">
        <i
          className={next ? "block h-full bg-foreground" : "block h-full bg-[color:var(--ink-500)]"}
          style={{ width: `${(100 * (value ?? 0)) / max}%` }}
        />
      </span>
      <span className="numeric text-right text-sm text-foreground">{usd(value)}</span>
    </div>
  );
}

export function RouteFinder({ data }: { data: RoutesData }) {
  const first = data.sources[0];
  const [src, setSrc] = useState(first ? first.src : "");
  const [only, setOnly] = useState(false);

  // A link can name the occupation, so a route can be sent to someone.
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (!data.sources.some((s) => s.src === h)) return;
      setSrc(h);
      const mark = document.getElementById("finder");
      (mark?.closest("section") ?? mark)?.scrollIntoView();
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [data]);

  const source = data.sources.find((s) => s.src === src);
  if (!source) return null;

  const all = data.routes.filter((r) => r.src === src);
  const passing = all.filter((r) => r.passes_both);
  const shown = (only ? all.filter((r) => r.usable) : all)
    .slice()
    .sort(
      (a, b) =>
        Number(b.usable) - Number(a.usable) ||
        Number(b.passes_both) - Number(a.passes_both) ||
        b.dst_added - a.dst_added,
    );

  return (
    <div data-testid="route-finder">
      <div className="border border-foreground bg-surface p-5">
        <label htmlFor="rt-src" className="label-sm block">
          Shrinking job in the Richmond metro
        </label>
        <select
          id="rt-src"
          value={src}
          onChange={(e) => {
            setSrc(e.target.value);
            window.history.replaceState(null, "", `#${e.target.value}`);
          }}
          className="mt-2 w-full border border-foreground bg-background px-3 py-2.5 text-sm text-foreground"
        >
          {data.sources.map((s) => (
            <option key={s.src} value={s.src}>
              {s.title} ({num(s.lost)} jobs lost)
            </option>
          ))}
        </select>
        <label className="mt-4 flex items-start gap-2.5 text-sm text-foreground">
          <input
            id="rt-only"
            type="checkbox"
            checked={only}
            onChange={(e) => setOnly(e.target.checked)}
            className="mt-0.5 size-4 accent-[color:var(--ink-900)]"
          />
          <span>Show only routes that pass both tests and need two years of training or less</span>
        </label>
        <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">
          {all.length
            ? `${all.length} route${all.length === 1 ? "" : "s"} found, ${passing.length} pass${
                passing.length === 1 ? "es" : ""
              } both tests, ${passing.filter((r) => r.usable).length} of those in two years or less. Middle pay in this job is ${usd(source.median)}.`
            : "No growing, equal-or-better paid job with a skills link was found. That is a result, not a gap in the page."}
        </p>
      </div>

      <div className="mt-6 grid gap-px bg-rule">
        {shown.map((r) => {
          const max = Math.max(source.median ?? 0, r.dst_p25 ?? 0, r.dst_median ?? 0) || 1;
          const failed = [!r.test_growth && "growth", !r.test_entry && "starting pay"]
            .filter(Boolean)
            .join(" and ");
          const note = data.facts[r.dst]?.plain_note;
          return (
            <article
              key={r.dst}
              data-usable={r.usable}
              className="grid gap-6 bg-background py-6 lg:grid-cols-2 lg:gap-10"
            >
              <div>
                <h3 className="font-display text-xl text-foreground">{r.dst_title}</h3>
                <p className="mt-2 text-sm text-foreground">
                  <strong className="font-semibold">
                    {r.passes_both ? "Passes both tests." : `Fails ${failed}.`}
                  </strong>{" "}
                  {KIND[r.grade]}
                  {r.via ? `, through ${r.via.slice(8)}` : ""}.
                </p>
                {note ? (
                  <p className="mt-3 font-serif text-[16px] leading-relaxed text-muted-foreground">
                    {note}
                  </p>
                ) : null}
                <div className="mt-4">
                  <Bar label="Your job, middle" value={source.median} max={max} />
                  <Bar label="New job, starting" value={r.dst_p25} max={max} next />
                  <Bar label="New job, middle" value={r.dst_median} max={max} next />
                </div>
              </div>
              <dl>
                <Row label="New jobs since 2023">
                  {num(r.dst_added)} ({num(r.dst_emp)} in all)
                </Row>
                <Row label="Starting pay change">
                  {r.gain_entry == null
                    ? "not published"
                    : `${r.gain_entry > 0 ? "+" : ""}${usd(r.gain_entry)} a year`}
                </Row>
                <Row label="Openings a year">
                  {r.openings_est == null ? "Not found" : `about ${num(r.openings_est)}, estimated`}
                </Row>
                <FactRows f={data.facts[r.dst]} />
              </dl>
            </article>
          );
        })}
        {shown.length === 0 && all.length > 0 ? (
          <p className="bg-background py-6 text-sm text-foreground">
            No route from this job meets that bar. Untick the box to see the ones that fall short.
          </p>
        ) : null}
      </div>
    </div>
  );
}
