"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CalendarCheck, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { siteConfig } from "@/data/projects";
import type { BenchBooking } from "@/types/auth";
import { cn } from "@/lib/utils";

const TIME_SLOTS = [
  "09:00 – 11:00",
  "11:30 – 13:30",
  "14:00 – 16:00",
  "16:30 – 18:30",
];

interface BenchBookingFormProps {
  initialGroup?: string;
  onSuccess?: (booking: BenchBooking) => void;
}

/**
 * Interactive lab equipment reservation form backed by LabAuthProvider.
 */
export function BenchBookingForm({
  initialGroup,
  onSuccess,
}: BenchBookingFormProps) {
  const { addBenchBooking } = useLabAuth();
  const capabilities = siteConfig.labCapabilities;

  const matchedGroup =
    capabilities.find((c) => c.title === initialGroup)?.title ??
    capabilities[0].title;

  const [equipmentGroup, setEquipmentGroup] = useState(matchedGroup);
  const availableTools =
    capabilities.find((c) => c.title === equipmentGroup)?.equipment ?? [];
  const [toolName, setToolName] = useState(availableTools[0] ?? "");
  const [date, setDate] = useState("2026-04-20");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [projectNote, setProjectNote] = useState("");

  const [touchedNote, setTouchedNote] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState<BenchBooking | null>(null);

  const noteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialGroup && capabilities.some((c) => c.title === initialGroup)) {
      setEquipmentGroup(initialGroup);
      const nextTools =
        capabilities.find((c) => c.title === initialGroup)?.equipment ?? [];
      setToolName(nextTools[0] ?? "");
    }
  }, [initialGroup, capabilities]);

  const handleGroupChange = (nextGroup: string) => {
    setEquipmentGroup(nextGroup);
    const nextTools =
      capabilities.find((c) => c.title === nextGroup)?.equipment ?? [];
    setToolName(nextTools[0] ?? "");
  };

  const noteError =
    (touchedNote || submitted) && !projectNote.trim()
      ? "Enter a short bench purpose or prototype name."
      : "";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    if (!projectNote.trim()) {
      noteRef.current?.focus();
      return;
    }

    const created = addBenchBooking({
      equipmentGroup,
      toolName,
      date,
      slot,
      projectNote,
    });
    setConfirmed(created);
    setProjectNote("");
    setTouchedNote(false);
    setSubmitted(false);
    onSuccess?.(created);
  };

  return (
    <div className="space-y-4">
      {confirmed && (
        <Alert className="border-lab/35 bg-lab-soft/45" role="status" aria-live="polite">
          <CheckCircle2 className="size-4 text-lab" aria-hidden="true" />
          <AlertTitle className="font-display text-sm font-semibold text-foreground">
            Reserved {confirmed.toolName}
          </AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground">
            Confirmed for <span className="font-mono text-foreground">{confirmed.date}</span> during{" "}
            <span className="font-mono text-foreground">{confirmed.slot}</span>.
          </AlertDescription>
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="bench-group" className="block text-sm font-medium text-foreground">
              Lab Station
            </label>
            <select
              id="bench-group"
              value={equipmentGroup}
              onChange={(e) => handleGroupChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {capabilities.map((cap) => (
                <option key={cap.title} value={cap.title}>
                  {cap.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bench-tool" className="block text-sm font-medium text-foreground">
              Instrument / Tool
            </label>
            <select
              id="bench-tool"
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {availableTools.map((tool) => (
                <option key={tool} value={tool}>
                  {tool}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="bench-date" className="block text-sm font-medium text-foreground">
              Session Date
            </label>
            <Input
              id="bench-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 bg-background font-mono text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bench-slot" className="block text-sm font-medium text-foreground">
              2-Hour Window
            </label>
            <select
              id="bench-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {TIME_SLOTS.map((windowSlot) => (
                <option key={windowSlot} value={windowSlot}>
                  {windowSlot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bench-note" className="block text-sm font-medium text-foreground">
            Prototype & Test Note <span aria-hidden="true" className="text-copper">*</span>
          </label>
          <Input
            ref={noteRef}
            id="bench-note"
            required
            value={projectNote}
            onChange={(e) => setProjectNote(e.target.value)}
            onBlur={() => setTouchedNote(true)}
            aria-invalid={noteError ? "true" : "false"}
            aria-describedby={noteError ? "bench-note-err" : undefined}
            placeholder="e.g. Probe SPI clock integrity and buck ripple under 3A load"
            className={cn("h-10 bg-background", noteError && "border-destructive")}
          />
          {noteError && (
            <p id="bench-note-err" className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
              <span>{noteError}</span>
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="h-10 bg-lab text-white hover:bg-lab/90"
        >
          <CalendarCheck className="mr-2 size-4" aria-hidden="true" />
          Confirm Bench Slot
        </Button>
      </form>
    </div>
  );
}

