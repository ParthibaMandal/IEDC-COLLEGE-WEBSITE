import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BenchGridBackdrop } from "@/components/shared/bench-grid-backdrop";
import {
  BenchPipelineCard,
  LabCapabilitiesCards,
} from "@/components/shared/lab-capabilities";
import { SubmissionHelpers } from "@/components/lab/submission-helpers";
import { LabBookingPanel } from "@/components/lab/lab-booking-panel";
import { SUBMISSION_STEPS, siteConfig } from "@/data/projects";

export const metadata: Metadata = {
  title: "Hardware Lab & Submission Guide",
  description:
    "Fabrication equipment available at the campus IEDC makerspace and guidelines for submitting student hardware projects.",
};

export default function LabPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-background">
        <BenchGridBackdrop />
        <div className="relative z-10 mx-auto flex w-full max-w-328 flex-col gap-5 px-5 py-14 sm:px-8 lg:px-10">
          <div>
            <Badge
              variant="outline"
              className="inline-flex items-center gap-2 rounded-xs bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground shadow-2xs"
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-lab"
              />
              {siteConfig.location}
            </Badge>
          </div>
          <h1 className="max-w-[20ch] font-heading text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.05] font-bold tracking-[-0.035em]">
            IEDC Hardware Lab &amp; Submission Guide
          </h1>
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            Open bench instrumentation, rapid PCB fabrication tools, and
            documentation standards for every student hardware team on campus.
          </p>
          <div className="pt-1">
            <Button
              variant="outline"
              size="sm"
              className="bg-card shadow-2xs"
              render={<Link href="/" />}
            >
              Return to Lab Portfolio
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-328 flex-col gap-8 px-5 py-16 sm:px-8 lg:px-10 lg:py-22">
        <div>
          <h2 className="font-heading text-[clamp(1.65rem,2.8vw,2.35rem)] leading-tight font-bold">
            Available Makerspace Capabilities
          </h2>
        </div>

        <LabCapabilitiesCards />

        <BenchPipelineCard subtitle="How student prototypes move from KiCad schematics to verified portfolio builds." />
      </section>

      <section
        id="book"
        className="mx-auto w-full max-w-328 px-5 pb-12 sm:px-8 lg:px-10"
      >
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-2xl border border-border bg-secondary/40" />
          }
        >
          <LabBookingPanel />
        </Suspense>
      </section>

      <section
        id="submit"
        className="mx-auto w-full max-w-328 px-5 pb-18 sm:px-8 lg:px-10"
      >
        <div className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12">
          <div className="flex flex-col gap-3.5 lg:col-span-5">
            <h2 className="font-heading text-[1.75rem] font-bold">
              Submit a Student Build
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
              Projects built for semester mini-projects, IEDC hackathons, or
              funded lab grants can be published here once bench-tested.
            </p>
            <Card className="border-border bg-card shadow-2xs">
              <CardHeader className="gap-1 py-4">
                <CardTitle className="text-xs font-medium">
                  Coordinator Contact
                </CardTitle>
                <CardDescription>
                  <a
                    href={`mailto:${siteConfig.coordinatorEmail}`}
                    className="font-mono text-xs text-lab underline underline-offset-4"
                  >
                    {siteConfig.coordinatorEmail}
                  </a>
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            {SUBMISSION_STEPS.map((step, index) => (
              <Card
                key={step.title}
                className="border-border bg-card shadow-2xs"
              >
                <CardContent className="flex flex-row items-start gap-4 pt-6">
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-primary font-mono text-xs font-medium tabular-nums text-primary-foreground">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-heading text-base font-semibold">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {step.detail}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}

            <SubmissionHelpers />
          </div>
        </div>
      </section>
    </>
  );
}
