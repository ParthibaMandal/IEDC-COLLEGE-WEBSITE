"use client";

import Image from "next/image";
import { useState } from "react";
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
  const current = images[selectedIndex] ?? images[0];

  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      <figure className="overflow-hidden rounded-md border border-border bg-card">
        <div className="relative aspect-16/10 w-full bg-muted">
          <Image
            src={current.src}
            alt={current.caption || title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 65vw"
          />
        </div>
        <figcaption className="border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          {current.caption}
        </figcaption>
      </figure>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={`${img.src}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.caption}`}
                className={cn(
                  "relative aspect-16/10 overflow-hidden rounded-sm border bg-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border opacity-80 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  className="object-cover"
                  sizes="160px"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
