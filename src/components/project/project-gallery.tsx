"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/types/project";

interface ProjectGalleryProps {
  title: string;
  images: GalleryImage[];
}

export function ProjectGallery({ title, images }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = images[activeIndex] ?? images[0];

  useEffect(() => {
    if (!lightboxOpen || images.length <= 1) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  return (
    <div>
      <figure className="overflow-hidden rounded-lg border border-border bg-card shadow-2xs">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <Image
            key={activeImage.src}
            src={activeImage.src}
            alt={activeImage.caption || title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover transition-opacity duration-150"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setLightboxOpen(true)}
            aria-label="Inspect prototype photo fullscreen"
            className="absolute right-3 bottom-3 h-7 border border-white/25 bg-foreground/80 px-2.5 text-xs font-medium text-card backdrop-blur-xs hover:bg-lab hover:text-white"
          >
            <Maximize2 data-icon="inline-start" />
            Inspect
          </Button>
        </div>
        <figcaption className="border-t border-border bg-background px-4 py-2.5 text-xs text-muted-foreground">
          {activeImage.caption}
        </figcaption>
      </figure>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${img.src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.caption}`}
                aria-pressed={isSelected}
                className={cn(
                  "relative aspect-16/10 cursor-pointer overflow-hidden rounded-md border bg-muted transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-lab opacity-100 ring-1 ring-lab"
                    : "border-border opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="w-[min(72rem,94vw)] max-w-6xl! gap-0 overflow-hidden p-0">
          <DialogHeader className="flex-row items-center justify-between gap-4 border-b border-border bg-background px-4 py-3 pr-12">
            <div className="flex flex-col gap-0.5">
              <DialogTitle className="text-[0.8125rem] font-semibold">
                {title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Fullscreen prototype inspection view
              </DialogDescription>
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + images.length) % images.length
                    )
                  }
                >
                  <ChevronLeft />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Next image"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % images.length)
                  }
                >
                  <ChevronRight />
                </Button>
              </div>
            )}
          </DialogHeader>
          <div className="relative flex h-[min(70dvh,42rem)] w-full items-center justify-center bg-muted">
            <Image
              src={activeImage.src}
              alt={activeImage.caption || title}
              fill
              sizes="94vw"
              className="object-contain"
            />
          </div>
          <div className="border-t border-border bg-background px-4 py-2.5 text-xs text-muted-foreground">
            {activeImage.caption}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
