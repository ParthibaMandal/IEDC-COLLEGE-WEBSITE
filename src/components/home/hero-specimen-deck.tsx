"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import type { HardwareProject } from "@/types/project";

interface HeroSpecimenDeckProps {
  specimens: HardwareProject[];
}

export function HeroSpecimenDeck({ specimens }: HeroSpecimenDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelId = useId();
  const current = specimens[activeIndex] ?? specimens[0];

  if (!current) return null;

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % specimens.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + specimens.length) % specimens.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = specimens.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-medium">
          <span className="font-mono tabular-nums text-lab">
            0{activeIndex + 1} / 0{specimens.length}
          </span>
          <span aria-hidden="true" className="text-border">
            ·
          </span>
          <span>{current.domain}</span>
        </div>
        <StatusBadge status={current.status} />
      </div>

      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.slug}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={current.coverImage}
              alt={current.title}
              fill
              priority
              sizes="(max-width: 960px) 100vw, 48vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
          <Badge
            variant="outline"
            className="rounded-xs border-border/80 bg-card/95 px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-foreground shadow-2xs backdrop-blur-xs"
          >
            {current.primaryPlatform}
          </Badge>
          {current.keySpecs[0] && (
            <Badge
              variant="outline"
              className="rounded-xs border-border/80 bg-card/95 px-2.5 py-1 font-mono text-[0.6875rem] tabular-nums text-lab shadow-2xs backdrop-blur-xs"
            >
              {current.keySpecs[0].label}: {current.keySpecs[0].value}
            </Badge>
          )}
        </div>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`specimen-tab-${current.slug}`}
        className="flex flex-col gap-3 border-t border-border bg-background p-3.5 sm:p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-heading text-base font-semibold text-foreground">
              {current.title}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
              {current.tagline}
            </p>
          </div>
          <Link
            href={`/projects/${current.slug}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-lab hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Inspect</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Featured bench specimens"
          className="grid grid-cols-3 gap-1.5"
        >
          {specimens.map((item, idx) => {
            const isSelected = idx === activeIndex;
            const shortTitle = item.title.split("—")[0]?.trim() ?? item.title;
            return (
              <button
                key={item.slug}
                id={`specimen-tab-${item.slug}`}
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
                  "relative flex min-h-11 min-w-0 cursor-pointer flex-col items-start justify-center rounded-sm border px-2.5 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                  isSelected
                    ? "border-lab bg-card text-foreground shadow-2xs"
                    : "border-border bg-card/55 text-muted-foreground hover:border-input hover:bg-card hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="hero-specimen-bar"
                    transition={{ type: "spring", stiffness: 450, damping: 36 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-0.5 rounded-t-sm bg-lab"
                  />
                )}
                <span className="font-mono text-[0.6875rem] tabular-nums text-lab">
                  0{idx + 1}
                </span>
                <span className="w-full truncate text-xs font-medium">
                  {shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

