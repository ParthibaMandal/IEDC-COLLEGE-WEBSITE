"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PIPELINE_STAGES, siteConfig } from "@/data/projects";
import { useOffscreenObserver } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

export function LabCapabilitiesCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {siteConfig.labCapabilities.map((cap) => (
        <Card
          key={cap.title}
          className="flex flex-col justify-between border-border bg-card shadow-2xs"
        >
          <CardHeader className="gap-2">
            <CardTitle className="text-lg font-semibold">{cap.title}</CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              {cap.description}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex-col items-stretch gap-3 pt-0">
            <Separator />
            <ul className="flex flex-col gap-1.5">
              {cap.equipment.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 font-mono text-xs text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-lab"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

interface BenchPipelineCardProps {
  subtitle: string;
}

export function BenchPipelineCard({ subtitle }: BenchPipelineCardProps) {
  const { ref, isOffscreen } = useOffscreenObserver<HTMLDivElement>();

  return (
    <Card className="border-border bg-card shadow-2xs">
      <CardHeader className="gap-1">
        <CardTitle className="text-base font-semibold">
          Bench-to-Portfolio Workflow
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          {subtitle}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          ref={ref}
          className={cn(
            "relative grid gap-4 md:grid-cols-4",
            isOffscreen && "is-offscreen"
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 800 24"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-8.5 right-12 left-12 hidden h-6 w-[calc(100%-6rem)] md:block"
          >
            <line
              x1="0"
              y1="12"
              x2="800"
              y2="12"
              stroke="var(--border)"
              strokeWidth="2"
            />
            <line
              x1="0"
              y1="12"
              x2="800"
              y2="12"
              stroke="var(--lab)"
              strokeWidth="2"
              strokeDasharray="16 24"
              className="trace-pulse-line"
            />
          </svg>

          {PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="relative z-1 flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-2xs"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-md border border-lab/25 bg-lab-soft font-mono text-xs font-semibold tabular-nums text-lab">
                {stage.step}
              </span>
              <h4 className="font-heading text-[0.9375rem] font-semibold">
                {stage.title}
              </h4>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {stage.detail}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
