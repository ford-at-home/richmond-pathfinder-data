import { createFileRoute, Link } from "@tanstack/react-router";

import { JobSearch } from "@/components/job/JobSearch";
import { PageHeader, PageSection, ProseContainer } from "@/components/page/PageHeader";
import { siteConfig } from "@/config/site";
import { listCounts } from "@/content/listCounts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Find AI-exposed jobs in Richmond — Richmond Workforce Transition" },
      { name: "description", content: siteConfig.tagline },
      {
        property: "og:title",
        content: "Find AI-exposed jobs in Richmond — Richmond Workforce Transition",
      },
      { property: "og:description", content: siteConfig.tagline },
    ],
  }),
  component: Home,
});

function Home() {
  const n = listCounts();

  return (
    <ProseContainer>
      <PageHeader
        title="Find a job"
        lead="These are the Greater Richmond jobs where people already use AI a lot. Pick the one you do now to see nearby jobs that pay more and use AI less."
      />

      <PageSection labelledBy="job-list">
        <span id="job-list" className="sr-only">
          Exposed jobs
        </span>
        <JobSearch />
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {n.mapOrigins} starting jobs, not all {n.measured}. Office, sales, business, and computer
          work where people already use AI a lot.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          This is not a ranking of people, and it is not a list of jobs to cut.
        </p>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-foreground">
          <Link to="/routes" className="editorial-link">
            See which moves were tested against hiring, starting pay and local courses
          </Link>
        </p>
      </PageSection>
    </ProseContainer>
  );
}
