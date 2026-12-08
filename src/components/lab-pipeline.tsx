"use client";

import { Activity, BookCheck, Cpu, Layers } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const STAGES = [
  {
    step: "01",
    title: "Schematic & CAD",
    detail: "KiCad layout, STEP enclosure, and BOM freeze",
    icon: Layers,
  },
  {
    step: "02",
    title: "Bench Fabrication",
    detail: "2-layer PCB mill/reflow & carbon-nylon prints",
    icon: Cpu,
  },
  {
    step: "03",
    title: "Scope & Load Verify",
    detail: "Power rail ripple, bus decode & thermal check",
    icon: Activity,
  },
  {
    step: "04",
    title: "IEDC Archive",
    detail: "Photos, BOM & firmware links published",
    icon: BookCheck,
  },
];

export function LabPipeline() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-md border border-border bg-card p-5">
      <div className="mb-4 flex flex-col gap-0.5">
        <h3 className="font-heading text-base font-semibold text-foreground">
          Bench-to-Archive Signal Flow
        </h3>
        <p className="text-xs text-muted-foreground">
          How student prototypes move from KiCad schematics to verified archive builds.
        </p>
      </div>

      <div className="relative grid gap-4 md:grid-cols-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 800 24"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-9 right-12 left-12 hidden h-6 w-[calc(100%-6rem)] md:block"
        >
          <line
            x1="0"
            y1="12"
            x2="800"
            y2="12"
            stroke="var(--border)"
            strokeWidth="2"
          />
          {!shouldReduceMotion && (
            <motion.line
              x1="0"
              y1="12"
              x2="800"
              y2="12"
              stroke="var(--primary)"
              strokeWidth="2"
              strokeDasharray="16 24"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: -80 }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}
        </svg>

        {STAGES.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <motion.div
              key={stage.step}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.25,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 flex flex-col gap-2 rounded-sm border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-8 items-center justify-center rounded-sm border border-primary/25 bg-accent text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {stage.step}
                </span>
              </div>
              <h4 className="font-heading text-sm font-semibold text-foreground">
                {stage.title}
              </h4>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {stage.detail}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
