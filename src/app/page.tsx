import { ArrowUpRight, Wrench } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BenchHero } from "@/components/bench-hero";
import { ProjectGallery } from "@/components/project-gallery";
import { Button } from "@/components/ui/button";
import {
  HARDWARE_PROJECTS,
  getDomainCounts,
  getFeaturedProject,
  getUniqueYears,
} from "@/data/projects";
import { HARDWARE_DOMAINS, siteConfig } from "@/data/site-config";

function GalleryFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-96 rounded-md border border-border bg-card" />
    </div>
  );
}

export default function HomePage() {
  const featured = getFeaturedProject();
  const years = getUniqueYears();
  const domainCounts = getDomainCounts();
  const yearsRange =
    years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : `${years[0]}`;

  return (
    <div className="flex flex-col">
      <BenchHero
        featured={featured}
        totalBuilds={HARDWARE_PROJECTS.length}
        domainCount={HARDWARE_DOMAINS.length}
        yearsRange={yearsRange}
      />

      <Suspense fallback={<GalleryFallback />}>
        <ProjectGallery
          projects={HARDWARE_PROJECTS}
          years={years}
          domainCounts={domainCounts}
        />
      </Suspense>

      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-primary">
              <Wrench className="size-3.5" aria-hidden="true" />
              <span>{siteConfig.location}</span>
            </div>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Built a PCB, robot, or embedded prototype this semester?
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Document your bill of materials, schematics, and team credits so future batches can learn from your build.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/lab#submit">
              Submit Project Guidelines
              <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
