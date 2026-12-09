"use client";

import { Bookmark } from "lucide-react";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { cn } from "@/lib/utils";

interface SaveBuildButtonProps {
  slug: string;
  title: string;
  showLabel?: boolean;
  className?: string;
}

/**
 * Accessible toggle button to save/bookmark a hardware build into the
 * current member workbench (or guest queue before sign-in).
 */
export function SaveBuildButton({
  slug,
  title,
  showLabel = false,
  className,
}: SaveBuildButtonProps) {
  const { mounted, isSaved, toggleSavedBuild } = useLabAuth();
  const saved = mounted ? isSaved(slug) : false;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${title} from saved builds`
          : `Save ${title} to lab workbench`
      }
      onClick={() => toggleSavedBuild(slug)}
      className={cn(
        "inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        saved
          ? "border-lab/45 bg-lab-soft text-lab hover:bg-lab-soft/80"
          : "border-border bg-card text-muted-foreground hover:border-lab/40 hover:text-foreground",
        className
      )}
    >
      <Bookmark
        className={cn("size-3.5 shrink-0", saved && "fill-current")}
        aria-hidden="true"
      />
      {showLabel ? (
        <span>{saved ? "Saved to Workbench" : "Save Build"}</span>
      ) : (
        <span className="sr-only sm:not-sr-only">{saved ? "Saved" : "Save"}</span>
      )}
    </button>
  );
}

