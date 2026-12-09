import { redirect } from "next/navigation";
import { getFeaturedProject, getProjectBySlug } from "@/data/projects";

export default async function LegacyProjectRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  if (slug) {
    const matched = getProjectBySlug(slug);
    if (matched) {
      redirect(`/projects/${matched.slug}`);
    }
    const featured = getFeaturedProject();
    redirect(
      `/projects/${featured.slug}?missing=${encodeURIComponent(slug)}`
    );
  }

  redirect(`/projects/${getFeaturedProject().slug}`);
}
