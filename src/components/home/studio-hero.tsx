"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BenchGridBackdrop } from "@/components/shared/bench-grid-backdrop";
import {
  HARDWARE_DOMAINS,
  HARDWARE_PROJECTS,
  getUniqueYears,
  siteConfig,
} from "@/data/projects";

function useCountUp(target: number) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frame = 0;
    const duration = 550;
    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}

export function StudioHero() {
  const years = getUniqueYears();
  const yearsRange =
    years.length > 1
      ? `${years[years.length - 1]}–${years[0]}`
      : String(years[0]);

  const buildsCount = useCountUp(HARDWARE_PROJECTS.length);
  const domainsCount = useCountUp(HARDWARE_DOMAINS.length);

  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <BenchGridBackdrop />
      <div className="relative z-1 mx-auto flex w-full max-w-328 flex-col gap-10 px-5 py-16 sm:px-8 lg:gap-14 lg:px-10 lg:py-20">
        <div className="flex flex-col gap-6">
          <div>
            <Badge
              variant="outline"
              className="rounded-xs bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground shadow-2xs"
            >
              {siteConfig.location}
            </Badge>
          </div>
          <h1 className="max-w-[17ch] font-heading text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] font-bold tracking-[-0.035em] text-balance">
            {siteConfig.heroStatement}
          </h1>
        </div>

        <div className="grid gap-8 border-t border-border pt-8 min-[900px]:grid-cols-12 min-[900px]:items-end min-[900px]:gap-12">
          <div className="flex flex-col gap-6 min-[900px]:col-span-6">
            <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
              {siteConfig.heroSubhead}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="h-10 bg-primary px-4.5 text-primary-foreground shadow-2xs hover:bg-lab"
                render={<Link href="/#selected" />}
              >
                Explore Selected Work
                <ArrowDownRight data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-10 bg-card px-4.5 shadow-2xs"
                render={<Link href="/#capabilities" />}
              >
                Lab Capabilities
              </Button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-5 min-[900px]:col-span-6">
            <div className="border-l border-border pl-4">
              <dt className="text-xs text-muted-foreground">Shipped Builds</dt>
              <dd className="mt-1 font-mono text-[1.35rem] font-medium tabular-nums">
                {buildsCount}
              </dd>
            </div>
            <div className="border-l border-border pl-4">
              <dt className="text-xs text-muted-foreground">Disciplines</dt>
              <dd className="mt-1 font-mono text-[1.35rem] font-medium tabular-nums">
                {domainsCount}
              </dd>
            </div>
            <div className="border-l border-border pl-4">
              <dt className="text-xs text-muted-foreground">Active Cohorts</dt>
              <dd className="mt-1 font-mono text-[1.35rem] font-medium tabular-nums">
                {yearsRange}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
