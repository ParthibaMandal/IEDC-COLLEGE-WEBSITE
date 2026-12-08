import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BomTable } from "@/components/project/bom-table";
import { ProjectGallery } from "@/components/project/project-gallery";
import { ProjectCard } from "@/components/shared/project-card";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  HARDWARE_PROJECTS,
  getAdjacentProjects,
  getProjectBySlug,
  getRelatedProjects,
} from "@/data/projects";

export function generateStaticParams() {
  return HARDWARE_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Hardware Case Study" };
  }
  return {
    title: project.title,
    description: project.tagline,
  };
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ missing?: string }>;
}) {
  const { slug } = await params;
  const { missing } = await searchParams;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(project.slug);
  const related = getRelatedProjects(project, 3);
  const images =
    project.galleryImages.length > 0
      ? project.galleryImages
      : [{ src: project.coverImage, caption: project.title }];

  const externalLinks = [
    project.links.github && {
      label: "Source & Firmware",
      href: project.links.github,
      primary: true,
    },
    project.links.schematic && {
      label: "Schematics / PCB",
      href: project.links.schematic,
      primary: false,
    },
    project.links.cad && {
      label: "CAD / STL",
      href: project.links.cad,
      primary: false,
    },
    project.links.demoVideo && {
      label: "Demo Video",
      href: project.links.demoVideo,
      primary: false,
    },
  ].filter(Boolean) as Array<{ label: string; href: string; primary: boolean }>;

  return (
    <div className="mx-auto flex w-full max-w-328 flex-col gap-9 px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
      {missing && (
        <Alert className="border-copper/35 bg-copper-soft text-foreground">
          <AlertDescription className="text-foreground">
            Build “{missing}” was not found — showing featured lab prototype
            instead.
          </AlertDescription>
          <AlertAction>
            <Link
              href="/#works"
              className="text-xs font-semibold text-lab underline underline-offset-4"
            >
              Browse all builds
            </Link>
          </AlertAction>
        </Alert>
      )}

      <div className="flex flex-col gap-4.5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/#works" />}>
                All Builds
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                render={
                  <Link
                    href={`/?domain=${encodeURIComponent(project.domain)}#works`}
                  />
                }
              >
                {project.domain}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium">
                {project.title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="rounded-xs border-lab/30 bg-lab-soft px-2 py-0.5 text-xs font-medium text-lab"
              >
                {project.domain}
              </Badge>
              <StatusBadge status={project.status} />
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {project.year} · {project.semester}
              </span>
            </div>
            <h1 className="font-heading text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.08] font-bold">
              {project.title}
            </h1>
            <p className="max-w-3xl text-[1.0625rem] leading-relaxed text-muted-foreground">
              {project.tagline}
            </p>
          </div>

          {externalLinks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {externalLinks.map((item) => (
                <Button
                  key={item.label}
                  size="sm"
                  variant={item.primary ? "default" : "outline"}
                  className={
                    item.primary
                      ? "bg-primary text-primary-foreground hover:bg-lab"
                      : "bg-card shadow-2xs"
                  }
                  render={
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  {item.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <ProjectGallery title={project.title} images={images} />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-22 lg:col-span-4">
          <Card className="border-border bg-card shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Key Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="rounded-md border border-border bg-background px-3 py-2">
                <div className="text-xs text-muted-foreground">
                  Primary Platform
                </div>
                <div className="font-mono text-sm font-medium text-foreground">
                  {project.primaryPlatform}
                </div>
              </div>
              <dl className="flex flex-col gap-3">
                {project.keySpecs.map((spec, idx) => (
                  <div key={spec.label} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs text-muted-foreground">
                        {spec.label}
                      </dt>
                      <dd className="text-right font-mono text-xs font-medium tabular-nums text-foreground">
                        {spec.value}
                      </dd>
                    </div>
                    {idx < project.keySpecs.length - 1 && <Separator />}
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Student Builders
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <ul className="flex flex-col gap-3">
                {project.team.map((member, idx) => (
                  <li key={member.name} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">
                          {member.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {member.role}
                        </span>
                        <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                          {member.department} · Batch {member.batchYear}
                        </span>
                      </div>
                      {member.githubUrl && (
                        <a
                          href={member.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-lab hover:underline"
                        >
                          GitHub
                        </a>
                      )}
                    </div>
                    {idx < project.team.length - 1 && <Separator />}
                  </li>
                ))}
              </ul>

              {project.mentor && (
                <>
                  <Separator />
                  <div className="text-xs text-muted-foreground">
                    <strong className="font-medium text-foreground">
                      Mentor:
                    </strong>{" "}
                    {project.mentor}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <section className="grid gap-5 md:grid-cols-3">
        <Card className="border-border bg-card shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Problem Statement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.problemStatement}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              System Architecture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.architectureSummary}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Bench Findings &amp; Iterations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.lessonsLearned}
            </p>
          </CardContent>
        </Card>
      </section>

      <BomTable bom={project.bom} />

      <nav
        aria-label="Case study pagination"
        className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2"
      >
        <Link
          href={`/projects/${prev.slug}`}
          className="flex flex-col gap-1 rounded-md border border-border bg-card px-5 py-4 shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-lab hover:shadow-xs"
        >
          <span className="font-mono text-xs text-muted-foreground">
            ← Previous Build
          </span>
          <span className="font-heading text-base font-semibold text-foreground">
            {prev.title}
          </span>
        </Link>
        <Link
          href={`/projects/${next.slug}`}
          className="flex flex-col items-end gap-1 rounded-md border border-border bg-card px-5 py-4 text-right shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-lab hover:shadow-xs"
        >
          <span className="font-mono text-xs text-muted-foreground">
            Next Build →
          </span>
          <span className="font-heading text-base font-semibold text-foreground">
            {next.title}
          </span>
        </Link>
      </nav>

      <section className="flex flex-col gap-5 pt-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-heading text-[1.35rem] font-semibold">
            Related Lab Builds
          </h2>
          <Button
            variant="outline"
            size="sm"
            className="bg-card shadow-2xs"
            render={<Link href="/#works" />}
          >
            Back to Portfolio
          </Button>
        </div>
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ProjectCard key={item.slug} project={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
