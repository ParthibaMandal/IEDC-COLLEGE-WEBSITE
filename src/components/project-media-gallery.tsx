"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

interface GalleryImage {
  src: string;
  caption: string;
}

export function ProjectMediaGallery({
  images,
  title,
}: {
  images: GalleryImage[];
  title: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const thumbRingId = useId();
  const current = images[selectedIndex] ?? images[0];

  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      <figure className="overflow-hidden rounded-md border border-border bg-card">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${current.src}-${selectedIndex}`}
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={current.src}
                alt={current.caption || title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 65vw"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <figcaption className="min-h-10 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <AnimatePresence mode="wait">
            <motion.span
              key={current.caption}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.15 }}
              className="block"
            >
              {current.caption}
            </motion.span>
          </AnimatePresence>
        </figcaption>
      </figure>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => {
            const active = idx === selectedIndex;
            return (
              <motion.button
                key={`${img.src}-${idx}`}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.caption}`}
                className={cn(
                  "relative aspect-16/10 overflow-hidden rounded-sm border bg-muted transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "border-transparent opacity-100"
                    : "border-border opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  className="object-cover"
                  sizes="160px"
                />
                {active && (
                  <motion.span
                    layoutId={thumbRingId}
                    transition={{ type: "spring", bounce: 0.18, duration: 0.28 }}
                    className="pointer-events-none absolute inset-0 rounded-sm ring-2 ring-inset ring-primary"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
