"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect } from "react";

export function AnimatedCounter({ value }: { value: number }) {
  const shouldReduceMotion = useReducedMotion();
  const motionVal = useMotionValue(value);
  const rounded = useTransform(() => Math.round(motionVal.get()));

  useEffect(() => {
    if (shouldReduceMotion) {
      motionVal.jump(value);
      return;
    }

    motionVal.jump(0);
    const controls = animate(motionVal, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => {
      controls.stop();
    };
  }, [value, shouldReduceMotion, motionVal]);

  return <motion.span>{rounded}</motion.span>;
}
