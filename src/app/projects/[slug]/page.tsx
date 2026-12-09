import type { Metadata } from "next";
import { ProjectDossierView } from "@/components/project/project-dossier-view";
import { ClientProjectResolver } from "@/components/project/client-project-resolver";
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
    return <ClientProjectResolver slug={slug} missing={missing} />;
  }

  const { prev, next } = getAdjacentProjects(project.slug);
  const related = getRelatedProjects(project, 3);

  return (
    <ProjectDossierView
      project={project}
      prev={prev}
      next={next}
      related={related}
      missing={missing}
    />
  );
}
