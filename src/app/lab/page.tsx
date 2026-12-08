import { ArrowLeft, CheckCircle2, Cpu, Mail, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LabPipeline } from "@/components/lab-pipeline";
import { RevealSection } from "@/components/reveal-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/data/site-config";

export const metadata: Metadata = {
  title: "Hardware Lab & Build Submission",
  description:
    "Fabrication equipment available at the campus IEDC makerspace and guidelines for submitting student hardware projects.",
};

const SUBMISSION_STEPS = [
  {
    title: "Document your prototype and BOM",
    detail:
      "Prepare at least one crisp bench photograph (16:9 or 16:10), a concise summary of the problem solved, and the part numbers for your controller, sensors, and power stage.",
  },
  {
    title: "Add your build entry to the catalog",
    detail:
      "Append a typed HardwareProject record to src/data/projects.ts and place your prototype images inside public/images/projects/.",
  },
  {
    title: "Verify schema & build checks",
    detail:
      "Run npm run validate:data to confirm unique slugs, valid image paths, and complete team attribution before opening a pull request or emailing the IEDC coordinator.",
  },
];

export default function LabPage() {
  return (
    <div className="flex flex-col">
      <section className="bench-grid-bg border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-card font-mono text-xs">
              {siteConfig.location}
            </Badge>
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            IEDC Hardware Lab & Submission Guide
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Open bench instrumentation, rapid PCB fabrication tools, and documentation standards for every student hardware team on campus.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm" className="bg-card">
              <Link href="/">
                <ArrowLeft data-icon="inline-start" />
                Return to Build Archive
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Wrench className="size-4 text-primary" aria-hidden="true" />
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Available Makerspace Capabilities
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {siteConfig.labCapabilities.map((cap, index) => (
            <RevealSection key={cap.title} delay={index * 0.05}>
              <div className="flex h-full flex-col justify-between gap-4 rounded-md border border-border bg-card p-5">
                <div className="flex flex-col gap-2">
                  <h3 className="font-heading text-lg font-semibold text-foreground">
                    {cap.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {cap.description}
                  </p>
                </div>
                <ul className="flex flex-col gap-1.5 border-t border-border pt-3">
                  {cap.equipment.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 font-mono text-xs text-foreground"
                    >
                      <Cpu
                        className="size-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealSection>
          ))}
        </div>

        <LabPipeline />
      </section>

      <section
        id="submit"
        className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-8"
      >
        <Separator />
        <div className="grid gap-8 pt-4 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              Submit a Student Build
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Projects built for semester mini-projects, IEDC hackathons, or funded lab grants can be archived here once bench-tested.
            </p>
            <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-4">
              <span className="text-xs font-medium text-foreground">
                Coordinator Contact
              </span>
              <a
                href={`mailto:${siteConfig.coordinatorEmail}`}
                className="inline-flex items-center gap-2 font-mono text-xs text-primary underline-offset-4 hover:underline"
              >
                <Mail className="size-3.5" aria-hidden="true" />
                {siteConfig.coordinatorEmail}
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            {SUBMISSION_STEPS.map((step, index) => (
              <div
                key={step.title}
                className="flex gap-4 rounded-md border border-border bg-card p-5"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary font-mono text-xs font-medium text-primary-foreground">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                    <span>{step.title}</span>
                    <CheckCircle2
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
