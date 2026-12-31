import { Link } from "@tanstack/react-router";

import { InfoNote } from "@/components/page/InfoNote";
import {
  buildId,
  isDefaultGate,
  SELF_STUDY_CAVEAT,
  type SelfStudyOption,
  type Training,
} from "@/content/bridge";
import { claimFor, LABEL_ON_SCREEN, type Claimed } from "@/content/claims";
import { leadAndRest, type RouteCard } from "@/content/screen/card";

/** The reader-facing weight of a claim. OPEN has none: the empty state carries its own reason. */
function Weight({ of }: { of: Claimed }) {
  const label = LABEL_ON_SCREEN[claimFor(of.claim).label];
  return label ? <p className="mt-1 annotation">{label}</p> : null;
}

function sentences(list: Claimed[]): string {
  return list.map((c) => c.text).join(" ");
}

function FreeToStart({ options }: { options: SelfStudyOption[] }) {
  return (
    <div className="mt-3">
      <p className="label-sm">Free, and you can start today</p>
      <ul className="mt-2 space-y-2">
        {options.map((o) => (
          <li key={o.name}>
            {/* Name and provider are one target so the tap area clears 24px. */}
            <a
              href={o.url}
              target="_blank"
              rel="noreferrer"
              className="inline-block py-1 text-sm font-medium text-foreground"
            >
              {o.name}
              <span className="font-normal text-muted-foreground"> — {o.provider}</span>
            </a>
            <span className="block annotation">
              {o.access}. {o.covers}.
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * How each skill family is built, once per screen. Every row that asks for a
 * family links here instead of carrying its own copy.
 */
export function BuildSkills({ build }: { build: Training[] }) {
  const anyFree = build.some((t) => t.selfStudy.length > 0);
  return (
    <section aria-labelledby="build">
      <h2 id="build" className="font-display text-lg font-semibold text-foreground">
        Ways to build the skills
      </h2>
      <div className="mt-2 max-w-2xl">
        {build.map((training) => (
          <details
            key={training.group}
            id={buildId(training)}
            className="border-t border-border first:border-t-0"
          >
            <summary className="cursor-pointer py-3 font-medium text-foreground">
              {training.group}
            </summary>
            <div className="pb-5">
              <p className="text-sm leading-relaxed text-muted-foreground">{training.detail}</p>
              {training.options.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 annotation">
                  {training.options.map((o) => (
                    <li key={o.name}>
                      {o.name} — {o.provider} · {o.cost} · {o.scope}
                    </li>
                  ))}
                </ul>
              ) : null}
              <Weight of={{ text: training.detail, claim: training.claim }} />
              {training.selfStudy.length > 0 ? <FreeToStart options={training.selfStudy} /> : null}
            </div>
          </details>
        ))}
        {anyFree ? (
          <p className="border-t border-border pt-4 annotation">{SELF_STUDY_CAVEAT.text}</p>
        ) : null}
      </div>
    </section>
  );
}

/** A row's link lands on a folded entry, so the click unfolds it first. */
function openEntry(id: string) {
  const entry = document.getElementById(id);
  if (entry instanceof HTMLDetailsElement) entry.open = true;
}

function WhatItTakes({ route }: { route: RouteCard }) {
  const { bridge } = route;

  return (
    <details className="mt-3">
      <summary className="cursor-pointer py-2 text-sm font-medium text-foreground">
        What it takes
        <span className="mt-1 block font-normal annotation">
          {route.summary.map((c) => c.text).join(" · ")}
        </span>
      </summary>

      <div className="mt-4 border-l-2 border-border pl-4">
        {isDefaultGate(bridge.gate) ? (
          <p className="text-sm text-foreground">
            <InfoNote label="License or degree: none named here">
              {sentences(bridge.gate.need)}
            </InfoNote>
          </p>
        ) : (
          bridge.gate.need.map((block) => (
            <div key={block.text} className="mt-3 first:mt-0">
              <p className="text-sm leading-relaxed text-foreground">{block.text}</p>
              <Weight of={block} />
            </div>
          ))
        )}

        {bridge.course ? (
          <div className="mt-5">
            <p className="label-sm">A course names this job</p>
            <p className="mt-1 text-sm text-foreground">
              {bridge.course.name} · {bridge.course.provider}
            </p>
            {bridge.courseIsNotTheSkills ? (
              <p className="mt-1 annotation">
                This course teaches the subject matter of the job. The skills below are measured
                separately, and the course does not cover them.
              </p>
            ) : null}
          </div>
        ) : null}

        {bridge.training.length > 0 ? (
          <div className="mt-5">
            <p className="label-sm">Skills to build</p>
            <ul className="mt-1 space-y-1 text-sm text-foreground">
              {bridge.training.map(({ training, skills }) => (
                <li key={training.group}>
                  {skills.join(", ")}.{" "}
                  <a
                    href={`#${buildId(training)}`}
                    onClick={() => openEntry(buildId(training))}
                    className="editorial-link inline-block py-1"
                  >
                    {training.group}: ways to build it
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </details>
  );
}

function AiUse({ of }: { of: Claimed }) {
  const { lead, rest } = leadAndRest(of);
  return (
    <p className="mt-1 annotation">
      {lead} {rest ? <InfoNote label="What that means">{rest}</InfoNote> : null}
    </p>
  );
}

export function DestinationList({
  routes,
  intro,
}: {
  routes: RouteCard[];
  /** What the list is, said once under its heading. */
  intro?: string | undefined;
}) {
  return (
    <section aria-labelledby="next-jobs">
      <h2 id="next-jobs" className="font-display text-lg font-semibold text-foreground">
        Similar jobs that pay more
      </h2>
      {intro ? (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{intro}</p>
      ) : null}
      <ul className="mt-6 grid grid-cols-1">
        {routes.map((r) => (
          <li key={r.soc} className="border-t border-border py-5">
            <Link
              to="/job/$soc"
              params={{ soc: r.soc }}
              className="inline-block py-2 font-medium text-foreground no-underline hover:underline"
            >
              {r.title}
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">{sentences(r.line)}</p>
            {r.different ? (
              <p className="mt-1 text-sm text-foreground">{r.different.text}</p>
            ) : null}
            {r.aiUse ? <AiUse of={r.aiUse} /> : null}
            {r.tested ? <p className="mt-2 text-sm text-foreground">{r.tested.text}</p> : null}
            {r.shrinking ? (
              <p className="mt-2 text-sm text-foreground">{r.shrinking.text}</p>
            ) : null}
            <WhatItTakes route={r} />
          </li>
        ))}
      </ul>
    </section>
  );
}
