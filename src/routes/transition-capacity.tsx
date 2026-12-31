import { createFileRoute, Link } from "@tanstack/react-router";
import { EVIDENCE_TRAIL } from "@/components/page/Wayfinding";

import { LiveFigure } from "@/components/research/LiveFigure";
import { LimitationNote } from "@/components/editorial";
import {
  PageHeader,
  PageSection,
  ProseContainer,
  SectionIntro,
} from "@/components/page/PageHeader";
import { FindingList } from "@/components/story";
import { capacityLimitations } from "@/content/capacity";
import { getStory } from "@/content/research";
import { GEOGRAPHY, REPORT_PERIOD } from "@/lib/geography";

export const Route = createFileRoute("/transition-capacity")({
  head: () => ({
    meta: [
      { title: "Transition Capacity — Richmond Workforce Transition" },
      {
        name: "description",
        content:
          "Whether occupations that contracted in the Richmond VA MSA have adjacent, durable, better-paid destinations, from the published Transition Capacity report.",
      },
      { property: "og:title", content: "Transition Capacity — Richmond Workforce Transition" },
      {
        property: "og:description",
        content:
          "Whether occupations that contracted in the Richmond VA MSA have adjacent, durable, better-paid destinations, from the published Transition Capacity report.",
      },
    ],
  }),
  component: TransitionCapacityPage,
});

function TransitionCapacityPage() {
  const story = getStory("transition-capacity");
  const findings = story?.keyFindings ?? [];

  return (
    <ProseContainer>
      <PageHeader
        trail={EVIDENCE_TRAIL}
        eyebrow="Section 02"
        title="Transition Capacity"
        lead="The published report on whether shrinking jobs have a next step. The live map is Find your job."
        meta={[
          { label: "Geography", value: GEOGRAPHY },
          { label: "Period", value: REPORT_PERIOD },
          { label: "Document", value: "July 2026 report" },
        ]}
      />

      <PageSection labelledBy="thesis">
        <div>
          <SectionIntro
            eyebrow="Published report"
            title="Capacity exists, reach does not"
            lead={story?.thesis}
          >
            <span id="thesis" className="sr-only">
              Published report
            </span>
            <Link
              to="/research/$slug"
              params={{ slug: "transition-capacity" }}
              className="mt-5 inline-block editorial-link text-sm"
            >
              Read the full Transition Capacity report
            </Link>
          </SectionIntro>
        </div>
      </PageSection>

      {story && findings.length > 0 ? (
        <PageSection labelledBy="findings" className="rule-t">
          <SectionIntro
            eyebrow="In two minutes"
            title="From the published report"
            lead="Numbered items below are the report's own summary, not a rewrite."
          >
            <span id="findings" className="sr-only">
              Summary of findings
            </span>
          </SectionIntro>
          <FindingList findings={findings} citation={story.citation} className="mt-6" />
        </PageSection>
      ) : null}

      <PageSection labelledBy="pathways" className="rule-t">
        <SectionIntro
          eyebrow="Section 5 figure"
          title="Capacity exists, reach does not"
          lead="Interactive figure from the published report. Claim tier: Defensible."
        >
          <span id="pathways" className="sr-only">
            Pathways figure
          </span>
        </SectionIntro>
        <div className="mt-6">
          <LiveFigure id="pathways" />
        </div>
      </PageSection>

      <PageSection labelledBy="limits" className="rule-t">
        <span id="limits" className="sr-only">
          Limitations
        </span>
        <div className="grid gap-4 md:grid-cols-2">
          {capacityLimitations.map((l) => (
            <LimitationNote key={l.id} title={l.title} tone="caution">
              {l.body}
            </LimitationNote>
          ))}
        </div>
      </PageSection>

      <PageSection labelledBy="not-computed" className="rule-t">
        <h2 id="not-computed" className="section-lead">
          What the report does not compute
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The published report does not work out exposed workers minus openings minus training
          seats. No postings file and no seat count is in the source, so this page shows no gap
          figure.
        </p>
      </PageSection>
    </ProseContainer>
  );
}
