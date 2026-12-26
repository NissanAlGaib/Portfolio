"use client";

import { Folder, House, Mail, User, Wrench } from "lucide-react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useState } from "react";

import { ease } from "@/components/motion";

const navItems = [
  { href: "#top", label: "Home", icon: House },
  { href: "#about", label: "About Me", icon: User },
  { href: "#projects", label: "Projects", icon: Folder },
  { href: "#tools", label: "Tools", icon: Wrench },
  { href: "#contact", label: "Contact", icon: Mail },
];

const LEAVES_BY = 0.35; // scroll progress at which the nav is gone off the top
const RETURNS_FROM = 0.6; // and at which it starts coming back up from the bottom

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/**
 * Pill nav pinned to the screen. It starts at the top of the hero, is pushed out of the
 * top as you scroll, and comes back docked at the bottom of the next section.
 * Each icon swaps to its label on hover or keyboard focus.
 */
export function FloatingNav({ progress }: { progress: MotionValue<number> }) {
  const [active, setActive] = useState<string | null>(null);

  // It changes edge halfway, while it is off screen. All three update in the same frame.
  const top = useTransform(progress, (p) => (p < 0.5 ? "7.8svh" : "auto"));
  const bottom = useTransform(progress, (p) => (p < 0.5 ? "auto" : "24px"));
  // The percentages are of the nav's own height, so these distances clear the screen edge.
  const y = useTransform(progress, (p) =>
    p < 0.5
      ? `calc(${-clamp(p / LEAVES_BY)} * (100% + 7.8svh + 12px))`
      : `calc(${1 - clamp((p - RETURNS_FROM) / (1 - RETURNS_FROM))} * (100% + 36px))`,
  );

  return (
    <motion.nav
      aria-label="Quick navigation"
      className="pointer-events-none fixed inset-x-0 z-50 flex justify-center text-ink-foreground"
      style={{ top, bottom, y }}
    >
      <motion.ul
        data-reveal
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.5, ease }}
        onPointerLeave={() => setActive(null)}
        className="pointer-events-auto flex rounded-full border border-white/10 bg-[#0c0c0e] px-2.5 shadow-[0_10px_30px_rgb(0_0_0/0.5)]"
      >
        {navItems.map(({ href, label, icon: Icon }) => (
          <li key={label}>
            <motion.a
              href={href}
              whileTap={{ scale: 0.92 }}
              onPointerEnter={() => setActive(label)}
              onFocus={() => setActive(label)}
              onBlur={() => setActive(null)}
              className="group relative flex h-[45px] w-14 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent-blue min-[360px]:w-16 sm:w-[69px]"
            >
              {active === label && (
                <motion.span
                  layoutId="nav-highlight"
                  aria-hidden
                  className="absolute inset-x-0 inset-y-1 rounded-full bg-white/10"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon
                aria-hidden
                className="relative size-6 transition duration-200 group-hover:scale-50 group-hover:opacity-0 group-focus-visible:scale-50 group-focus-visible:opacity-0 motion-reduce:transition-none"
              />
              <span className="absolute translate-y-1 font-mono text-xs font-bold whitespace-nowrap uppercase opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none">
                {label}
              </span>
            </motion.a>
          </li>
        ))}
      </motion.ul>
    </motion.nav>
  );
}
