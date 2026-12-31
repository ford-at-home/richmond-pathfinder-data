import { createFileRoute, Link } from "@tanstack/react-router";

import {
  PageHeader,
  PageSection,
  ProseContainer,
  SectionIntro,
} from "@/components/page/PageHeader";
import { RouteFinder } from "@/components/routes/RouteFinder";
import {
  routesData,
  routesLead,
  routesPin,
  routesPinDate,
  routesPinShort,
  routesPinUrl,
  routesProse,
} from "@/content/routes";
import { GEOGRAPHY } from "@/lib/geography";

import "@/components/routes/routes.css";

const TITLE = "Tested routes — Richmond Workforce Transition";
const DESCRIPTION =
  "Which nearby jobs are growing for workers in Richmond's shrinking, AI-exposed occupations, what they pay on the first day, and how to get in.";

export const Route = createFileRoute("/routes")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: RoutesPage,
});

function Prose({ html, wide }: { html: string; wide?: boolean }) {
  return (
    <div
      className={wide ? "routes-prose routes-prose--wide mt-8" : "routes-prose mt-8"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function RoutesPage() {
  return (
    <ProseContainer>
      <PageHeader
        eyebrow="Tested routes"
        title={routesProse.headline}
        lead={routesLead}
        meta={[
          { label: "Geography", value: GEOGRAPHY },
          { label: "Routes tested", value: String(routesPin.routeCount) },
          { label: "Analysis pin", value: routesPinShort },
          { label: "Copied", value: routesPinDate },
        ]}
      />

      <PageSection labelledBy="baseline">
        <SectionIntro eyebrow="Baseline" title="Where things stand, December 2026">
          <span id="baseline" className="sr-only">
            Where things stand, December 2026
          </span>
        </SectionIntro>
        <Prose html={routesProse.baseline} wide />
      </PageSection>

      <PageSection labelledBy="found" className="rule-t">
        <SectionIntro eyebrow="Findings" title="What this study found">
          <span id="found" className="sr-only">
            What this study found
          </span>
        </SectionIntro>
        <Prose html={routesProse.intro} />
        <p className="mt-2 text-sm">
          <Link to="/research/$slug" params={{ slug: "tested-routes" }} className="editorial-link">
            Read the Tested Routes report
          </Link>
        </p>
      </PageSection>

      <PageSection labelledBy="finder" className="rule-t">
        <SectionIntro
          eyebrow="Route finder"
          title="Find the routes out of one job"
          lead="Pick a shrinking job. Each route shows the two tests, the pay on the first day, and what was found on the way in."
        >
          <span id="finder" className="sr-only">
            Route finder
          </span>
        </SectionIntro>
        <div className="mt-8">
          <RouteFinder data={routesData} />
        </div>
      </PageSection>

      <PageSection labelledBy="checks" className="rule-t">
        <SectionIntro eyebrow="Checks" title="What was checked, and how it came out">
          <span id="checks" className="sr-only">
            Checks
          </span>
        </SectionIntro>
        <Prose html={routesProse.checks} wide />
      </PageSection>

      <PageSection labelledBy="limits" className="rule-t">
        <SectionIntro eyebrow="Limitations" title="What this does not show">
          <span id="limits" className="sr-only">
            What this does not show
          </span>
        </SectionIntro>
        <Prose html={routesProse.limits} />
      </PageSection>

      <PageSection labelledBy="method" className="rule-t">
        <SectionIntro eyebrow="Method" title="How a route is tested">
          <span id="method" className="sr-only">
            Method
          </span>
        </SectionIntro>
        <Prose html={routesProse.method} />
        <p className="mt-6 annotation">
          Text and figures on this page are copied unchanged from {routesPin.repo} at{" "}
          <a href={routesPinUrl} className="editorial-link" rel="noreferrer">
            {routesPinShort}
          </a>
          .
        </p>
      </PageSection>
    </ProseContainer>
  );
}
