"use client";

import { ArrowUpRight, Users } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import type { HardwareProject } from "@/types/project";

export function ProjectCard({ project }: { project: HardwareProject }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileTap={{ scale: 0.992 }}
      transition={{
        layout: { type: "spring", stiffness: 380, damping: 32 },
        opacity: { duration: 0.2 },
        y: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      }}
      className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-primary/60"
    >
      <Link
        href={`/projects/${project.slug}`}
        className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-16/10 w-full overflow-hidden border-b border-border bg-muted">
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 size-2.5 border-t-2 border-l-2 border-primary/80 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 bottom-2 size-2.5 border-r-2 border-b-2 border-primary/80 opacity-0 transition-all duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          />

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Badge className="bg-card/95 text-foreground backdrop-blur-xs hover:bg-card">
              {project.domain}
            </Badge>
          </div>
          <div className="absolute top-3 right-3">
            <StatusBadge status={project.status} />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
              <span className="truncate">{project.primaryPlatform}</span>
              <span>{project.year}</span>
            </div>

            <h3 className="font-heading text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
              {project.title}
            </h3>

            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {project.tagline}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 truncate">
              <Users className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {project.team.length}{" "}
                {project.team.length === 1 ? "builder" : "builders"} ·{" "}
                {project.semester}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-primary">
              Specs
              <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
