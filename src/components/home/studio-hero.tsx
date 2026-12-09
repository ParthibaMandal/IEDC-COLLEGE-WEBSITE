import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BenchGridBackdrop } from "@/components/shared/bench-grid-backdrop";
import { HeroSpecimenDeck } from "@/components/home/hero-specimen-deck";
import {
  HARDWARE_DOMAINS,
  HARDWARE_PROJECTS,
  getProjectBySlug,
  getUniqueYears,
  siteConfig,
} from "@/data/projects";
import type { HardwareProject } from "@/types/project";

export function StudioHero() {
  const years = getUniqueYears();
  const yearsRange =
    years.length > 1
      ? `${years[years.length - 1]}–${years[0]}`
      : String(years[0]);

  const buildsCount = HARDWARE_PROJECTS.length;
  const domainsCount = HARDWARE_DOMAINS.length;

  const specimenSlugs = [
    "autonomous-warehouse-rover",
    "emg-bionic-prosthetic-hand",
    "artix7-fpga-dsp-analyzer",
  ];
  const specimens = specimenSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((p): p is HardwareProject => Boolean(p));

  return (
    <section className="relative overflow-hidden border-b border-border bg-background lg:flex lg:min-h-[calc(100dvh-4.25rem)] lg:items-center">
      <BenchGridBackdrop />
      <div className="relative z-10 mx-auto grid w-full max-w-328 gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-10 lg:py-16">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-6">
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

          <h1 className="max-w-[16ch] font-heading text-[clamp(2.25rem,4.4vw,3.85rem)] leading-[1.03] font-bold tracking-[-0.035em] text-balance">
            {siteConfig.heroStatement}
          </h1>

          <p className="max-w-xl text-[1rem] leading-relaxed text-muted-foreground sm:text-[1.0625rem]">
            {siteConfig.heroSubhead}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              className="h-10 bg-primary px-4.5 text-primary-foreground shadow-2xs hover:bg-lab"
              render={<Link href="/#selected" />}
            >
              Explore Selected Work
              <ArrowDownRight
                data-icon="inline-end"
                className="transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/button:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover/button:translate-y-0.5"
              />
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

          <dl className="grid grid-cols-[1fr_1fr_auto] gap-3 border-t border-border pt-6 sm:grid-cols-3 sm:gap-5">
            <div className="min-w-0 border-l border-border pl-2.5 sm:pl-4">
              <dt className="text-[0.6875rem] text-muted-foreground sm:text-xs">
                Shipped Builds
              </dt>
              <dd className="mt-1 font-mono text-base font-medium whitespace-nowrap tabular-nums sm:text-[1.35rem]">
                {String(buildsCount).padStart(2, "0")}
              </dd>
            </div>
            <div className="min-w-0 border-l border-border pl-2.5 sm:pl-4">
              <dt className="text-[0.6875rem] text-muted-foreground sm:text-xs">
                Disciplines
              </dt>
              <dd className="mt-1 font-mono text-base font-medium whitespace-nowrap tabular-nums sm:text-[1.35rem]">
                {String(domainsCount).padStart(2, "0")}
              </dd>
            </div>
            <div className="min-w-0 border-l border-border pl-2.5 sm:pl-4">
              <dt className="text-[0.6875rem] text-muted-foreground sm:text-xs">
                Active Cohorts
              </dt>
              <dd className="mt-1 font-mono text-base font-medium whitespace-nowrap tabular-nums sm:text-[1.35rem]">
                {yearsRange}
              </dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <HeroSpecimenDeck specimens={specimens} />
        </div>
      </div>
    </section>
  );
}
