"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PIPELINE_STAGES, siteConfig } from "@/data/projects";
import { useOffscreenObserver } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const STAGE_GATES: Record<
  string,
  { deliverable: string; verification: string; signoff: string }
> = {
  "01": {
    deliverable: "KiCad 4-layer schematic, DRC report & STEP enclosure",
    verification: "ERC/DRC zero-error export + BOM freeze",
    signoff: "Hardware Lead Design Review",
  },
  "02": {
    deliverable: "Milled or reflowed PCB + PA12 / aluminum mechanical chassis",
    verification: "Continuity check & dry-fit dimensional tolerance",
    signoff: "Makerspace Bench Check",
  },
  "03": {
    deliverable: "Power rail scope captures & bus logic decode traces",
    verification: "Ripple < 50 mV, thermal camera load profile",
    signoff: "Faculty Advisor Safety Sign-off",
  },
  "04": {
    deliverable: "16:10 bench photography, complete BOM & repo links",
    verification: "npm run validate && npm run typecheck",
    signoff: "Published to IEDC Portfolio",
  },
};

export function LabCapabilitiesCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3 md:grid-rows-[auto_1fr_auto]">
      {siteConfig.labCapabilities.map((cap) => (
        <Card
          key={cap.title}
          className="border-border bg-card shadow-2xs md:row-span-3 md:grid md:grid-rows-subgrid md:gap-0"
        >
          <CardHeader className="gap-2 pb-4">
            <CardTitle className="text-lg font-semibold">{cap.title}</CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              {cap.description}
            </CardDescription>
          </CardHeader>
          <div aria-hidden="true" className="hidden md:block" />
          <CardFooter className="flex-col items-stretch gap-3">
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
            <Link
              href={`/lab?tool=${encodeURIComponent(cap.title)}#book`}
              className="mt-1 inline-flex items-center gap-1.5 border-t border-border/60 pt-3 font-mono text-xs font-medium text-lab hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              <span>Reserve Bench Slot</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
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
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelId = useId();

  const activeStage = PIPELINE_STAGES[activeIndex] ?? PIPELINE_STAGES[0];
  const gate = STAGE_GATES[activeStage.step];
  const progressFraction = (activeIndex + 1) / PIPELINE_STAGES.length;

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % PIPELINE_STAGES.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + PIPELINE_STAGES.length) % PIPELINE_STAGES.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = PIPELINE_STAGES.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-5 rounded-lg border border-border bg-card p-5 shadow-2xs sm:p-6",
        isOffscreen && "is-offscreen"
      )}
    >
      <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h3 className="font-heading text-base font-semibold text-foreground">
            Bench-to-Portfolio Signal Path
          </h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-lab">
          Stage {activeStage.step} / 0{PIPELINE_STAGES.length}
        </span>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-7 right-12 left-12 hidden h-0.5 overflow-hidden bg-border md:block"
        >
          <div
            className="h-full w-full origin-left bg-lab transition-transform duration-250 ease-[var(--ease-out-expo)]"
            style={{ transform: `scaleX(${progressFraction})` }}
          />
        </div>

        <div
          role="tablist"
          aria-label="Bench-to-Portfolio workflow stages"
          className="relative grid gap-3.5 md:grid-cols-4"
        >
          {PIPELINE_STAGES.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            const isCompleted = idx <= activeIndex;
            return (
              <button
                key={stage.step}
                id={`pipeline-tab-${stage.step}`}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls={panelId}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  "relative z-10 flex cursor-pointer flex-col items-start gap-2 rounded-md border p-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                  isSelected
                    ? "border-lab bg-background shadow-2xs"
                    : "border-border bg-card hover:border-input hover:bg-background/60"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-sm border font-mono text-xs font-semibold tabular-nums transition-colors duration-150",
                      isSelected
                        ? "border-lab bg-lab text-white"
                        : isCompleted
                          ? "border-lab/35 bg-lab-soft text-lab"
                          : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    {stage.step}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 rounded-full transition-colors duration-150",
                      isSelected
                        ? "bg-copper"
                        : isCompleted
                          ? "bg-lab"
                          : "bg-border"
                    )}
                  />
                </div>
                <span className="font-heading text-[0.9375rem] font-semibold text-foreground">
                  {stage.title}
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {stage.detail}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {gate && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`pipeline-tab-${activeStage.step}`}
          aria-live="polite"
          className="rounded-md border border-border bg-background px-4 py-3"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.dl
              key={activeStage.step}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="grid gap-3 sm:grid-cols-3 sm:gap-5"
            >
              <div>
                <dt className="font-mono text-[0.6875rem] text-muted-foreground">
                  Deliverable
                </dt>
                <dd className="mt-0.5 text-xs font-medium text-foreground">
                  {gate.deliverable}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.6875rem] text-muted-foreground">
                  Bench Check
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-lab">
                  {gate.verification}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.6875rem] text-muted-foreground">
                  Gate Sign-off
                </dt>
                <dd className="mt-0.5 text-xs font-medium text-foreground">
                  {gate.signoff}
                </dd>
              </div>
            </motion.dl>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
