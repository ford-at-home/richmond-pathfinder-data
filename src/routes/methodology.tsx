import { createFileRoute } from "@tanstack/react-router";
import { EVIDENCE_TRAIL, OnThisPage } from "@/components/page/Wayfinding";

import { DefinitionCallout, LimitationNote } from "@/components/editorial";
import {
  PageHeader,
  PageSection,
  ProseContainer,
  SectionIntro,
} from "@/components/page/PageHeader";
import { SourceList } from "@/components/sources";
import {
  definitions,
  methodologyHtml,
  methodologyLimitations,
  robustnessHtml,
  sourceHandling,
} from "@/content/methodology";
import { sources } from "@/content/research";
import { GEOGRAPHY } from "@/lib/geography";
import { pinShort, pinSynced } from "@/lib/pin";

import "@/visualizations/source-report.css";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Methodology — Richmond Workforce Transition" },
      {
        name: "description",
        content:
          "Join, metrics, and limits for the Richmond VA MSA analysis of observed-task exposure and OEWS employment.",
      },
      { property: "og:title", content: "Methodology — Richmond Workforce Transition" },
      {
        property: "og:description",
        content:
          "Join, metrics, and limits for the Richmond VA MSA analysis of observed-task exposure and OEWS employment.",
      },
    ],
  }),
  component: MethodologyPage,
});

function MethodologyPage() {
  return (
    <ProseContainer>
      <PageHeader
        trail={EVIDENCE_TRAIL}
        eyebrow="Reference"
        title="Methodology, definitions, and limitations"
        lead="The construction, the metrics, and the limits that any use of the data needs to carry."
        meta={[
          { label: "Geography", value: GEOGRAPHY },
          { label: "Analysis pin", value: pinShort },
          { label: "Synced", value: pinSynced },
        ]}
      >
        <OnThisPage
          items={[
            { id: "handling", label: "How evidence is presented" },
            { id: "definitions", label: "Terms" },
            { id: "limits", label: "What this site does not claim" },
            { id: "documents", label: "The full method" },
            { id: "sources", label: "Sources" },
          ]}
        />
      </PageHeader>

      <PageSection labelledBy="handling">
        <SectionIntro
          eyebrow="In two minutes"
          title="How evidence is presented"
          lead="These rules apply to every page, chart, and table on the site."
        >
          <span id="handling" className="sr-only">
            Source handling
          </span>
        </SectionIntro>
        <ol className="mt-8 grid gap-px bg-rule md:grid-cols-2">
          {sourceHandling.map((rule, i) => (
            <li key={rule.id} className="bg-background p-5">
              <span className="numeric text-xs text-foreground" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-display text-lg text-foreground">{rule.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{rule.body}</p>
            </li>
          ))}
        </ol>
      </PageSection>

      <PageSection labelledBy="definitions" className="rule-t">
        <SectionIntro eyebrow="Definitions" title="Terms used across the site">
          <span id="definitions" className="sr-only">
            Definitions
          </span>
        </SectionIntro>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {definitions.map((d) => (
            <DefinitionCallout
              key={d.term}
              term={d.term}
              definition={d.definition}
              isPlaceholder={d.isPlaceholder}
            />
          ))}
        </div>
      </PageSection>

      <PageSection labelledBy="limits" className="rule-t">
        <SectionIntro eyebrow="Limitations" title="What this site does not claim">
          <span id="limits" className="sr-only">
            Limitations
          </span>
        </SectionIntro>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {methodologyLimitations.map((l) => (
            <LimitationNote key={l.id} title={l.title} tone="caution">
              {l.body}
            </LimitationNote>
          ))}
        </div>
      </PageSection>

      <PageSection labelledBy="documents" className="rule-t">
        <SectionIntro
          eyebrow="The documents"
          title="The full method, as written"
          lead="Both are copied unchanged from the analysis. Open one to read it."
        >
          <span id="documents" className="sr-only">
            The documents
          </span>
        </SectionIntro>
        <div className="mt-8 max-w-3xl border-b border-border">
          <details id="document" className="border-t border-border">
            <summary className="cursor-pointer py-4 font-display text-lg text-foreground">
              Methodology
              <span className="mt-1 block font-sans annotation">
                The join, the metrics, what the exposure measure is, and its limits.
              </span>
            </summary>
            <div className="source-report source-figure pb-8">
              <div className="prose" dangerouslySetInnerHTML={{ __html: methodologyHtml }} />
            </div>
          </details>
          <details id="robustness" className="border-t border-border">
            <summary className="cursor-pointer py-4 font-display text-lg text-foreground">
              Robustness protocol
              <span className="mt-1 block font-sans annotation">
                The twelve checks the methodology says to run before any exposure claim.
              </span>
            </summary>
            <div className="source-report source-figure pb-8">
              <div className="prose" dangerouslySetInnerHTML={{ __html: robustnessHtml }} />
            </div>
          </details>
        </div>
      </PageSection>

      <PageSection labelledBy="sources" className="rule-t">
        <span id="sources" className="sr-only">
          Source register
        </span>
        <SourceList sources={sources} title="Source register" />
      </PageSection>
    </ProseContainer>
  );
}
