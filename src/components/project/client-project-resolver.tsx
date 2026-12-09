"use client";

import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { ProjectDossierView } from "@/components/project/project-dossier-view";
import { HARDWARE_PROJECTS } from "@/data/projects";

interface ClientProjectResolverProps {
  slug: string;
  missing?: string;
}

/**
 * Resolves dynamically submitted client builds stored in localStorage
 * for `/projects/[slug]` routes not present in the static catalog.
 */
export function ClientProjectResolver({
  slug,
  missing,
}: ClientProjectResolverProps) {
  const { mounted, submittedBuilds } = useLabAuth();

  if (!mounted) {
    return (
      <div className="mx-auto max-w-328 px-5 py-14 sm:px-8 lg:px-10">
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-secondary/40" />
      </div>
    );
  }

  const submitted = submittedBuilds.find((p) => p.slug === slug);
  if (!submitted) {
    return (
      <div className="mx-auto max-w-328 px-5 py-16 sm:px-8 lg:px-10">
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <Wrench className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
          <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
            Hardware Case Study Not Found
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            The requested build slug (&ldquo;{slug}&rdquo;) is neither in the published archive nor your current browser workbench submissions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              className="bg-primary text-primary-foreground hover:bg-lab"
              render={<Link href="/#works" />}
            >
              <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
              Browse Works Archive
            </Button>
            <Button variant="outline" render={<Link href="/profile?tab=submissions" />}>
              View My Submissions
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const fallbackPrev = HARDWARE_PROJECTS[0];
  const fallbackNext = HARDWARE_PROJECTS[1] ?? HARDWARE_PROJECTS[0];
  const related = HARDWARE_PROJECTS.filter(
    (p) => p.domain === submitted.domain
  ).slice(0, 3);

  return (
    <ProjectDossierView
      project={submitted}
      prev={fallbackPrev}
      next={fallbackNext}
      related={related.length > 0 ? related : HARDWARE_PROJECTS.slice(0, 3)}
      missing={missing}
    />
  );
}

