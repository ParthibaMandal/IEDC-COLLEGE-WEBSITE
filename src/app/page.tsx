import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { StudioHero } from "@/components/home/studio-hero";
import { SelectedSpreads } from "@/components/home/selected-spreads";
import { WorksGallery } from "@/components/home/works-gallery";
import {
  BenchPipelineCard,
  LabCapabilitiesCards,
} from "@/components/shared/lab-capabilities";
import { getSelectedProjects, siteConfig } from "@/data/projects";

function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Prof\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function HomePage() {
  const selectedProjects = getSelectedProjects();

  return (
    <>
      <StudioHero />

      <section
        id="selected"
        className="mx-auto w-full max-w-328 px-5 py-16 sm:px-8 lg:px-10 lg:py-22"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-heading text-[clamp(1.65rem,2.8vw,2.35rem)] leading-tight font-bold">
              Selected Builds
            </h2>
          </div>
          <p className="max-w-lg text-[0.9375rem] text-muted-foreground">
            Flagship student prototypes inspected on the bench—highlighting
            mechanical architecture, custom PCBs, and embedded control.
          </p>
        </div>

        <SelectedSpreads projects={selectedProjects} />
      </section>

      <section id="works" className="border-t border-border">
        <div className="mx-auto w-full max-w-328 px-5 py-16 sm:px-8 lg:px-10 lg:py-22">
          <Suspense
            fallback={
              <div className="py-8 font-mono text-sm text-muted-foreground">
                Loading lab builds…
              </div>
            }
          >
            <WorksGallery />
          </Suspense>
        </div>
      </section>

      <section id="capabilities" className="border-t border-border">
        <div className="mx-auto flex w-full max-w-328 flex-col gap-10 px-5 py-16 sm:px-8 lg:px-10 lg:py-22">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-heading text-[clamp(1.65rem,2.8vw,2.35rem)] leading-tight font-bold">
                Lab Capabilities
              </h2>
            </div>
            <p className="max-w-lg text-[0.9375rem] text-muted-foreground">
              In-house PCB fabrication, bench test instrumentation, and
              mechanical manufacturing available to student teams.
            </p>
          </div>

          <LabCapabilitiesCards />

          <BenchPipelineCard subtitle="Every documented build moves from schematic capture and physical bring-up to verified test bench sign-off." />
        </div>
      </section>

      <section id="people" className="border-t border-border">
        <div className="mx-auto w-full max-w-328 px-5 py-16 sm:px-8 lg:px-10 lg:py-22">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-heading text-[clamp(1.65rem,2.8vw,2.35rem)] leading-tight font-bold">
                Mentors &amp; Lab Leads
              </h2>
            </div>
            <p className="max-w-lg text-[0.9375rem] text-muted-foreground">
              Faculty advisors and student coordinators supporting hardware
              reviews, safety sign-offs, and component grants.
            </p>
          </div>

          <div className="grid divide-y divide-border overflow-hidden rounded-lg border border-border bg-card shadow-2xs sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {siteConfig.labPeople.map((person, idx) => (
              <div
                key={person.name}
                className="flex flex-col justify-between gap-5 p-5 sm:border-b sm:border-border sm:odd:border-r lg:border-b-0 lg:odd:border-r-0"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-sm border border-lab/25 bg-lab-soft font-mono text-xs font-semibold text-lab">
                      {getInitials(person.name)}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-lab">
                      {person.role}
                    </span>
                    <h3 className="font-heading text-[1.0625rem] font-semibold text-foreground">
                      {person.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {person.department}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border pt-3">
                  <p className="text-[0.8125rem] leading-relaxed text-pretty text-muted-foreground">
                    {person.focus}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-328 flex-col justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-lab">
              {siteConfig.location}
            </span>
            <h2 className="font-heading text-2xl font-bold">
              Built a PCB, robot, or embedded prototype this semester?
            </h2>
            <p className="max-w-2xl text-[0.9375rem] text-muted-foreground">
              Publish your bill of materials, schematics, and team credits in
              the lab portfolio so future batches can learn from your build.
            </p>
          </div>
          <Button
            size="lg"
            className="h-10 shrink-0 bg-primary px-4.5 text-primary-foreground hover:bg-lab"
            render={<Link href="/lab#submit" />}
          >
            Lab &amp; Submission Guide
          </Button>
        </div>
      </section>
    </>
  );
}
