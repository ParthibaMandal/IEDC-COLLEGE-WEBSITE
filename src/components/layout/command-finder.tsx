"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Compass, Cpu, Search, Wrench } from "lucide-react";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HARDWARE_PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";

interface QuickDestination {
  id: string;
  label: string;
  description: string;
  href: string;
  kind: "route" | "section";
}

const QUICK_DESTINATIONS: QuickDestination[] = [
  {
    id: "dest-selected",
    label: "Selected Builds",
    description: "Flagship prototypes with interactive subsystem callouts",
    href: "/#selected",
    kind: "section",
  },
  {
    id: "dest-works",
    label: "All Lab Works",
    description: "Filter all 7 builds by discipline, year, or status",
    href: "/#works",
    kind: "section",
  },
  {
    id: "dest-capabilities",
    label: "Lab Capabilities & Workflow",
    description: "PCB prototyping, test bench instrumentation, CNC & 3D print",
    href: "/#capabilities",
    kind: "section",
  },
  {
    id: "dest-lab",
    label: "Hardware Lab & Submission Guide",
    description: "Equipment roster and steps to publish your student build",
    href: "/lab#submit",
    kind: "route",
  },
  {
    id: "dest-book",
    label: "Book Bench Equipment",
    description: "Reserve oscilloscopes, reflow stations, or 3D printers",
    href: "/lab#book",
    kind: "route",
  },
  {
    id: "dest-profile",
    label: "Lab Member Profile & Workbench",
    description: "Manage saved prototypes, submissions, and bookings",
    href: "/profile",
    kind: "route",
  },
  {
    id: "dest-login",
    label: "Sign In / Create Lab Account",
    description: "Access demo builder profiles or register a student pass",
    href: "/login",
    kind: "route",
  },
];

export function CommandFinder() {
  const router = useRouter();
  const { submittedBuilds } = useLabAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalized = query.trim().toLowerCase();

  const matchingProjects = useMemo(() => {
    const allProjects = [...submittedBuilds, ...HARDWARE_PROJECTS];
    if (!normalized) return allProjects;
    return allProjects.filter((project) => {
      const haystack = [
        project.title,
        project.tagline,
        project.domain,
        project.primaryPlatform,
        String(project.year),
        project.semester,
        ...project.team.map((m) => m.name),
        ...project.bom.map((b) => `${b.partName} ${b.partNumber}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [normalized, submittedBuilds]);

  const matchingDestinations = useMemo(() => {
    if (!normalized) return QUICK_DESTINATIONS;
    return QUICK_DESTINATIONS.filter((dest) =>
      `${dest.label} ${dest.description}`.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const items = useMemo(
    () => [
      ...matchingProjects.map((project) => ({
        id: `proj-${project.slug}`,
        href: `/projects/${project.slug}`,
        type: "project" as const,
        project,
      })),
      ...matchingDestinations.map((dest) => ({
        id: dest.id,
        href: dest.href,
        type: "dest" as const,
        dest,
      })),
    ],
    [matchingProjects, matchingDestinations]
  );

  const clampedIndex =
    items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);

  function navigateTo(href: string) {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    router.push(href);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      handleOpenChange(false);
      return;
    }
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = items[clampedIndex];
      if (target) {
        navigateTo(target.href);
      }
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Open quick build and part finder"
        className="hidden h-8 gap-2 border-border bg-card px-2.5 text-xs font-normal text-muted-foreground shadow-2xs hover:border-input hover:text-foreground min-[900px]:inline-flex"
      >
        <Search className="size-3.5" aria-hidden="true" />
        <span>Quick find…</span>
        <kbd className="rounded-xs border border-border bg-background px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">
          ⌘K
        </kbd>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Search builds and parts"
        className="size-8 border-border bg-card shadow-2xs min-[900px]:hidden"
      >
        <Search className="size-4" />
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="w-[min(38rem,94vw)] max-w-xl! gap-0 overflow-hidden p-0"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Quick Build &amp; Part Finder</DialogTitle>
            <DialogDescription>
              Search student hardware builds, microcontrollers, BOM part numbers,
              and lab guides.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2.5 border-b border-border bg-background px-4 py-3">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              autoFocus
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="Search builds, STM32, Artix-7, BOM part, or student…"
              aria-label="Search hardware builds and parts"
              aria-controls={listId}
              aria-activedescendant={
                items[clampedIndex] ? items[clampedIndex].id : undefined
              }
              className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              aria-label="Close finder"
              className="shrink-0 cursor-pointer rounded-xs border border-border bg-card px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground transition-colors hover:border-input hover:text-foreground"
            >
              ESC
            </button>
          </div>

          <div
            id={listId}
            role="listbox"
            aria-label="Search results"
            className="max-h-[min(26rem,65dvh)] overflow-y-auto overscroll-contain bg-card p-2"
          >
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <p className="font-heading text-sm font-semibold text-foreground">
                  No matching builds or parts
                </p>
                <p className="text-xs text-muted-foreground">
                  Try an MCU like STM32, ESP32, RP2040, Artix-7, or a student
                  name.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                >
                  Clear search
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {matchingProjects.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <div className="px-2.5 py-1 font-mono text-[0.6875rem] text-muted-foreground">
                      Hardware Builds ({matchingProjects.length})
                    </div>
                    {matchingProjects.map((project, idx) => {
                      const isActive = clampedIndex === idx;
                      return (
                        <button
                          key={project.slug}
                          id={`proj-${project.slug}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(`/projects/${project.slug}`)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors duration-100",
                            isActive
                              ? "bg-lab-soft text-foreground"
                              : "text-foreground hover:bg-muted/70"
                          )}
                        >
                          <div className="relative size-10 shrink-0 overflow-hidden rounded-sm border border-border bg-muted">
                            <Image
                              src={project.coverImage}
                              alt=""
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-heading text-sm font-semibold">
                                {project.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                              <span className="truncate">
                                {project.primaryPlatform}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0">{project.year}</span>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className="hidden shrink-0 rounded-xs bg-card font-sans text-[0.6875rem] sm:inline-flex"
                          >
                            {project.domain}
                          </Badge>
                          <ArrowUpRight
                            className={cn(
                              "size-4 shrink-0 text-muted-foreground",
                              isActive && "text-lab"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {matchingDestinations.length > 0 && (
                  <div className="flex flex-col gap-1 border-t border-border pt-2">
                    <div className="px-2.5 py-1 font-mono text-[0.6875rem] text-muted-foreground">
                      Lab Sections &amp; Guides
                    </div>
                    {matchingDestinations.map((dest, dIdx) => {
                      const flatIndex = matchingProjects.length + dIdx;
                      const isActive = clampedIndex === flatIndex;
                      const Icon = dest.kind === "route" ? Wrench : Compass;
                      return (
                        <button
                          key={dest.id}
                          id={dest.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => navigateTo(dest.href)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors duration-100",
                            isActive
                              ? "bg-lab-soft text-foreground"
                              : "text-foreground hover:bg-muted/70"
                          )}
                        >
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-border bg-background text-lab">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-sm font-medium">
                              {dest.label}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                              {dest.description}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border bg-background px-4 py-2 text-[0.6875rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="size-3 text-lab" aria-hidden="true" />
              <span>Use ↑↓ to select, Enter to open</span>
            </span>
            <span className="font-mono tabular-nums">
              {HARDWARE_PROJECTS.length} builds indexed
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

