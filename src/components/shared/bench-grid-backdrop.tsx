"use client";

import { useId } from "react";
import { useOffscreenObserver } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const PULSE_CELLS: ReadonlyArray<[number, number]> = [
  [2, 1],
  [5, 3],
  [9, 2],
  [14, 1],
  [18, 4],
  [22, 2],
  [27, 3],
  [31, 1],
  [11, 5],
  [24, 5],
];

export function BenchGridBackdrop() {
  const patternId = useId();
  const { ref, isOffscreen } = useOffscreenObserver<HTMLDivElement>();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        isOffscreen && "is-offscreen"
      )}
    >
      <svg className="bench-grid-mask size-full text-border">
        <defs>
          <pattern
            id={patternId}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        <g>
          {PULSE_CELLS.map(([col, row], idx) => (
            <rect
              key={`${col}-${row}`}
              className="grid-pulse-cell"
              width="31"
              height="31"
              x={col * 32 + 0.5}
              y={row * 32 + 0.5}
              style={{ animationDelay: `${idx * 0.45}s` }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
