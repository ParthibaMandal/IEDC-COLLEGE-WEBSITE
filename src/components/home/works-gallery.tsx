"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectCard } from "@/components/shared/project-card";
import {
  HARDWARE_DOMAINS,
  HARDWARE_PROJECTS,
  filterProjects,
  getDomainCounts,
  getUniqueYears,
} from "@/data/projects";
import type {
  HardwareDomain,
  ProjectFilterState,
  ProjectStatus,
  SortMode,
} from "@/types/project";

const DOMAIN_TABS: Array<"All" | HardwareDomain> = ["All", ...HARDWARE_DOMAINS];
const STATUS_OPTIONS: Array<"All" | ProjectStatus> = [
  "All",
  "Award Winner",
  "Deployed",
  "Prototype",
];

function parseInitialState(params: URLSearchParams): ProjectFilterState {
  const years = getUniqueYears();
  const domainParam = params.get("domain");
  const yearParam = params.get("year");
  const statusParam = params.get("status");
  const sortParam = params.get("sort");

  return {
    domain: DOMAIN_TABS.includes(domainParam as "All" | HardwareDomain)
      ? (domainParam as "All" | HardwareDomain)
      : "All",
    year:
      yearParam && years.includes(Number(yearParam))
        ? Number(yearParam)
        : "All",
    status: STATUS_OPTIONS.includes(statusParam as "All" | ProjectStatus)
      ? (statusParam as "All" | ProjectStatus)
      : "All",
    query: params.get("q") || "",
    sort: sortParam === "alpha" ? "alpha" : "newest",
  };
}

export function WorksGallery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);
  const { mounted, submittedBuilds } = useLabAuth();

  const allProjects = useMemo(
    () => (mounted ? [...submittedBuilds, ...HARDWARE_PROJECTS] : HARDWARE_PROJECTS),
    [mounted, submittedBuilds]
  );

  const years = useMemo(() => getUniqueYears(allProjects), [allProjects]);
  const domainCounts = useMemo(() => getDomainCounts(allProjects), [allProjects]);

  const [filters, setFilters] = useState<ProjectFilterState>(() =>
    parseInitialState(searchParams)
  );

  function updateFilters(next: ProjectFilterState) {
    setFilters(next);

    const qs = new URLSearchParams();
    if (next.domain !== "All") qs.set("domain", next.domain);
    if (next.year !== "All") qs.set("year", String(next.year));
    if (next.status !== "All") qs.set("status", next.status);
    if (next.query.trim()) qs.set("q", next.query.trim());
    if (next.sort !== "newest") qs.set("sort", next.sort);

    const queryStr = qs.toString();
    const target = queryStr ? `${pathname}?${queryStr}#works` : `${pathname}#works`;
    router.replace(target, { scroll: false });
  }

  function resetAll() {
    updateFilters({
      domain: "All",
      year: "All",
      status: "All",
      query: "",
      sort: "newest",
    });
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        searchRef.current &&
        document.activeElement &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement.tagName
        )
      ) {
        e.preventDefault();
        searchRef.current.focus();
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        searchRef.current.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center",
        });
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(
    () => filterProjects(filters, allProjects),
    [filters, allProjects]
  );
  const hasFilters =
    filters.domain !== "All" ||
    filters.year !== "All" ||
    filters.status !== "All" ||
    filters.query.trim().length > 0;

  const activeChips: Array<{ key: "domain" | "year" | "status" | "query"; label: string }> = [];
  if (filters.domain !== "All") {
    activeChips.push({ key: "domain", label: `Discipline: ${filters.domain}` });
  }
  if (filters.year !== "All") {
    activeChips.push({ key: "year", label: `Cohort: ${filters.year}` });
  }
  if (filters.status !== "All") {
    activeChips.push({ key: "status", label: `Status: ${filters.status}` });
  }
  if (filters.query.trim()) {
    activeChips.push({
      key: "query",
      label: `Search: “${filters.query.trim()}”`,
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-heading text-[clamp(1.65rem,2.8vw,2.35rem)] leading-tight font-bold">
            All Lab Works
          </h2>
        </div>
        <p
          aria-live="polite"
          className="font-mono text-[0.8125rem] tabular-nums text-muted-foreground"
        >
          Showing {filtered.length} of {domainCounts.All} builds
        </p>
      </div>

      <div className="flex flex-col gap-4 border-b border-border pb-6">
        <Tabs
          value={filters.domain}
          onValueChange={(value) =>
            updateFilters({
              ...filters,
              domain: value as "All" | HardwareDomain,
            })
          }
        >
          <TabsList
            aria-label="Filter works by hardware discipline"
            style={{ flexWrap: "balance" } as CSSProperties}
            className="h-auto group-data-horizontal/tabs:h-auto flex-wrap justify-start gap-1.5 bg-transparent p-0"
          >
            {DOMAIN_TABS.map((tab) => {
              const count = domainCounts[tab] ?? 0;
              const isSelected = filters.domain === tab;
              return (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="relative h-8 flex-none rounded-sm border border-border bg-card px-3 text-[0.8125rem] font-medium text-muted-foreground hover:border-input hover:text-foreground active:scale-[0.97] data-active:border-primary data-active:bg-transparent data-active:text-primary-foreground data-active:shadow-none"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="domain-tab-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 440,
                        damping: 36,
                      }}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-[inherit] bg-primary"
                    />
                  )}
                  <span>{tab}</span>
                  <span className="font-mono text-[0.6875rem] tabular-nums opacity-75">
                    {count}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-64 flex-1">
            <InputGroup className="h-9.5 bg-card shadow-2xs">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                ref={searchRef}
                type="search"
                autoComplete="off"
                spellCheck={false}
                value={filters.query}
                onChange={(e) =>
                  updateFilters({ ...filters, query: e.target.value })
                }
                placeholder="Search builds, MCU (ESP32, STM32, FPGA), part, or student…"
                aria-label="Search hardware builds (press / to focus)"
              />
              <InputGroupAddon align="inline-end">
                {filters.query ? (
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Clear search query"
                    onClick={() => {
                      updateFilters({ ...filters, query: "" });
                      searchRef.current?.focus();
                    }}
                  >
                    <X />
                  </InputGroupButton>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="hidden rounded-xs border border-border bg-background px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground sm:inline-block"
                  >
                    /
                  </kbd>
                )}
              </InputGroupAddon>
            </InputGroup>
          </div>

          <Select
            value={String(filters.year)}
            onValueChange={(value) =>
              updateFilters({
                ...filters,
                year: value === "All" ? "All" : Number(value),
              })
            }
          >
            <SelectTrigger
              aria-label="Filter by academic year"
              className="h-9.5 min-w-36 bg-card shadow-2xs"
            >
              <SelectValue>
                {(value: string) =>
                  value === "All" ? "All Years" : `${value} Cohort`
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="All">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={String(year)}>
                    {year} Cohort
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select
            value={filters.status}
            onValueChange={(value) =>
              updateFilters({
                ...filters,
                status: value as "All" | ProjectStatus,
              })
            }
          >
            <SelectTrigger
              aria-label="Filter by build status"
              className="h-9.5 min-w-36 bg-card shadow-2xs"
            >
              <SelectValue>
                {(value: string) => (value === "All" ? "All Statuses" : value)}
              </SelectValue>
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

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              updateFilters({
                ...filters,
                sort: value === "alpha" ? ("alpha" as SortMode) : "newest",
              })
            }
          >
            <SelectTrigger
              aria-label="Sort builds"
              className="h-9.5 min-w-44 bg-card shadow-2xs"
            >
              <SelectValue>
                {(value: string) =>
                  value === "alpha" ? "Alphabetical (A–Z)" : "Newest First"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="alpha">Alphabetical (A–Z)</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-9.5 bg-card shadow-2xs"
                    aria-label="Reset all filters"
                    onClick={resetAll}
                  />
                }
              >
                <RotateCcw />
              </TooltipTrigger>
              <TooltipContent>Reset all filters</TooltipContent>
            </Tooltip>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                aria-label={`Remove ${chip.label}`}
                onClick={() => {
                  if (chip.key === "domain") {
                    updateFilters({ ...filters, domain: "All" });
                  } else if (chip.key === "year") {
                    updateFilters({ ...filters, year: "All" });
                  } else if (chip.key === "status") {
                    updateFilters({ ...filters, status: "All" });
                  } else {
                    updateFilters({ ...filters, query: "" });
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 py-1 text-xs text-foreground transition-[color,border-color,background-color,transform] duration-150 active:scale-[0.97] hover:border-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{chip.label}</span>
                <X className="size-3" aria-hidden="true" />
              </button>
            ))}
            <Button
              variant="ghost"
              size="xs"
              onClick={resetAll}
              className="text-muted-foreground"
            >
              Clear all
            </Button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-16">
          <EmptyHeader>
            <EmptyTitle className="font-heading text-lg font-semibold">
              No matching hardware builds found
            </EmptyTitle>
            <EmptyDescription>
              Try clearing the search query or switching to a broader discipline
              or cohort year.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={resetAll}>
              Reset Filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div
          className={
            filtered.length === 2
              ? "grid gap-x-6 gap-y-8 sm:grid-cols-2"
              : "grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {filtered.map((project, idx) => {
            const shouldSpanTwo =
              (filtered.length === 1 && true) ||
              (filtered.length === 4 && (idx === 0 || idx === 3)) ||
              (filtered.length === 7 && (idx === 0 || idx === 6));
            const spanClass =
              filtered.length === 1
                ? "sm:col-span-2 lg:col-span-3"
                : shouldSpanTwo
                  ? "sm:col-span-2 lg:col-span-2"
                  : undefined;

            return (
              <ProjectCard
                key={project.slug}
                project={project}
                priority={idx < 3}
                className={spanClass}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
