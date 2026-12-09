"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, PlusCircle, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BuildSubmissionForm } from "@/components/shared/build-submission-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const VALIDATE_CMD = "npm run validate && npm run typecheck";

const PROJECT_TEMPLATE = `{
  slug: "your-build-slug",
  title: "Build Name — Short Hardware Subtitle",
  tagline: "One-line summary of the prototype and key platform.",
  domain: "Embedded",
  year: 2026,
  semester: "S6 ECE",
  status: "Prototype",
  primaryPlatform: "STM32F4 + Custom 2-Layer PCB",
  coverImage: "/images/projects/your-build-slug.jpg",
  galleryImages: [
    { src: "/images/projects/your-build-slug.jpg", caption: "Bench prototype view." },
  ],
  problemStatement: "...",
  architectureSummary: "...",
  lessonsLearned: "...",
  keySpecs: [{ label: "Supply Rail", value: "5V / 2A" }],
  bom: [{ partName: "STM32F411", partNumber: "STM32F411CEU6", category: "Compute", quantity: 1 }],
  team: [{ name: "Your Name", role: "Hardware & Firmware", department: "ECE", batchYear: 2026 }],
  links: { github: "https://github.com/iedc-college/your-build-slug" },
}`;

export function SubmissionHelpers() {
  const [copiedKey, setCopiedKey] = useState<"cmd" | "snippet" | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function copyText(key: "cmd" | "snippet", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1400);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-2xs">
      <Tabs defaultValue="live" className="gap-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-foreground">
            <Terminal className="size-3.5 text-lab" aria-hidden="true" />
            <span>Submission Toolkit</span>
          </div>
          <TabsList className="group-data-horizontal/tabs:h-auto flex-wrap gap-1 bg-transparent p-0">
            <TabsTrigger
              value="live"
              className="h-7 rounded-sm border border-border bg-card px-2.5 font-mono text-xs data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
            >
              <PlusCircle className="mr-1 size-3" aria-hidden="true" />
              Submit Live
            </TabsTrigger>
            <TabsTrigger
              value="validate"
              className="h-7 rounded-sm border border-border bg-card px-2.5 font-mono text-xs data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
            >
              Verify CLI
            </TabsTrigger>
            <TabsTrigger
              value="template"
              className="h-7 rounded-sm border border-border bg-card px-2.5 font-mono text-xs data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
            >
              projects.ts Template
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="live" className="p-4 sm:p-5">
          <BuildSubmissionForm />
        </TabsContent>

        <TabsContent value="validate" className="p-4">
          <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3.5 py-2.5">
            <code className="overflow-x-auto font-mono text-xs text-foreground">
              {VALIDATE_CMD}
            </code>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => copyText("cmd", VALIDATE_CMD)}
              className="shrink-0 bg-card"
            >
              {copiedKey === "cmd" ? (
                <Check data-icon="inline-start" className="text-lab" />
              ) : (
                <Copy data-icon="inline-start" />
              )}
              {copiedKey === "cmd" ? "Copied" : "Copy"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="template" className="p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[0.6875rem] text-muted-foreground">
                src/data/projects.ts → HARDWARE_PROJECTS
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => copyText("snippet", PROJECT_TEMPLATE)}
                className="shrink-0 bg-card"
              >
                {copiedKey === "snippet" ? (
                  <Check data-icon="inline-start" className="text-lab" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copiedKey === "snippet" ? "Copied" : "Copy Template"}
              </Button>
            </div>
            <pre className="max-h-56 overflow-auto overscroll-contain rounded-md border border-border bg-background p-3 font-mono text-[0.6875rem] leading-relaxed text-foreground">
              <code>{PROJECT_TEMPLATE}</code>
            </pre>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

