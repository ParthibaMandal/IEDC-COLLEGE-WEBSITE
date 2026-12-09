"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarCheck, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BenchBookingForm } from "@/components/shared/bench-booking-form";
import { useLabAuth } from "@/components/auth/lab-auth-provider";

/**
 * Interactive lab equipment booking section for `/lab#book`.
 * Pre-selects a station when navigated via `?tool=...#book`.
 */
export function LabBookingPanel() {
  const searchParams = useSearchParams();
  const requestedTool = searchParams.get("tool") ?? undefined;
  const { mounted, user, bookings } = useLabAuth();

  return (
    <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-2xs lg:grid-cols-12 lg:p-8">
      <div className="flex flex-col justify-between gap-4 lg:col-span-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lab">
            <CalendarCheck className="size-3.5" aria-hidden="true" />
            <span>Bench Scheduling</span>
          </div>
          <h2 className="mt-2 font-heading text-[1.65rem] leading-tight font-bold text-foreground">
            Reserve Makerspace Equipment
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            Book a 2-hour bench window for SMD rework, 4-channel oscilloscope probing, SLA/FDM fabrication, or programmable DC load sweeps.
          </p>
        </div>

        <div className="rounded-xl border border-border/80 bg-secondary/50 p-4 text-xs">
          {mounted && user ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-foreground">
                  Booking as {user.name} ({user.department})
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {bookings.length} active reservation{bookings.length === 1 ? "" : "s"} in your workbench.
                </p>
              </div>
              <Button
                size="xs"
                variant="outline"
                className="bg-card"
                render={<Link href="/profile?tab=bookings" />}
              >
                Manage Bookings
                <ExternalLink className="ml-1 size-3" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted-foreground">
                Sign in or create an account to keep bench reservations synced across your workbench.
              </p>
              <Button
                size="xs"
                variant="outline"
                className="bg-card"
                render={<Link href="/login" />}
              >
                Sign In
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <BenchBookingForm initialGroup={requestedTool} />
      </div>
    </div>
  );
}

