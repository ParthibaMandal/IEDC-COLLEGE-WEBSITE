"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
  const [isZoomed, setIsZoomed] = useState(false);

  const activeImage = images[activeIndex] ?? images[0];

  useEffect(() => {
    if (!lightboxOpen || images.length <= 1) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsZoomed(false);
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsZoomed(false);
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  function handleLightboxOpenChange(nextOpen: boolean) {
    setLightboxOpen(nextOpen);
    if (!nextOpen) {
      setIsZoomed(false);
    }
  }

  return (
    <div>
      <figure className="overflow-hidden rounded-lg border border-border bg-card shadow-2xs">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeImage.src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={activeImage.src}
                alt={activeImage.caption || title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setLightboxOpen(true)}
            aria-label="Inspect prototype photo fullscreen"
            className="absolute right-3 bottom-3 z-10 h-7 border border-white/25 bg-foreground/85 px-2.5 text-xs font-medium text-card backdrop-blur-xs hover:bg-lab hover:text-white"
          >
            <Maximize2 data-icon="inline-start" />
            Inspect
          </Button>
        </div>
        <figcaption className="border-t border-border bg-background px-4 py-2.5 text-xs text-pretty text-muted-foreground">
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
                  "relative aspect-16/10 cursor-pointer overflow-hidden rounded-md border bg-muted transition-[opacity,border-color,transform] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

      <Dialog open={lightboxOpen} onOpenChange={handleLightboxOpenChange}>
        <DialogContent className="w-[min(72rem,94vw)] max-w-6xl! gap-0 overflow-hidden p-0">
          <DialogHeader className="flex-row items-center justify-between gap-4 border-b border-border bg-background px-4 py-3 pr-12">
            <div className="flex min-w-0 items-center gap-3">
              <DialogTitle className="truncate text-[0.8125rem] font-semibold">
                {title}
              </DialogTitle>
              {images.length > 1 && (
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {activeIndex + 1} / {images.length}
                </span>
              )}
              <DialogDescription className="sr-only">
                Fullscreen prototype inspection view
              </DialogDescription>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant={isZoomed ? "default" : "outline"}
                size="sm"
                aria-label={isZoomed ? "Reset zoom to 1x" : "Zoom in 2x to inspect details"}
                aria-pressed={isZoomed}
                onClick={() => setIsZoomed((prev) => !prev)}
                className={cn(
                  "h-7 px-2 font-mono text-xs tabular-nums",
                  isZoomed && "bg-lab text-white hover:bg-lab/90"
                )}
              >
                {isZoomed ? (
                  <ZoomOut data-icon="inline-start" />
                ) : (
                  <ZoomIn data-icon="inline-start" />
                )}
                {isZoomed ? "2×" : "1×"}
              </Button>
              {images.length > 1 && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Previous image"
                    onClick={() => {
                      setIsZoomed(false);
                      setActiveIndex(
                        (prev) => (prev - 1 + images.length) % images.length
                      );
                    }}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Next image"
                    onClick={() => {
                      setIsZoomed(false);
                      setActiveIndex((prev) => (prev + 1) % images.length);
                    }}
                  >
                    <ChevronRight />
                  </Button>
                </>
              )}
            </div>
          </DialogHeader>
          <div
            onClick={() => setIsZoomed((prev) => !prev)}
            className={cn(
              "relative h-[min(70dvh,42rem)] w-full overscroll-contain bg-muted",
              isZoomed
                ? "cursor-zoom-out overflow-auto"
                : "flex cursor-zoom-in items-center justify-center overflow-hidden"
            )}
          >
            <div
              className={cn(
                "relative transition-transform duration-200 ease-[var(--ease-out-expo)]",
                isZoomed ? "h-[160%] w-[160%]" : "h-full w-full"
              )}
            >
              <Image
                src={activeImage.src}
                alt={activeImage.caption || title}
                fill
                sizes="94vw"
                className="object-contain"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-border bg-background px-4 py-2.5 text-xs text-muted-foreground">
            <span className="text-pretty">{activeImage.caption}</span>
            <span className="hidden shrink-0 font-mono text-[0.6875rem] sm:inline">
              Click photo to toggle zoom
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
