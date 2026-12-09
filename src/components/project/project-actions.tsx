"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveBuildButton } from "@/components/shared/save-build-button";

interface ProjectActionsProps {
  slug: string;
  title: string;
}

/**
 * Interactive save bookmark and shareable URL copy actions on a project dossier.
 */
export function ProjectActions({ slug, title }: ProjectActionsProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback ignored under restricted permissions
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SaveBuildButton slug={slug} title={title} showLabel />
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={handleCopyLink}
        className="min-h-[34px] bg-card shadow-2xs"
      >
        {copied ? (
          <Check data-icon="inline-start" className="text-lab" aria-hidden="true" />
        ) : (
          <Link2 data-icon="inline-start" aria-hidden="true" />
        )}
        <span>{copied ? "Link Copied" : "Copy Link"}</span>
      </Button>
    </div>
  );
}

