import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/shared/status-badge";
import type { HardwareProject } from "@/types/project";

interface ProjectCardProps {
  project: HardwareProject;
  priority?: boolean;
}

export function ProjectCard({ project, priority = false }: ProjectCardProps) {
  const builderLabel = project.team.length === 1 ? "builder" : "builders";

  return (
    <article className="group flex flex-col">
      <Link
        href={`/projects/${project.slug}`}
        className="flex h-full flex-col gap-3.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-md border border-border bg-muted shadow-2xs transition-colors duration-150 group-hover:border-input">
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={priority}
            className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.025]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 size-2.5 border-t-2 border-l-2 border-lab opacity-0 transition-all duration-200 group-hover:translate-0.5 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 bottom-2 size-2.5 border-r-2 border-b-2 border-lab opacity-0 transition-all duration-200 group-hover:-translate-0.5 group-hover:opacity-100"
          />
          <div className="absolute top-2.5 left-2.5">
            <Badge
              variant="outline"
              className="rounded-xs bg-card/95 px-2 py-0.5 text-xs font-medium text-foreground shadow-2xs backdrop-blur-xs"
            >
              {project.domain}
            </Badge>
          </div>
          <div className="absolute top-2.5 right-2.5">
            <StatusBadge status={project.status} overlay />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-2.5">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums text-muted-foreground">
              <span className="truncate">{project.primaryPlatform}</span>
              <span className="shrink-0">{project.year}</span>
            </div>
            <h3 className="font-heading text-lg leading-snug font-semibold text-foreground transition-colors duration-150 group-hover:text-lab">
              {project.title}
            </h3>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {project.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Separator />
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {project.team.length} {builderLabel} · {project.semester}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground transition-colors duration-150 group-hover:text-lab">
                Case Study
                <ArrowUpRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
