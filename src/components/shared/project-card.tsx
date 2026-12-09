import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SaveBuildButton } from "@/components/shared/save-build-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import type { HardwareProject } from "@/types/project";

interface ProjectCardProps {
  project: HardwareProject;
  priority?: boolean;
  className?: string;
}

export function ProjectCard({
  project,
  priority = false,
  className,
}: ProjectCardProps) {
  const builderLabel = project.team.length === 1 ? "builder" : "builders";

  return (
    <article
      className={cn("project-card-container group flex flex-col", className)}
    >
      <div className="project-card-layout">
        <Link
          href={`/projects/${project.slug}`}
          className="project-card-media relative block aspect-16/10 w-full overflow-hidden rounded-md border border-border bg-muted shadow-2xs outline-none transition-colors duration-150 group-hover:border-lab/45 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 42vw"
            priority={priority}
            className="hover-zoom-media object-cover"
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
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <Link
            href={`/projects/${project.slug}`}
            className="flex min-w-0 flex-1 flex-col gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums text-muted-foreground">
                <span className="truncate">{project.primaryPlatform}</span>
                <span className="shrink-0">{project.year}</span>
              </div>
              <h3 className="project-card-title font-heading text-lg leading-snug font-semibold text-foreground transition-colors duration-150 group-hover:text-lab">
                {project.title}
              </h3>
              <p className="line-clamp-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                {project.tagline}
              </p>
            </div>

            {project.keySpecs.length > 0 && (
              <dl className="hidden grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-3 @[540px]:grid">
                {project.keySpecs.slice(0, 2).map((spec) => (
                  <div key={spec.label} className="min-w-0">
                    <dt className="truncate text-[0.6875rem] text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="truncate font-mono text-xs font-medium tabular-nums text-foreground">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Link>

          <div className="flex flex-col gap-2">
            <Separator />
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate tabular-nums">
                {project.team.length} {builderLabel} · {project.semester}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <SaveBuildButton slug={project.slug} title={project.title} />
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1 font-medium text-foreground transition-colors duration-150 hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  Case Study
                  <ArrowUpRight className="size-3.5 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
