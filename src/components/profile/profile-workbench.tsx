"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Cpu,
  ExternalLink,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Wrench,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { BuildSubmissionForm } from "@/components/shared/build-submission-form";
import { BenchBookingForm } from "@/components/shared/bench-booking-form";
import { HARDWARE_PROJECTS } from "@/data/projects";

type ProfileTab = "overview" | "saved" | "submissions" | "bookings" | "settings";

const VALID_TABS: ProfileTab[] = [
  "overview",
  "saved",
  "submissions",
  "bookings",
  "settings",
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Lab Member Profile & Workbench dashboard featuring saved prototypes,
 * live build submissions, equipment reservations, and profile editing.
 */
export function ProfileWorkbench() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab") as ProfileTab | null;
  const initialTab: ProfileTab =
    requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : "overview";

  const {
    mounted,
    user,
    demoAccounts,
    savedSlugs,
    submittedBuilds,
    bookings,
    signInDemo,
    signOut,
    updateProfile,
    toggleSavedBuild,
    deleteSubmittedBuild,
    cancelBenchBooking,
  } = useLabAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  // Settings form state synchronized with current user
  const [editName, setEditName] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [editBatchYear, setEditBatchYear] = useState(2026);
  const [editRole, setEditRole] = useState("");
  const [editFocus, setEditFocus] = useState("");
  const [editGithub, setEditGithub] = useState("");
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");

  useEffect(() => {
    if (requestedTab && VALID_TABS.includes(requestedTab)) {
      setActiveTab(requestedTab);
    }
  }, [requestedTab]);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditDepartment(user.department);
      setEditBatchYear(user.batchYear);
      setEditRole(user.role);
      setEditFocus(user.focus);
      setEditGithub(user.githubUrl ?? "");
    }
  }, [user]);

  const allProjects = [...submittedBuilds, ...HARDWARE_PROJECTS];
  const savedProjects = allProjects.filter((p) => savedSlugs.includes(p.slug));

  const handleSaveSettings = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateProfile({
      name: editName.trim(),
      department: editDepartment.trim() || "ECE",
      batchYear: Number(editBatchYear) || 2026,
      role: editRole.trim() || "Student Builder",
      focus: editFocus.trim(),
      githubUrl: editGithub.trim() || undefined,
    });
    setSettingsSavedMsg("Lab member profile updated.");
    window.setTimeout(() => setSettingsSavedMsg(""), 3500);
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-secondary/40" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="rounded-2xl border border-border/90 bg-card p-6 sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lab">
            IEDC Hardware Lab · Workbench Portal
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Sign in to access your Lab Profile
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Manage bookmarked reference prototypes, reserve oscilloscopes or reflow benches, and publish new student build dossiers directly to the archive.
          </p>

          {savedSlugs.length > 0 && (
            <Alert className="mt-6 border-lab/30 bg-lab-soft/40">
              <Bookmark className="size-4 text-lab" aria-hidden="true" />
              <AlertTitle className="text-xs font-semibold">
                {savedSlugs.length} guest bookmark{savedSlugs.length === 1 ? "" : "s"} queued
              </AlertTitle>
              <AlertDescription className="text-xs text-muted-foreground">
                Create an account or sign in to preserve your bookmarked prototypes inside your member workbench.
              </AlertDescription>
            </Alert>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-lab"
              render={<Link href="/login" />}
            >
              <LogIn className="mr-2 size-4" aria-hidden="true" />
              Sign In
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/signup" />}
            >
              <UserPlus className="mr-2 size-4" aria-hidden="true" />
              Create Account
            </Button>
          </div>

          <div className="mt-8 border-t border-border/70 pt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Quick Demo Builder Access
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
              {demoAccounts.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => signInDemo(demo.email)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 px-4 py-3 text-left transition-colors hover:border-lab/50 hover:bg-lab-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div>
                    <p className="font-display text-sm font-semibold text-foreground">
                      {demo.name}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {demo.department} &rsquo;{String(demo.batchYear).slice(-2)} ·{" "}
                      {demo.clearanceLevel}
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-lab" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
      {/* Member Identity Card */}
      <section
        aria-label="Member identity and summary"
        className="mb-8 rounded-2xl border border-border/90 bg-card p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-lab/25 bg-lab-soft font-display text-lg font-bold text-lab sm:size-16 sm:text-xl"
            >
              {getInitials(user.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {user.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-lab-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-lab">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  {user.clearanceLevel}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {user.role} · <span className="font-mono text-foreground">{user.department}</span> Batch {user.batchYear}
              </p>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                {user.focus}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("bookings")}
            >
              <Wrench className="mr-1.5 size-3.5" aria-hidden="true" />
              Book Bench
            </Button>
            <Button
              type="button"
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-lab"
              onClick={() => setActiveTab("submissions")}
            >
              <Cpu className="mr-1.5 size-3.5" aria-hidden="true" />
              Submit Build
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={signOut}
              className="border-border text-muted-foreground hover:text-destructive"
            >
              <LogOut className="mr-1.5 size-3.5" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-border/70 pt-5 sm:max-w-lg sm:gap-6">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Saved Builds
            </dt>
            <dd className="mt-0.5 font-display text-xl font-bold tabular-nums text-foreground">
              {savedProjects.length}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Submissions
            </dt>
            <dd className="mt-0.5 font-display text-xl font-bold tabular-nums text-foreground">
              {submittedBuilds.length}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Bench Slots
            </dt>
            <dd className="mt-0.5 font-display text-xl font-bold tabular-nums text-foreground">
              {bookings.length}
            </dd>
          </div>
        </dl>
      </section>

      {/* 5-Tab Workbench */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ProfileTab)}
        className="space-y-6"
      >
        <TabsList className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-secondary/70 p-1.5 group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="overview" className="min-h-[38px] px-3.5 text-xs font-medium">
            Overview
          </TabsTrigger>
          <TabsTrigger value="saved" className="min-h-[38px] px-3.5 text-xs font-medium">
            Saved Builds ({savedProjects.length})
          </TabsTrigger>
          <TabsTrigger value="submissions" className="min-h-[38px] px-3.5 text-xs font-medium">
            My Submissions ({submittedBuilds.length})
          </TabsTrigger>
          <TabsTrigger value="bookings" className="min-h-[38px] px-3.5 text-xs font-medium">
            Bench Bookings ({bookings.length})
          </TabsTrigger>
          <TabsTrigger value="settings" className="min-h-[38px] px-3.5 text-xs font-medium">
            <Settings className="mr-1.5 size-3.5" aria-hidden="true" />
            Account Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-border/90 bg-card p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Pinned Reference Builds
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("saved")}
                  className="font-mono text-[11px] font-medium text-lab hover:underline"
                >
                  Manage All →
                </button>
              </div>
              {savedProjects.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No prototypes saved yet. Click Save on any project card in the Works Archive to pin its schematics and BOM here.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border/70">
                  {savedProjects.slice(0, 4).map((project) => (
                    <li
                      key={project.slug}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="font-display text-sm font-semibold text-foreground hover:text-lab"
                        >
                          {project.title}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {project.domain} · {project.primaryPlatform}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        render={<Link href={`/projects/${project.slug}`} />}
                      >
                        Inspect
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-border/90 bg-card p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Upcoming Bench Reservations
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("bookings")}
                  className="font-mono text-[11px] font-medium text-lab hover:underline"
                >
                  New Slot →
                </button>
              </div>
              {bookings.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No bench equipment booked yet. Reserve oscilloscopes, reflow tools, or printers in the Bench Bookings tab.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {bookings.slice(0, 3).map((bk) => (
                    <li
                      key={bk.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/40 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{bk.toolName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {bk.date} · {bk.slot}
                        </p>
                      </div>
                      <span className="rounded bg-lab-soft px-2 py-0.5 font-mono text-[10px] font-medium text-lab">
                        {bk.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-border/90 bg-secondary/45 p-6">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Quick Workbench Actions
              </h2>
              <div className="mt-4 grid gap-2.5">
                <Button
                  variant="outline"
                  className="justify-between bg-card"
                  render={<Link href="/#works" />}
                >
                  <span>Browse Full Works Archive</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  className="justify-between bg-card"
                  render={<Link href="/lab#capabilities" />}
                >
                  <span>Explore Lab Capabilities</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="justify-between bg-card"
                  onClick={() => setActiveTab("submissions")}
                >
                  <span>Submit a Student Prototype</span>
                  <Cpu className="size-4 text-lab" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="justify-between bg-card"
                  onClick={() => setActiveTab("bookings")}
                >
                  <span>Reserve Bench Equipment</span>
                  <CalendarClock className="size-4 text-lab" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </aside>
        </TabsContent>

        <TabsContent value="saved" className="space-y-4">
          <div className="rounded-2xl border border-border/90 bg-card p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Saved Prototypes & Reference BOMs
                </h2>
                <p className="text-xs text-muted-foreground">
                  Quick access to schematics, controller specs, and BOM tables you bookmarked.
                </p>
              </div>
              <Button size="sm" variant="outline" render={<Link href="/#works" />}>
                Explore Works Archive
              </Button>
            </div>

            {savedProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border py-12 text-center">
                <Bookmark className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
                <p className="mt-2 font-display text-sm font-semibold text-foreground">
                  No saved builds yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use the Save button on any hardware prototype card to pin it here.
                </p>
                <Button
                  size="sm"
                  className="mt-4 bg-primary text-primary-foreground hover:bg-lab"
                  render={<Link href="/#works" />}
                >
                  Browse Prototypes
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {savedProjects.map((project) => (
                  <article
                    key={project.slug}
                    className="flex flex-col justify-between rounded-xl border border-border/90 bg-background p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                        <span>{project.domain}</span>
                        <span>
                          {project.year} · {project.status}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-foreground">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {project.tagline}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                      <Button
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-lab"
                        render={<Link href={`/projects/${project.slug}`} />}
                      >
                        Open Case Study
                        <ExternalLink className="ml-1.5 size-3" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Remove ${project.title} from saved builds`}
                        onClick={() => toggleSavedBuild(project.slug)}
                      >
                        Remove
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="submissions" className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Submit a Hardware Prototype
            </h2>
            <p className="mt-1 mb-5 text-xs text-muted-foreground">
              Log a verified prototype directly into your browser session&rsquo;s Works Archive.
            </p>
            <BuildSubmissionForm />
          </div>

          <div className="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Your Published Submissions
            </h2>
            {submittedBuilds.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No custom prototypes submitted from this workbench yet. Fill out the form to publish one into the live portfolio grid.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {submittedBuilds.map((build) => (
                  <li
                    key={build.slug}
                    className="rounded-xl border border-border/80 bg-secondary/40 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-lab">
                          {build.domain} · {build.year}
                        </p>
                        <Link
                          href={`/projects/${build.slug}`}
                          className="mt-0.5 block font-display text-base font-semibold text-foreground hover:text-lab"
                        >
                          {build.title}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">{build.tagline}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteSubmittedBuild(build.slug)}
                        aria-label={`Delete submitted build ${build.title}`}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:border-destructive/40 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Reserve Bench Instrument
            </h2>
            <p className="mt-1 mb-5 text-xs text-muted-foreground">
              Book 2-hour windows for rework, logic probing, fabrication, or thermal testing.
            </p>
            <BenchBookingForm />
          </div>

          <div className="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Active Reservations ({bookings.length})
            </h2>
            {bookings.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No active equipment bookings under this profile.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {bookings.map((bk) => (
                  <li
                    key={bk.id}
                    className="rounded-xl border border-border/80 bg-secondary/40 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-semibold text-foreground">
                            {bk.toolName}
                          </span>
                          <span className="rounded bg-lab-soft px-2 py-0.5 font-mono text-[10px] font-medium text-lab">
                            {bk.status}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {bk.equipmentGroup} · {bk.date} · {bk.slot}
                        </p>
                        <p className="mt-1.5 text-xs text-foreground">{bk.projectNote}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Cancel reservation for ${bk.toolName} on ${bk.date}`}
                        onClick={() => cancelBenchBooking(bk.id)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="max-w-2xl">
          <div className="rounded-2xl border border-border/90 bg-card p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Account & Builder Details
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Updates synchronize across your header member pill and submitted build attribution.
            </p>

            {settingsSavedMsg && (
              <Alert className="mt-4 border-lab/35 bg-lab-soft/45" role="status" aria-live="polite">
                <CheckCircle2 className="size-4 text-lab" aria-hidden="true" />
                <AlertTitle className="text-xs font-semibold">{settingsSavedMsg}</AlertTitle>
              </Alert>
            )}

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="settings-name" className="block text-sm font-medium text-foreground">
                  Full Name
                </label>
                <Input
                  id="settings-name"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 bg-background"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="settings-dept" className="block text-sm font-medium text-foreground">
                    Department
                  </label>
                  <Input
                    id="settings-dept"
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    className="h-10 bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="settings-batch" className="block text-sm font-medium text-foreground">
                    Graduation Batch
                  </label>
                  <Input
                    id="settings-batch"
                    type="number"
                    min={2022}
                    max={2032}
                    value={editBatchYear}
                    onChange={(e) => setEditBatchYear(Number(e.target.value))}
                    className="h-10 bg-background font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="settings-role" className="block text-sm font-medium text-foreground">
                  Lab Role
                </label>
                <Input
                  id="settings-role"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="h-10 bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="settings-focus" className="block text-sm font-medium text-foreground">
                  Hardware Focus
                </label>
                <Input
                  id="settings-focus"
                  value={editFocus}
                  onChange={(e) => setEditFocus(e.target.value)}
                  className="h-10 bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="settings-github" className="block text-sm font-medium text-foreground">
                  GitHub URL (Optional)
                </label>
                <Input
                  id="settings-github"
                  type="url"
                  value={editGithub}
                  onChange={(e) => setEditGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="h-10 bg-background"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-lab">
                  Save Profile Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={signOut}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="mr-1.5 size-3.5" aria-hidden="true" />
                  Sign Out
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

