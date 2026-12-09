const FALLBACK_SITE_URL = "https://iedc-hardware-lab.vercel.app";

/**
 * Resolve the canonical origin for metadata, robots, and sitemap generation.
 */
export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;

  if (!configured) return FALLBACK_SITE_URL;
  return configured.startsWith("http") ? configured : `https://${configured}`;
}

