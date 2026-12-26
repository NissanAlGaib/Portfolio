"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";

import { ease } from "@/components/motion";
import { cn } from "@/lib/utils";

export type Tool = { name: string; path: string | null; color: string; used: string[] };
/** A project, or anywhere else tools were used. */
export type Place = { name: string; label: string; images: string[]; phone: boolean; crop: string };

const SECONDS = 4.5; // how long each project stays up during the tour

const control =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 transition outline-none hover:border-accent-pink focus-visible:ring-2 focus-visible:ring-accent-blue [&>svg]:size-3.5";

export function ToolMark({ tool, className }: { tool: Tool; className: string }) {
  return tool.path ? (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("fill-(--brand-color)", className)}>
      <path d={tool.path} />
    </svg>
  ) : (
    <span
      aria-hidden
      className={cn("flex items-center justify-center rounded bg-(--brand-color) font-display font-bold text-white", className)}
    >
      {tool.name[0]}
    </span>
  );
}

const brand = (tool: Tool) => ({ "--brand-color": tool.color }) as React.CSSProperties;

/** The project's screenshots. Without any, its initials stand in. */
function Picture({ place }: { place: Place }) {
  if (place.phone && place.images.length) {
    return (
      <span className="flex h-full items-center justify-center gap-1.5 p-1.5">
        {place.images.slice(0, 3).map((src) => (
          <span key={src} className="relative aspect-[9/19] h-full overflow-hidden rounded-md border border-white/15">
            <Image src={src} alt="" fill sizes="80px" className="object-cover object-top" />
          </span>
        ))}
      </span>
    );
  }
  if (place.images.length) {
    const style = { objectPosition: place.crop };
    return <Image src={place.images[0]} alt="" fill sizes="(min-width: 1024px) 260px, 40vw" style={style} className="object-cover" />;
  }
  return (
    <span className="flex h-full items-center justify-center bg-linear-to-br from-accent-blue/30 to-accent-pink/20 font-display text-4xl font-bold tracking-tight text-transparent uppercase [-webkit-text-stroke:1px_var(--ink-foreground)]">
      {place.name
        .split(" ")
        .map((word) => word[0])
        .join("")}
    </span>
  );
}

/**
 * One project at a time, with the tools that went into it, or one tool with the places it
 * was used. The bar under it tours the projects.
 */
export function ToolSpotlight({
  places,
  tools,
  index,
  tool,
  running,
  held,
  onShow,
  onHold,
}: {
  places: Place[];
  tools: Tool[];
  index: number;
  tool: Tool | null; // the tool being looked at, if any
  running: boolean; // whether the tour is moving
  held: boolean; // whether the visitor stopped it
  onShow: (index: number, stop: boolean) => void;
  onHold: (held: boolean) => void;
}) {
  const place = places[index];
  const made = tools.filter((t) => t.used.includes(place.name));
  const step = (by: number) => onShow((index + by + places.length) % places.length, true);

  return (
    <div className="flex h-full flex-col justify-between gap-2 lg:gap-1">
      <div className="h-[clamp(76px,11.5svh,116px)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tool ? tool.name : place.name}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.2, ease }}
            className="flex h-full gap-3 lg:gap-4"
          >
            <div
              style={tool ? brand(tool) : undefined}
              className={cn(
                "relative h-full w-[38%] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-ink/60",
                tool && "flex items-center justify-center bg-[color-mix(in_srgb,var(--brand-color)_14%,transparent)]",
              )}
            >
              {tool ? <ToolMark tool={tool} className="size-12 text-2xl" /> : <Picture place={place} />}
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <p className="truncate font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase lg:text-[11px]">
                {tool ? `Used in ${tool.used.length === 1 ? "one place" : `${tool.used.length} places`}` : place.label}
              </p>
              <p className="truncate font-display text-lg leading-tight font-bold lg:text-2xl">{tool ? tool.name : place.name}</p>
              {tool ? (
                <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#b9bdd9]">
                  {tool.used.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => onShow(places.findIndex((p) => p.name === name), true)}
                        className="cursor-pointer underline decoration-accent-pink/60 underline-offset-4 outline-none hover:text-ink-foreground focus-visible:ring-2 focus-visible:ring-accent-blue"
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul aria-label={`Tools used in ${place.name}`} className="mt-1.5 flex flex-wrap gap-1.5 lg:gap-2">
                  {made.map((t, at) => (
                    <motion.li
                      key={t.name}
                      title={t.name}
                      style={brand(t)}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + at * 0.04, type: "spring", stiffness: 380, damping: 20 }}
                    >
                      <ToolMark tool={t} className="size-3.5 text-[9px] lg:size-4.5 lg:text-[11px]" />
                      <span className="sr-only">{t.name}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        {/* One bar per project. The current one fills, then hands on to the next. */}
        <ul aria-label="Projects" className="flex min-w-0 flex-1 gap-1">
          {places.map((p, at) => (
            <li key={p.name} className="flex-1">
              <button
                type="button"
                aria-label={`Show ${p.name}`}
                aria-current={at === index}
                title={p.name}
                onClick={() => onShow(at, true)}
                className="group/bar flex h-7 w-full cursor-pointer items-center outline-none"
              >
                <span className="h-1 w-full overflow-hidden rounded-full bg-white/15 transition-[height] group-hover/bar:h-1.5 group-focus-visible/bar:ring-2 group-focus-visible/bar:ring-accent-blue">
                  {at === index && (
                    <span
                      onAnimationEnd={() => onShow((index + 1) % places.length, false)}
                      style={{ animationDuration: `${SECONDS}s`, animationPlayState: running ? "running" : "paused" }}
                      className={cn(
                        "block h-full origin-left bg-accent-pink",
                        // Stopped by the visitor, it simply shows as filled.
                        !held && "animate-[spotlight-progress_linear_forwards] motion-reduce:animate-none",
                      )}
                    />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Previous project" onClick={() => step(-1)} className={control}>
          <ChevronLeft aria-hidden />
        </button>
        <button
          type="button"
          aria-label={held ? "Play the project tour" : "Pause the project tour"}
          onClick={() => onHold(!held)}
          className={cn(control, "motion-reduce:hidden")}
        >
          {held ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
        <button type="button" aria-label="Next project" onClick={() => step(1)} className={control}>
          <ChevronRight aria-hidden />
        </button>
      </div>
    </div>
  );
}
