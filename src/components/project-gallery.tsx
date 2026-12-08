"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { filterProjects } from "@/data/projects";
import { HARDWARE_DOMAINS } from "@/data/site-config";
import { cn } from "@/lib/utils";
import type {
  BuildStatus,
  HardwareDomain,
  HardwareProject,
} from "@/types/project";

interface ProjectGalleryProps {
  projects: HardwareProject[];
  years: number[];
  domainCounts: Record<HardwareDomain | "All", number>;
}

const DOMAIN_TABS: (HardwareDomain | "All")[] = ["All", ...HARDWARE_DOMAINS];
const STATUS_OPTIONS: (BuildStatus | "All")[] = [
  "All",
  "Award Winner",
  "Deployed",
  "Prototype",
];

export function ProjectGallery({
  years,
  domainCounts,
}: ProjectGalleryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialDomain = (searchParams.get("domain") as HardwareDomain | "All") || "All";
  const initialYearRaw = searchParams.get("year");
  const initialYear = initialYearRaw && initialYearRaw !== "All" ? Number(initialYearRaw) : "All";
  const initialStatus = (searchParams.get("status") as BuildStatus | "All") || "All";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = (searchParams.get("sort") as "newest" | "alpha") || "newest";

  const [domain, setDomain] = useState<HardwareDomain | "All">(
    DOMAIN_TABS.includes(initialDomain) ? initialDomain : "All"
  );
  const [year, setYear] = useState<number | "All">(
    initialYear !== "All" && years.includes(initialYear) ? initialYear : "All"
  );
  const [status, setStatus] = useState<BuildStatus | "All">(
    STATUS_OPTIONS.includes(initialStatus) ? initialStatus : "All"
  );
  const [query, setQuery] = useState<string>(initialQuery);
  const [sort, setSort] = useState<"newest" | "alpha">(
    initialSort === "alpha" ? "alpha" : "newest"
  );

  function syncUrl(next: {
    domain: HardwareDomain | "All";
    year: number | "All";
    status: BuildStatus | "All";
    query: string;
    sort: "newest" | "alpha";
  }) {
    const params = new URLSearchParams();
    if (next.domain !== "All") params.set("domain", next.domain);
    if (next.year !== "All") params.set("year", String(next.year));
    if (next.status !== "All") params.set("status", next.status);
    if (next.query.trim()) params.set("q", next.query.trim());
    if (next.sort !== "newest") params.set("sort", next.sort);

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}#archive` : `${pathname}#archive`, {
      scroll: false,
    });
  }

  function handleDomainChange(nextDomain: HardwareDomain | "All") {
    setDomain(nextDomain);
    syncUrl({ domain: nextDomain, year, status, query, sort });
  }

  function handleYearChange(value: string) {
    const nextYear = value === "All" ? "All" : Number(value);
    setYear(nextYear);
    syncUrl({ domain, year: nextYear, status, query, sort });
  }

  function handleStatusChange(value: string) {
    const nextStatus = value as BuildStatus | "All";
    setStatus(nextStatus);
    syncUrl({ domain, year, status: nextStatus, query, sort });
  }

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    syncUrl({ domain, year, status, query: nextQuery, sort });
  }

  function handleSortChange(value: string) {
    const nextSort = value === "alpha" ? "alpha" : "newest";
    setSort(nextSort);
    syncUrl({ domain, year, status, query, sort: nextSort });
  }

  function resetFilters() {
    setDomain("All");
    setYear("All");
    setStatus("All");
    setQuery("");
    setSort("newest");
    router.replace(`${pathname}#archive`, { scroll: false });
  }

  const filtered = useMemo(
    () =>
      filterProjects({
        query,
        domain,
        year,
        status,
        sort,
      }),
    [query, domain, year, status, sort]
  );

  const hasActiveFilters =
    domain !== "All" ||
    year !== "All" ||
    status !== "All" ||
    query.trim().length > 0;

  return (
    <section
      id="archive"
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Hardware Build Archive
          </h2>
          <p className="text-sm text-muted-foreground">
            Filter prototypes by engineering domain, cohort year, or controller platform.
          </p>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
          <span>Showing</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={filtered.length}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.14 }}
              className="inline-block font-medium text-foreground"
            >
              {filtered.length}
            </motion.span>
          </AnimatePresence>
          <span>of {domainCounts.All} builds</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-4">
        <div
          role="tablist"
          aria-label="Filter projects by hardware domain"
          className="flex flex-wrap items-center gap-1.5"
        >
          {DOMAIN_TABS.map((tab) => {
            const active = domain === tab;
            const count = domainCounts[tab] ?? 0;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleDomainChange(tab)}
                className={cn(
                  "relative rounded-sm px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="domain-filter-pill"
                    transition={{ type: "spring", bounce: 0.18, duration: 0.35 }}
                    className="absolute inset-0 rounded-sm bg-primary"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>{tab}</span>
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      active ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search title, MCU (ESP32, STM32, FPGA), part, or student..."
              aria-label="Search hardware projects"
              className="pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-2">
            <Select
              value={year === "All" ? "All" : String(year)}
              onValueChange={handleYearChange}
            >
              <SelectTrigger aria-label="Filter by academic year" className="w-full">
                <SelectValue placeholder="Cohort Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="All">All Years</SelectItem>
                  {years.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y} Cohort
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select value={status} onValueChange={handleStatusChange}>
              <SelectTrigger aria-label="Filter by build status" className="w-full">
                <SelectValue placeholder="Build Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Award Winner">Award Winner</SelectItem>
                  <SelectItem value="Deployed">Deployed</SelectItem>
                  <SelectItem value="Prototype">Prototype</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 lg:col-span-3">
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger aria-label="Sort projects" className="w-full">
                <SlidersHorizontal className="mr-1 size-3.5 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="alpha">Alphabetical (A–Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={resetFilters}
                aria-label="Reset all filters"
                title="Reset all filters"
              >
                <RotateCcw />
              </Button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            No matching hardware builds found
          </p>
          <p className="max-w-md text-sm text-muted-foreground">
            Try clearing the search query or switching to a broader domain or cohort year.
          </p>
          <Button type="button" variant="outline" onClick={resetFilters}>
            <RotateCcw data-icon="inline-start" />
            Reset Filters
          </Button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
