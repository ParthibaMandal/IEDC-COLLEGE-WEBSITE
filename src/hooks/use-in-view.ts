"use client";

import { useEffect, useRef, useState } from "react";

export function useOffscreenObserver<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isOffscreen, setIsOffscreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsOffscreen(!entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isOffscreen };
}
