"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Cpu, LogIn, Menu, User } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CommandFinder } from "@/components/layout/command-finder";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/data/projects";
import { cn } from "@/lib/utils";
import type { NavLinkItem } from "@/types/project";

export function SiteHeader() {
  const pathname = usePathname();
  const { mounted, user, savedSlugs } = useLabAuth();
  const [activeSection, setActiveSection] = useState<NavLinkItem["key"]>("selected");
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthOrProfileRoute =
    pathname.startsWith("/profile") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signin") ||
    pathname.startsWith("/signup");

  const activeKey: NavLinkItem["key"] | null = isAuthOrProfileRoute
    ? null
    : pathname === "/lab"
      ? "lab"
      : pathname.startsWith("/projects") || pathname.startsWith("/project")
        ? "works"
        : activeSection;

  useEffect(() => {
    if (pathname !== "/" || typeof IntersectionObserver === "undefined") return;

    const sectionIds: Array<Exclude<NavLinkItem["key"], "lab">> = [
      "selected",
      "works",
      "capabilities",
      "people",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as Exclude<NavLinkItem["key"], "lab">);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-17 w-full max-w-328 items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href="/" className="group flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 rounded-sm">
          <span
            aria-hidden="true"
            className="inline-flex size-8.5 items-center justify-center rounded-md bg-primary text-primary-foreground transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04] group-hover:bg-lab group-active:scale-95"
          >
            <Cpu className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="font-heading text-[0.9375rem] leading-tight font-semibold text-foreground">
              {siteConfig.shortName}
            </span>
            <span className="text-xs text-muted-foreground">
              {siteConfig.collegeName}
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 min-[900px]:flex">
          {siteConfig.navLinks.map((item) => {
            const isActive = item.key === activeKey;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "text-lab"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-nav-indicator"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 36,
                    }}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-md bg-lab-soft"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
          <div className="ml-2 flex shrink-0 items-center gap-1.5">
            <CommandFinder />
            {mounted && user ? (
              <Link
                href="/profile"
                aria-current={pathname.startsWith("/profile") ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  pathname.startsWith("/profile")
                    ? "border-lab/40 bg-lab-soft text-lab"
                    : "border-border bg-card text-foreground hover:border-lab/40 hover:text-lab"
                )}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-4.5 items-center justify-center rounded-full bg-lab font-mono text-[10px] font-semibold text-white"
                >
                  {user.name[0]?.toUpperCase() ?? "M"}
                </span>
                <span className="max-w-22 truncate">{user.name.split(" ")[0]}</span>
                {savedSlugs.length > 0 && (
                  <span className="rounded bg-secondary px-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                    {savedSlugs.length}
                  </span>
                )}
              </Link>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 whitespace-nowrap text-muted-foreground hover:text-foreground"
                  render={<Link href="/login" />}
                >
                  Sign In
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 whitespace-nowrap bg-card"
                  render={<Link href="/signup" />}
                >
                  Create Account
                </Button>
              </>
            )}
            <Button
              size="sm"
              className="shrink-0 whitespace-nowrap bg-primary text-primary-foreground hover:bg-lab"
              render={<Link href="/lab#submit" />}
            >
              Submit a Build
            </Button>
          </div>
        </nav>

        <div className="flex items-center gap-2 min-[900px]:hidden">
          <CommandFinder />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 bg-card shadow-2xs"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(19rem,86vw)] gap-4 p-5">
            <SheetHeader className="p-0 text-left">
              <SheetTitle className="font-heading text-[0.9375rem] font-semibold">
                {siteConfig.shortName}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {siteConfig.collegeName}
              </SheetDescription>
            </SheetHeader>
            <Separator />
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {siteConfig.navLinks.map((item) => {
                const isActive = item.key === activeKey;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-lab-soft text-lab"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Button
                className="mt-2 bg-primary text-primary-foreground hover:bg-lab"
                onClick={() => setMobileOpen(false)}
                render={<Link href="/lab#submit" />}
              >
                Submit a Build
              </Button>
              <Separator className="my-2" />
              {mounted && user ? (
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-lab/30 bg-lab-soft/50 px-3 py-2 text-sm font-medium text-lab"
                >
                  <User className="size-4" aria-hidden="true" />
                  <span>{user.name} · Workbench</span>
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    className="min-h-11 justify-start bg-card"
                    onClick={() => setMobileOpen(false)}
                    render={<Link href="/login" />}
                  >
                    <LogIn className="mr-2 size-4" aria-hidden="true" />
                    Sign In
                  </Button>
                  <Button
                    variant="outline"
                    className="min-h-11 justify-start bg-card"
                    onClick={() => setMobileOpen(false)}
                    render={<Link href="/signup" />}
                  >
                    Create Account
                  </Button>
                </div>
              )}
            </nav>
          </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
