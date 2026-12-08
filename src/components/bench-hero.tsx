"use client";

import { ArrowDownRight, ArrowUpRight, Layers, Wrench } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatedCounter } from "@/components/animated-counter";
import { BenchGridBackdrop } from "@/components/bench-grid-backdrop";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";
import type { HardwareProject } from "@/types/project";

interface BenchHeroProps {
  featured: HardwareProject;
  totalBuilds: number;
  domainCount: number;
  yearsRange: string;
}

export function BenchHero({
  featured,
  totalBuilds,
  domainCount,
  yearsRange,
}: BenchHeroProps) {
  const pins = featured.calloutPins ?? [];
  const [activePinId, setActivePinId] = useState<string>(pins[0]?.id ?? "");
  const activePin = pins.find((p) => p.id === activePinId) ?? pins[0];
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <BenchGridBackdrop />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-card font-mono text-xs">
              {siteConfig.location}
            </Badge>
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
              {siteConfig.tagline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild>
              <a href="#archive">
                Browse Project Archive
                <ArrowDownRight data-icon="inline-end" />
              </a>
            </Button>
            <Button asChild variant="outline" className="bg-card">
              <Link href="/lab">
                <Wrench data-icon="inline-start" />
                Explore Hardware Lab
              </Link>
            </Button>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-border pt-5">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Builds</dt>
              <dd className="font-mono text-lg font-medium text-foreground">
                <AnimatedCounter value={totalBuilds} />
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Domains</dt>
              <dd className="font-mono text-lg font-medium text-foreground">
                <AnimatedCounter value={domainCount} />
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Cohorts</dt>
              <dd className="font-mono text-lg font-medium text-foreground">
                {yearsRange}
              </dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="overflow-hidden rounded-md border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-primary" aria-hidden="true" />
                <span className="text-xs font-medium text-foreground">
                  Featured Bench Build
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {featured.primaryPlatform}
                </span>
              </div>
              <StatusBadge status={featured.status} />
            </div>

            <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
              <Image
                src={featured.coverImage}
                alt={featured.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />

              {pins.map((pin, index) => {
                const isSelected = activePin?.id === pin.id;
                return (
                  <motion.button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePinId(pin.id)}
                    aria-label={`Inspect ${pin.label}: ${pin.spec}`}
                    aria-pressed={isSelected}
                    style={{
                      left: `${pin.xPercent}%`,
                      top: `${pin.yPercent}%`,
                    }}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: isSelected ? 1.1 : 1 }}
                    whileHover={{ scale: 1.14 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 26,
                      delay: 0.16 + index * 0.05,
                    }}
                    className={cn(
                      "absolute -translate-x-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-full border text-xs font-mono font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      isSelected
                        ? "border-card bg-copper text-copper-foreground ring-4 ring-copper/25"
                        : "border-card bg-foreground/85 text-card hover:bg-primary"
                    )}
                  >
                    {isSelected && !shouldReduceMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full border border-copper"
                        initial={{ scale: 1, opacity: 0.75 }}
                        animate={{ scale: 1.8, opacity: 0 }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      />
                    )}
                    <span className="relative z-10">{index + 1}</span>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 border-t border-border p-4">
              {activePin && (
                <div className="flex flex-col justify-between gap-2 rounded-sm border border-border bg-muted/40 px-3 py-2.5 sm:flex-row sm:items-center">
                  <div className="min-h-10 flex-1 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePin.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="flex flex-col gap-0.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {activePin.label}
                          </span>
                          <span className="font-mono text-xs text-primary">
                            {activePin.spec}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {activePin.detail}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {pins.map((pin, idx) => {
                      const selected = activePin.id === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => setActivePinId(pin.id)}
                          aria-label={`Select subsystem ${idx + 1}: ${pin.label}`}
                          className={cn(
                            "relative rounded-sm border px-2 py-0.5 font-mono text-xs transition-colors",
                            selected
                              ? "border-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {selected && (
                            <motion.span
                              layoutId="bench-pin-tab"
                              transition={{
                                type: "spring",
                                bounce: 0.18,
                                duration: 0.28,
                              }}
                              className="absolute inset-0 bg-primary"
                            />
                          )}
                          <span className="relative z-10">{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {featured.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {featured.team.map((m) => m.name).join(", ")} ·{" "}
                    <span className="font-mono">{featured.year}</span>
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/projects/${featured.slug}`}>
                    Open Spec Sheet
                    <ArrowUpRight data-icon="inline-end" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
