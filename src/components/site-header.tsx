"use client";

import { Cpu, Menu } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <motion.span
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
            className="flex size-9 items-center justify-center rounded-sm border border-primary/25 bg-primary text-primary-foreground"
          >
            <Cpu className="size-4" aria-hidden="true" />
          </motion.span>
          <span className="flex flex-col">
            <span className="font-heading text-base font-semibold leading-tight tracking-tight text-foreground">
              {siteConfig.shortName}
            </span>
            <span className="text-xs text-muted-foreground">
              {siteConfig.collegeName}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {siteConfig.navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/projects/")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={{ type: "spring", bounce: 0.16, duration: 0.32 }}
                    className="absolute inset-0 rounded-sm bg-accent"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
          <Button asChild size="sm" className="ml-2">
            <Link href="/lab#submit">Submit a Build</Link>
          </Button>
        </nav>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>{siteConfig.shortName}</SheetTitle>
                <SheetDescription>{siteConfig.collegeName}</SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-2 px-4 pt-4"
              >
                {siteConfig.navLinks.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/" || pathname.startsWith("/projects/")
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-sm border border-transparent px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "border-border bg-accent text-accent-foreground"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Button
                  asChild
                  className="mt-2"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/lab#submit">Submit a Build</Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
