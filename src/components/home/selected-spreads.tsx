"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { useOffscreenObserver } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import type { HardwareProject } from "@/types/project";

interface SpreadRowProps {
  project: HardwareProject;
  index: number;
}

function SpreadRow({ project, index }: SpreadRowProps) {
  const isFlipped = index % 2 === 1;
  const pins = project.calloutPins ?? [];
  const [activePinId, setActivePinId] = useState(pins[0]?.id ?? "");
  const activePin = pins.find((p) => p.id === activePinId) ?? pins[0];
  const { ref: frameRef, isOffscreen } = useOffscreenObserver<HTMLDivElement>();

  const stageRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handlePinKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    role: "stage" | "tab"
  ) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (pins.length === 0) return;
    e.preventDefault();
    const currentIdx = pins.findIndex((p) => p.id === activePinId);
    if (currentIdx === -1) return;
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextPin = pins[(currentIdx + delta + pins.length) % pins.length];
    setActivePinId(nextPin.id);
    const map = role === "stage" ? stageRefs.current : tabRefs.current;
    map[nextPin.id]?.focus();
  }

  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <div
        className={cn(
          isFlipped ? "lg:order-2 lg:col-span-7" : "lg:col-span-7"
        )}
      >
        <div
          ref={frameRef}
          className={cn(
            "group overflow-hidden rounded-lg border border-border bg-card shadow-xs",
            isOffscreen && "is-offscreen"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium">
              <span className="font-mono tabular-nums text-muted-foreground">
                0{index + 1}
              </span>
              <span aria-hidden="true" className="text-border">
                /
              </span>
              <span>{project.domain}</span>
              <span aria-hidden="true" className="text-border">
                ·
              </span>
              <span className="font-mono text-muted-foreground">
                {project.primaryPlatform}
              </span>
            </div>
            <StatusBadge status={project.status} />
          </div>

          <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              priority={index === 0}
              className="hover-zoom-media object-cover"
            />

            {pins.map((pin, pIdx) => {
              const isSelected = activePin?.id === pin.id;
              return (
                <button
                  key={pin.id}
                  ref={(node) => {
                    stageRefs.current[pin.id] = node;
                  }}
                  type="button"
                  style={{
                    left: `${pin.xPercent}%`,
                    top: `${pin.yPercent}%`,
                  }}
                  onClick={() => setActivePinId(pin.id)}
                  onKeyDown={(e) => handlePinKeyDown(e, "stage")}
                  aria-label={`Inspect ${pin.label}: ${pin.spec}`}
                  aria-pressed={isSelected}
                  className={cn(
                    "absolute inline-flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-card font-mono text-xs font-medium tabular-nums text-card shadow-xs transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] before:absolute before:-inset-2 before:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lab focus-visible:ring-offset-2 active:scale-95",
                    isSelected
                      ? "callout-pin-active scale-110 bg-copper ring-2 ring-copper/40 ring-offset-2 ring-offset-card/90"
                      : "hover-pin-scale bg-foreground/88 hover:bg-lab"
                  )}
                >
                  {pIdx + 1}
                </button>
              );
            })}
          </div>

          {activePin && (
            <div
              aria-live="polite"
              className="flex min-h-19 flex-col justify-between gap-3 border-t border-border bg-background px-4 py-3 sm:flex-row sm:items-center"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePin.id}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-col gap-0.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[0.6875rem] tabular-nums text-copper">
                      0{pins.findIndex((p) => p.id === activePin.id) + 1} / 0
                      {pins.length}
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {activePin.label}
                    </span>
                    <span className="font-mono text-xs text-lab">
                      {activePin.spec}
                    </span>
                  </div>
                  <p className="text-xs text-pretty text-muted-foreground">
                    {activePin.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
              <div
                role="group"
                aria-label="Subsystem callouts"
                className="flex shrink-0 items-center gap-1.5"
              >
                {pins.map((pin, pIdx) => {
                  const isSelected = activePin.id === pin.id;
                  return (
                    <button
                      key={pin.id}
                      ref={(node) => {
                        tabRefs.current[pin.id] = node;
                      }}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      onKeyDown={(e) => handlePinKeyDown(e, "tab")}
                      aria-label={`Select subsystem ${pIdx + 1}: ${pin.label}`}
                      aria-pressed={isSelected}
                      className={cn(
                        "inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-sm border px-2.5 py-1 font-mono text-xs tabular-nums transition-[transform,color,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8 sm:min-w-8",
                        isSelected
                          ? "border-lab bg-lab text-white"
                          : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground"
                      )}
                    >
                      {pIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col gap-5 lg:col-span-5",
          isFlipped && "lg:order-1"
        )}
      >
        <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums text-muted-foreground">
          <span>Featured Build 0{index + 1}</span>
          <span aria-hidden="true">·</span>
          <span>
            {project.year} {project.semester}
          </span>
        </div>

        <h3 className="font-heading text-[clamp(1.5rem,2.5vw,2rem)] leading-[1.15] font-bold">
          {project.title}
        </h3>

        <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
          {project.tagline}
        </p>

        <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 border-y border-border py-4">
          {project.keySpecs.slice(0, 4).map((spec) => (
            <div key={spec.label}>
              <dt className="text-xs text-muted-foreground">{spec.label}</dt>
              <dd className="mt-0.5 font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[0.8125rem] text-muted-foreground">
            Built by{" "}
            <strong className="font-medium text-foreground">
              {project.team.map((m) => m.name).join(", ")}
            </strong>
          </p>
          <Button
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-lab"
            render={<Link href={`/projects/${project.slug}`} />}
          >
            Read Case Study
            <ArrowUpRight data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </article>
  );
}

interface SelectedSpreadsProps {
  projects: HardwareProject[];
}

export function SelectedSpreads({ projects }: SelectedSpreadsProps) {
  return (
    <div className="flex flex-col gap-18">
      {projects.map((project, idx) => (
        <SpreadRow key={project.slug} project={project} index={idx} />
      ))}
    </div>
  );
}
