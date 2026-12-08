import {
  ArrowLeft,
  Box,
  Cpu,
  ExternalLink,
  FileCode2,
  GitBranch,
  GraduationCap,
  PlayCircle,
  UserCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BomTable } from "@/components/bom-table";
import { ProjectCard } from "@/components/project-card";
import { ProjectMediaGallery } from "@/components/project-media-gallery";
import { RevealSection } from "@/components/reveal-section";
import { StatusBadge } from "@/components/status-badge";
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
import { Separator } from "@/components/ui/separator";
import {
  HARDWARE_PROJECTS,
  getProjectBySlug,
  getRelatedProjects,
} from "@/data/projects";

export function generateStaticParams() {
  return HARDWARE_PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Build Not Found" };
  }
  return {
    title: project.title,
    description: project.tagline,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const related = getRelatedProjects(project, 3);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Archive</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href={`/?domain=${encodeURIComponent(project.domain)}#archive`}
                >
                  {project.domain}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{project.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{project.domain}</Badge>
              <StatusBadge status={project.status} />
              <span className="font-mono text-xs text-muted-foreground">
                {project.year} · {project.semester}
              </span>
            </div>

            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {project.title}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
              {project.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.links.github && (
              <Button asChild size="sm">
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitBranch data-icon="inline-start" />
                  Source & Firmware
                  <ExternalLink data-icon="inline-end" />
                </a>
              </Button>
            )}
            {project.links.schematic && (
              <Button asChild size="sm" variant="outline" className="bg-card">
                <a
                  href={project.links.schematic}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileCode2 data-icon="inline-start" />
                  Schematics / PCB
                </a>
              </Button>
            )}
            {project.links.cad && (
              <Button asChild size="sm" variant="outline" className="bg-card">
                <a
                  href={project.links.cad}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Box data-icon="inline-start" />
                  CAD / STL
                </a>
              </Button>
            )}
            {project.links.demoVideo && (
              <Button asChild size="sm" variant="outline" className="bg-card">
                <a
                  href={project.links.demoVideo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <PlayCircle data-icon="inline-start" />
                  Demo Video
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ProjectMediaGallery
            images={project.galleryImages}
            title={project.title}
          />
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-primary" aria-hidden="true" />
              <h2 className="font-heading text-base font-semibold text-foreground">
                Key Specifications
              </h2>
            </div>

            <div className="flex flex-col gap-1 rounded-sm border border-border bg-muted/40 px-3 py-2">
              <span className="text-xs text-muted-foreground">
                Primary Platform
              </span>
              <span className="font-mono text-sm font-medium text-foreground">
                {project.primaryPlatform}
              </span>
            </div>

            <dl className="flex flex-col gap-3">
              {project.keySpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-baseline justify-between gap-4 border-b border-border pb-2 last:border-b-0 last:pb-0"
                >
                  <dt className="text-xs text-muted-foreground">
                    {spec.label}
                  </dt>
                  <dd className="text-right font-mono text-xs font-medium text-foreground">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <GraduationCap
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <h2 className="font-heading text-base font-semibold text-foreground">
                Student Builders
              </h2>
            </div>

            <ul className="flex flex-col gap-3">
              {project.team.map((member) => (
                <li
                  key={member.name}
                  className="flex items-start justify-between gap-2 border-b border-border pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-foreground">
                      {member.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {member.role}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {member.department} · Batch {member.batchYear}
                    </span>
                  </div>
                  {member.githubUrl && (
                    <a
                      href={member.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                    >
                      GitHub
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {project.mentor && (
              <>
                <Separator />
                <div className="flex items-start gap-2 text-xs text-muted-foreground">
                  <UserCheck
                    className="mt-0.5 size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-medium text-foreground">
                      Mentor:
                    </strong>{" "}
                    {project.mentor}
                  </span>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      <RevealSection>
        <section className="grid gap-5 md:grid-cols-3">
          <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-5">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Problem Statement
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.problemStatement}
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-5">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              System Architecture
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.architectureSummary}
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-5">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Bench Findings & Iterations
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.lessonsLearned}
            </p>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.05}>
        <BomTable items={project.bom} />
      </RevealSection>

      {related.length > 0 && (
        <section className="flex flex-col gap-4 border-t border-border pt-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Related Hardware Builds
            </h2>
            <Button asChild variant="outline" size="sm" className="bg-card">
              <Link href="/">
                <ArrowLeft data-icon="inline-start" />
                Back to Archive
              </Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard key={item.slug} project={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
