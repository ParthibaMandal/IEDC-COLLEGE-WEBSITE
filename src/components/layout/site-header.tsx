"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Cpu, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [activeSection, setActiveSection] = useState<NavLinkItem["key"]>("selected");
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeKey: NavLinkItem["key"] =
    pathname === "/lab"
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
            className="inline-flex size-8.5 items-center justify-center rounded-md bg-primary text-primary-foreground transition-all duration-150 group-hover:scale-[1.04] group-hover:bg-lab group-active:scale-95"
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
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150",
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
            size="sm"
            className="ml-2 bg-primary text-primary-foreground hover:bg-lab"
            render={<Link href="/lab#submit" />}
          >
            Submit a Build
          </Button>
        </nav>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="min-[900px]:hidden"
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
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
