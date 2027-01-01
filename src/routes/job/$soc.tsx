import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { BuildSkills, DestinationList } from "@/components/job/DestinationList";
import { PageHeader, PageSection, ProseContainer } from "@/components/page/PageHeader";
import { OnThisPage, type Crumb } from "@/components/page/Wayfinding";
import { FREE_LOCAL_HELP, PARTIAL_COURSE_LIST } from "@/content/bridge";
import type { Claimed } from "@/content/claims";
import { occupations as analysisOccupations } from "@/content/occupations";
import { cardFor, destinationCardFor, type Card } from "@/content/screen/card";
import { occupationBySoc, workforceMeta, type WorkforceOccupation } from "@/content/workforce";

type OriginPage = { kind: "origin"; job: WorkforceOccupation };
type DestinationPage = {
  kind: "destination";
  job: { code: string; title: string; group: string; exposure: number };
};
type JobLoader = OriginPage | DestinationPage;

export const Route = createFileRoute("/job/$soc")({
  loader: ({ params }): JobLoader => {
    const origin = occupationBySoc(params.soc);
    if (origin) return { kind: "origin", job: origin };
    const dest = analysisOccupations.find((o) => o.code === params.soc);
    if (dest) {
      return {
        kind: "destination",
        job: { code: dest.code, title: dest.title, group: dest.group, exposure: dest.exposure },
      };
    }
    throw notFound();
  },
  head: ({ loaderData }) => {
    const title = loaderData?.job.title ?? "Job";
    return {
      meta: [
        { title: `${title} — Richmond Workforce Transition` },
        {
          name: "description",
          content: `${title} in Greater Richmond: how much of this work people already do with AI, and nearby jobs that pay more and use it less.`,
        },
        { property: "og:title", content: `${title} — Richmond Workforce Transition` },
        {
          property: "og:description",
          content: `${title} in Greater Richmond: how much of this work people already do with AI, and nearby jobs that pay more and use it less.`,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: JobPage,
});

const TRAIL: Crumb[] = [{ label: "Find your job", to: "/" }];

/** The SOC code belongs under the title in small type, or in the URL. Never mid-sentence. */
function SocCode({ soc }: { soc: string }) {
  return <p className="mt-2 annotation">{soc}</p>;
}

function Staying({ stay }: { stay: Card["stay"] }) {
  const slots: [string, Claimed | undefined][] = [
    ["What this job already does", stay.does],
    ["Using AI in this job", stay.evidence],
    ["What a person still has to check", stay.mustCheck],
    ["Who decides", stay.whoDecides],
  ];

  return (
    <PageSection labelledBy="staying">
      <h2 id="staying" className="font-display text-lg font-semibold text-foreground">
        Staying in this job
      </h2>
      <dl className="mt-4 max-w-2xl space-y-4 text-sm">
        {slots
          .filter((s): s is [string, Claimed] => s[1] !== undefined)
          .map(([label, claimed]) => (
            <div key={label}>
              <dt className="label-sm">{label}</dt>
              <dd className="mt-1 leading-relaxed text-foreground">{claimed.text}</dd>
            </div>
          ))}
      </dl>
    </PageSection>
  );
}

function JobPage() {
  const data = Route.useLoaderData();

  if (data.kind === "destination") {
    const card = destinationCardFor(data.job);
    return (
      <ProseContainer>
        <PageHeader trail={TRAIL} title={card.title} lead={card.lead.text}>
          <SocCode soc={card.soc} />
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {card.aiUse.text}
          </p>
        </PageHeader>

        {card.tested ? (
          <PageSection labelledBy="tested">
            <h2 id="tested" className="font-display text-lg font-semibold text-foreground">
              Moves tested in December
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
              {card.tested.text}
            </p>
            <ul className="mt-3 max-w-2xl text-sm">
              {card.testedFrom.map((j) => (
                <li key={j.soc}>
                  <Link to="/routes" hash={j.soc} className="editorial-link inline-block py-1.5">
                    See the tested routes out of {j.title}
                  </Link>
                </li>
              ))}
            </ul>
          </PageSection>
        ) : null}

        <PageSection labelledBy="from">
          <h2 id="from" className="font-display text-lg font-semibold text-foreground">
            {card.from ? "Jobs that lead here" : "Start from your own job"}
          </h2>
          {card.from ? (
            <>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
                {card.from.intro.text}
              </p>
              <ul className="mt-2 max-w-2xl text-sm">
                {card.from.jobs.map((j) => (
                  <li key={j.soc}>
                    <Link
                      to="/job/$soc"
                      params={{ soc: j.soc }}
                      className="inline-block py-2 font-medium text-foreground no-underline hover:underline"
                    >
                      {j.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="mt-5 text-sm">
            <Link to="/" className="editorial-link">
              Look up the job you have now
            </Link>
          </p>
        </PageSection>
      </ProseContainer>
    );
  }

  const card = cardFor(data.job);

  return (
    <ProseContainer>
      <PageHeader trail={TRAIL} title={card.title} lead={card.aiUse.text}>
        <SocCode soc={card.soc} />
        <div className="mt-6 max-w-2xl space-y-1">
          <p className="label-sm">This job in Greater Richmond</p>
          <p className="text-sm leading-relaxed text-foreground">
            {card.scale.map((c) => c.text).join(" ")}
          </p>
        </div>
        <OnThisPage
          items={[
            ...(card.tested ? [{ id: "tested", label: "Tested moves" }] : []),
            ...(card.scarcity
              ? [
                  {
                    id: "scarcity",
                    label:
                      card.scarcity.passing.length > 0
                        ? "Why so few pass the test"
                        : "Why none passes the test",
                  },
                ]
              : []),
            { id: "next-jobs", label: "Similar jobs" },
            ...(card.build.length > 0 ? [{ id: "build", label: "Building the skills" }] : []),
            { id: "staying", label: "Staying in this job" },
            ...(card.published ? [{ id: "published", label: "What reports say" }] : []),
            { id: "free-help", label: "Free help" },
          ]}
        />
      </PageHeader>

      {card.tested ? (
        <PageSection labelledBy="tested">
          <h2 id="tested" className="font-display text-lg font-semibold text-foreground">
            Moves tested in December
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
            {card.tested.intro.text}
          </p>
          {card.tested.usable.length > 0 ? (
            <ul className="mt-4 max-w-2xl list-disc space-y-1 pl-5 text-sm text-foreground">
              {card.tested.usable.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          ) : null}
          <p className="mt-5 text-sm">
            <Link to="/routes" hash={card.soc} className="editorial-link">
              {card.tested.usable.length > 0
                ? "See openings, starting pay and courses for these moves"
                : "See what was tested and why it fell short"}
            </Link>
          </p>
        </PageSection>
      ) : null}

      {card.scarcity ? (
        <PageSection labelledBy="scarcity">
          <h2 id="scarcity" className="font-display text-lg font-semibold text-foreground">
            {card.scarcity.passing.length > 0
              ? "Why so few related jobs pass the test"
              : "Why no related job passes the test"}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
            {card.scarcity.intro.text}
          </p>
          {card.scarcity.passing.length > 0 ? (
            <>
              <ul className="mt-3 flex max-w-2xl flex-wrap gap-x-4 gap-y-1 text-sm">
                {card.scarcity.passing.map((j) => (
                  <li key={j.soc}>
                    <Link to="/job/$soc" params={{ soc: j.soc }} className="editorial-link">
                      {j.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {card.scarcity.notTheTests ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground">
                  {card.scarcity.notTheTests.text}
                </p>
              ) : null}
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
                The rest fail at least one condition.
              </p>
            </>
          ) : null}
          <ul className="mt-4 max-w-2xl list-disc space-y-1 pl-5 text-sm text-foreground">
            {card.scarcity.fails.map((f) => (
              <li key={f.text}>{f.text}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
            {[
              card.scarcity.overlap,
              card.scarcity.most,
              card.scarcity.payCeiling,
              card.scarcity.stricter,
            ]
              .filter((c) => c !== null)
              .map((c) => c.text)
              .join(" ")}
          </p>
          {card.scarcity.change ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
              {card.scarcity.change.text}
            </p>
          ) : null}
          {card.scarcity.family ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
              {card.scarcity.family.text}
            </p>
          ) : null}
          {card.scarcity.siblings.length > 0 ? (
            <ul className="mt-3 flex max-w-2xl flex-wrap gap-x-4 gap-y-1 text-sm">
              {card.scarcity.siblings.map((j) => (
                <li key={j.soc}>
                  <Link to="/job/$soc" params={{ soc: j.soc }} className="editorial-link">
                    {j.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-5 text-sm">
            <Link
              to="/research/$slug"
              params={{ slug: "transition-capacity" }}
              className="editorial-link"
            >
              See this count for every shrinking job
            </Link>
          </p>
        </PageSection>
      ) : null}

      <PageSection labelledBy="next-jobs">
        {card.noRoutes ? (
          <>
            <h2 id="next-jobs" className="font-display text-lg font-semibold text-foreground">
              Similar jobs that pay more
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
              {card.noRoutes.text}
            </p>
          </>
        ) : (
          <>
            <DestinationList routes={card.routes} intro={card.routesIntro?.text} />
          </>
        )}
      </PageSection>

      {card.build.length > 0 ? (
        <PageSection>
          <BuildSkills build={card.build} />
        </PageSection>
      ) : null}

      <Staying stay={card.stay} />

      {card.published ? (
        <PageSection labelledBy="published">
          <h2 id="published" className="font-display text-lg font-semibold text-foreground">
            What published reports say about this job
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
            {card.published.intro.text}
          </p>
          {card.published.questions.map((q) => (
            <div key={q.id} className="mt-8 max-w-2xl">
              <h3 className="text-sm font-semibold text-foreground">{q.text}</h3>
              <ul className="mt-3 space-y-5">
                {q.claims.map((c) => (
                  <li key={c.id} className="border-l border-foreground pl-4">
                    <p className="label-sm">{c.publisher}</p>
                    <blockquote className="mt-1 text-sm leading-relaxed text-foreground">
                      “{c.quote.text}”
                    </blockquote>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Counts: {c.who}.{" "}
                      <a href={c.url} className="editorial-link" rel="noreferrer">
                        {c.report}
                        {c.where ? `, ${c.where}` : ""}
                      </a>
                    </p>
                    {c.notes.map((n) => (
                      <p key={n.text} className="mt-2 text-sm leading-relaxed text-foreground">
                        {n.text}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {card.published.payRange ? (
            <p className="mt-8 max-w-2xl text-sm leading-relaxed text-foreground">
              {card.published.payRange.text}
            </p>
          ) : null}
          <p className="mt-5 text-sm">
            <a href={`/api/occupations/${card.soc}`} className="editorial-link">
              This job as data, with every source
            </a>
          </p>
        </PageSection>
      ) : null}

      <PageSection labelledBy="free-help">
        <h2 id="free-help" className="font-display text-lg font-semibold text-foreground">
          Free help in Greater Richmond
        </h2>
        <dl className="mt-4 max-w-2xl space-y-4 text-sm">
          {[
            FREE_LOCAL_HELP.card,
            FREE_LOCAL_HELP.fastForward,
            FREE_LOCAL_HELP.g3,
            FREE_LOCAL_HELP.board,
          ].map((item) => (
            <div key={item.text}>
              <dt className="leading-relaxed text-foreground">{item.text}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                {item.links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target={l.url.startsWith("/") ? undefined : "_blank"}
                    rel={l.url.startsWith("/") ? undefined : "noreferrer"}
                    className="inline-block py-1 annotation text-foreground"
                  >
                    {l.label}
                  </a>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </PageSection>

      <PageSection>
        <details className="max-w-2xl border-t border-border pt-6">
          <summary className="cursor-pointer text-sm font-medium text-foreground">
            Where these numbers come from
          </summary>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="label-sm">AI use</dt>
              <dd className="mt-1 text-muted-foreground">
                {workforceMeta.exposureSource}. {workforceMeta.exposureDefinition}
              </dd>
            </div>
            <div>
              <dt className="label-sm">Pay and jobs</dt>
              <dd className="mt-1 text-muted-foreground">{workforceMeta.wageSource}</dd>
            </div>
            <div>
              <dt className="label-sm">Related work</dt>
              <dd className="mt-1 text-muted-foreground">{workforceMeta.adjacencySource}</dd>
            </div>
            <div>
              <dt className="label-sm">Training</dt>
              <dd className="mt-1 text-muted-foreground">{workforceMeta.trainingSource}</dd>
            </div>
          </dl>
          <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>
              Skill ratings describe jobs on average, from national surveys. They are not a judgment
              about any person.
            </li>
            <li>Similar jobs come from national judgments of similarity.</li>
            <li>
              Pay is an annual average across everyone doing the job in this region. Most people
              earn less than the average.
            </li>
            <li>{PARTIAL_COURSE_LIST.text}</li>
            <li>
              Check any course with the provider before you commit. Prices and who qualifies change.
            </li>
          </ul>
        </details>
      </PageSection>
    </ProseContainer>
  );
}
