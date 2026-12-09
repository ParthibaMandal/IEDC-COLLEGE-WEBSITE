import Link from "next/link";
import { HARDWARE_PROJECTS, siteConfig } from "@/data/projects";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-328 flex-col justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <div className="flex flex-col gap-0.5">
          <p className="font-heading text-[0.9375rem] font-semibold text-foreground">
            {siteConfig.shortName}
          </p>
          <p className="text-xs text-muted-foreground">
            {siteConfig.collegeName} · {siteConfig.location}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">
            {HARDWARE_PROJECTS.length} documented builds
          </span>
          <Link href="/#selected" className="hover:text-foreground">
            Selected Work
          </Link>
          <Link href="/#capabilities" className="hover:text-foreground">
            Capabilities
          </Link>
          <Link href="/lab#book" className="hover:text-foreground">
            Book Bench
          </Link>
          <Link href="/profile" className="hover:text-foreground">
            Member Profile
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Sign In
          </Link>
          <Link href="/signup" className="hover:text-foreground">
            Create Account
          </Link>
          <Link href="/lab#submit" className="font-medium text-lab hover:underline">
            Submit Project
          </Link>
        </div>
      </div>
    </footer>
  );
}
