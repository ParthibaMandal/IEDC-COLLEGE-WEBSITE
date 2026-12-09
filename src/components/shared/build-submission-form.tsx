"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2, PlusCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { HARDWARE_DOMAINS } from "@/data/projects";
import type { HardwareDomain, HardwareProject, ProjectStatus } from "@/types/project";
import { cn } from "@/lib/utils";

type SubmissionField =
  | "title"
  | "tagline"
  | "primaryPlatform"
  | "problemStatement"
  | "architectureSummary"
  | "keySpecValue";

interface BuildSubmissionFormProps {
  onSuccess?: (project: HardwareProject) => void;
}

const STATUS_OPTIONS: ProjectStatus[] = ["Prototype", "Deployed", "Award Winner"];
const YEAR_OPTIONS = [2026, 2025, 2024];

function validateField(field: SubmissionField, value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    const labels: Record<SubmissionField, string> = {
      title: "Project title is required.",
      tagline: "One-line tagline is required.",
      primaryPlatform: "Primary compute or controller platform is required.",
      problemStatement: "Problem statement is required.",
      architectureSummary: "System architecture summary is required.",
      keySpecValue: "Measured specification value is required.",
    };
    return labels[field];
  }
  return "";
}

/**
 * Interactive prototype dossier submission form connected to LabAuthProvider.
 * Submitted projects immediately surface in the Works Archive and Command Finder.
 */
export function BuildSubmissionForm({ onSuccess }: BuildSubmissionFormProps) {
  const { addSubmittedBuild } = useLabAuth();

  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [domain, setDomain] = useState<HardwareDomain>("Robotics");
  const [year, setYear] = useState<number>(2026);
  const [semester, setSemester] = useState("S6 · IEDC");
  const [status, setStatus] = useState<ProjectStatus>("Prototype");
  const [primaryPlatform, setPrimaryPlatform] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [architectureSummary, setArchitectureSummary] = useState("");
  const [keySpecLabel, setKeySpecLabel] = useState("Control Loop");
  const [keySpecValue, setKeySpecValue] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const [touched, setTouched] = useState<Partial<Record<SubmissionField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [createdBuild, setCreatedBuild] = useState<HardwareProject | null>(null);

  const titleRef = useRef<HTMLInputElement>(null);
  const taglineRef = useRef<HTMLInputElement>(null);
  const platformRef = useRef<HTMLInputElement>(null);
  const specValueRef = useRef<HTMLInputElement>(null);
  const problemRef = useRef<HTMLTextAreaElement>(null);
  const archRef = useRef<HTMLTextAreaElement>(null);

  const values: Record<SubmissionField, string> = {
    title,
    tagline,
    primaryPlatform,
    problemStatement,
    architectureSummary,
    keySpecValue,
  };

  const getError = (field: SubmissionField): string =>
    touched[field] || submitted ? validateField(field, values[field]) : "";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);

    const order: Array<{ field: SubmissionField; focus: () => void }> = [
      { field: "title", focus: () => titleRef.current?.focus() },
      { field: "tagline", focus: () => taglineRef.current?.focus() },
      { field: "primaryPlatform", focus: () => platformRef.current?.focus() },
      { field: "keySpecValue", focus: () => specValueRef.current?.focus() },
      { field: "problemStatement", focus: () => problemRef.current?.focus() },
      { field: "architectureSummary", focus: () => archRef.current?.focus() },
    ];

    for (const item of order) {
      if (validateField(item.field, values[item.field])) {
        item.focus();
        return;
      }
    }

    const project = addSubmittedBuild({
      title,
      tagline,
      domain,
      year,
      semester,
      status,
      primaryPlatform,
      problemStatement,
      architectureSummary,
      keySpecLabel: keySpecLabel.trim() || "Primary Spec",
      keySpecValue,
      githubUrl,
    });

    setCreatedBuild(project);
    setTitle("");
    setTagline("");
    setPrimaryPlatform("");
    setProblemStatement("");
    setArchitectureSummary("");
    setKeySpecValue("");
    setGithubUrl("");
    setTouched({});
    setSubmitted(false);
    onSuccess?.(project);
  };

  const titleErr = getError("title");
  const taglineErr = getError("tagline");
  const platformErr = getError("primaryPlatform");
  const specErr = getError("keySpecValue");
  const problemErr = getError("problemStatement");
  const archErr = getError("architectureSummary");

  return (
    <div className="space-y-5">
      {createdBuild && (
        <Alert className="border-lab/35 bg-lab-soft/45" role="status" aria-live="polite">
          <CheckCircle2 className="size-4 text-lab" aria-hidden="true" />
          <AlertTitle className="font-display text-sm font-semibold text-foreground">
            Published &ldquo;{createdBuild.title}&rdquo; to Works Archive
          </AlertTitle>
          <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              Your prototype is now listed under {createdBuild.domain} ({createdBuild.year}) and indexed in Command Finder.
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="bg-lab text-white hover:bg-lab/90"
                render={<Link href={`/projects/${createdBuild.slug}`} />}
              >
                Inspect Case Study
                <ArrowUpRight className="ml-1 size-3.5" aria-hidden="true" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                render={<Link href="/#works" />}
              >
                View in Works Archive
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <p className="text-xs text-muted-foreground">
        Fields marked <span aria-hidden="true">*</span> are required. Submitted builds appear immediately in the interactive archive.
      </p>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="build-title" className="block text-sm font-medium text-foreground">
              Project Title <span aria-hidden="true" className="text-copper">*</span>
            </label>
            <Input
              ref={titleRef}
              id="build-title"
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, title: true }))}
              aria-invalid={titleErr ? "true" : "false"}
              aria-describedby={titleErr ? "build-title-err" : undefined}
              placeholder="e.g. Vayu-2 Telemetry Gimbal"
              className={cn("h-10 bg-background", titleErr && "border-destructive")}
            />
            {titleErr && (
              <p id="build-title-err" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                <span>{titleErr}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-platform" className="block text-sm font-medium text-foreground">
              Primary Platform <span aria-hidden="true" className="text-copper">*</span>
            </label>
            <Input
              ref={platformRef}
              id="build-platform"
              name="primaryPlatform"
              required
              value={primaryPlatform}
              onChange={(e) => setPrimaryPlatform(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, primaryPlatform: true }))}
              aria-invalid={platformErr ? "true" : "false"}
              aria-describedby={platformErr ? "build-platform-err" : undefined}
              placeholder="e.g. STM32G431 + TMC2209"
              className={cn("h-10 bg-background", platformErr && "border-destructive")}
            />
            {platformErr && (
              <p id="build-platform-err" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                <span>{platformErr}</span>
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="build-tagline" className="block text-sm font-medium text-foreground">
            One-Line Tagline <span aria-hidden="true" className="text-copper">*</span>
          </label>
          <Input
            ref={taglineRef}
            id="build-tagline"
            name="tagline"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            onBlur={() => setTouched((p) => ({ ...p, tagline: true }))}
            aria-invalid={taglineErr ? "true" : "false"}
            aria-describedby={taglineErr ? "build-tagline-err" : undefined}
            placeholder="Closed-loop 2-axis optical tracker with CAN-FD telemetry at 400 Hz"
            className={cn("h-10 bg-background", taglineErr && "border-destructive")}
          />
          {taglineErr && (
            <p id="build-tagline-err" className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
              <span>{taglineErr}</span>
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <label htmlFor="build-domain" className="block text-sm font-medium text-foreground">
              Domain
            </label>
            <select
              id="build-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value as HardwareDomain)}
              className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {HARDWARE_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-status" className="block text-sm font-medium text-foreground">
              Stage
            </label>
            <select
              id="build-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-year" className="block text-sm font-medium text-foreground">
              Year
            </label>
            <select
              id="build-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-input bg-background px-2.5 font-mono text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-semester" className="block text-sm font-medium text-foreground">
              Semester
            </label>
            <Input
              id="build-semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder="S6 · IEDC"
              className="h-10 bg-background font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="build-spec-label" className="block text-sm font-medium text-foreground">
              Measured Metric Label
            </label>
            <Input
              id="build-spec-label"
              value={keySpecLabel}
              onChange={(e) => setKeySpecLabel(e.target.value)}
              placeholder="e.g. Efficiency"
              className="h-10 bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-spec-value" className="block text-sm font-medium text-foreground">
              Measured Value <span aria-hidden="true" className="text-copper">*</span>
            </label>
            <Input
              ref={specValueRef}
              id="build-spec-value"
              required
              value={keySpecValue}
              onChange={(e) => setKeySpecValue(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, keySpecValue: true }))}
              aria-invalid={specErr ? "true" : "false"}
              aria-describedby={specErr ? "build-spec-err" : undefined}
              placeholder="e.g. 95.4% at 120W"
              className={cn("h-10 bg-background font-mono text-xs", specErr && "border-destructive")}
            />
            {specErr && (
              <p id="build-spec-err" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                <span>{specErr}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-github" className="block text-sm font-medium text-foreground">
              Repository URL (Optional)
            </label>
            <Input
              id="build-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="h-10 bg-background"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="build-problem" className="block text-sm font-medium text-foreground">
              Problem Statement <span aria-hidden="true" className="text-copper">*</span>
            </label>
            <Textarea
              ref={problemRef}
              id="build-problem"
              required
              rows={3}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, problemStatement: true }))}
              aria-invalid={problemErr ? "true" : "false"}
              aria-describedby={problemErr ? "build-problem-err" : undefined}
              placeholder="Describe the physical or campus constraint this prototype solves..."
              className={cn("bg-background", problemErr && "border-destructive")}
            />
            {problemErr && (
              <p id="build-problem-err" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                <span>{problemErr}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="build-arch" className="block text-sm font-medium text-foreground">
              Architecture Summary <span aria-hidden="true" className="text-copper">*</span>
            </label>
            <Textarea
              ref={archRef}
              id="build-arch"
              required
              rows={3}
              value={architectureSummary}
              onChange={(e) => setArchitectureSummary(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, architectureSummary: true }))}
              aria-invalid={archErr ? "true" : "false"}
              aria-describedby={archErr ? "build-arch-err" : undefined}
              placeholder="Summarize board layers, buses, firmware loop, and testbench outcome..."
              className={cn("bg-background", archErr && "border-destructive")}
            />
            {archErr && (
              <p id="build-arch-err" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                <span>{archErr}</span>
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          className="h-10 bg-primary text-primary-foreground hover:bg-lab"
        >
          <PlusCircle className="mr-2 size-4" aria-hidden="true" />
          Publish Prototype to Archive
        </Button>
      </form>
    </div>
  );
}

