"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { createContext, useContext } from "react";

/** How far the next section has covered the hero: 0 (not at all) to 1 (completely). */
export const HeroScroll = createContext<MotionValue<number> | null>(null);

export function useHeroScroll() {
  const none = useMotionValue(0);
  return useContext(HeroScroll) ?? none;
}
