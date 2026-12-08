import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { HARDWARE_PROJECTS } from "@/data/projects";
import { siteConfig } from "@/data/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <p className="font-heading text-sm font-semibold text-foreground">
              {siteConfig.shortName}
            </p>
            <p className="text-xs text-muted-foreground">
              {siteConfig.collegeName} · {siteConfig.location}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="font-mono">
              {HARDWARE_PROJECTS.length} documented builds
            </span>
            <Separator orientation="vertical" className="h-4" />
            <Link
              href="/lab"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Lab Equipment
            </Link>
            <Link
              href="/lab#submit"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Submit Project
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
