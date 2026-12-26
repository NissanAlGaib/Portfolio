"use client";

import { motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { useRef, useState } from "react";

import { ease } from "@/components/motion";
import { ToolMark, ToolSpotlight, type Place, type Tool } from "@/components/tool-spotlight";
import { cn } from "@/lib/utils";

type Group = { title: string; tools: Tool[] };

// Tile widths on desktop, out of twelve columns, in group order.
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-3", "lg:col-span-5", "lg:col-span-4", "lg:col-span-5"];

const grid: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.09 } } };
const tile: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.94 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease, staggerChildren: 0.05, delayChildren: 0.15 } },
};
const chip: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  shown: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 360, damping: 20 } },
};

/**
 * The tools in tiles, beside a spotlight that tours the projects and lights up what each
 * one was built with. Picking a tool turns the spotlight to where it was used.
 */
export function ToolGrid({ groups, places }: { groups: Group[]; places: Place[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  // The tour starts on the first place that has a picture.
  const [index, setIndex] = useState(() => Math.max(places.findIndex((place) => place.images.length), 0));
  const [held, setHeld] = useState(false); // the visitor stopped the tour
  const [over, setOver] = useState(false); // the pointer or keyboard is on the spotlight
  const spotlight = useRef<HTMLDivElement>(null);
  const seen = useInView(spotlight, { amount: 0.6 });
  const reduced = useReducedMotion();

  const tools = groups.flatMap((group) => group.tools);
  const tool = tools.find((t) => t.name === (hovered ?? picked)) ?? null;
  // The tour only tints its tools. Once the visitor chooses something, the rest step back too.
  const chosen = tool !== null || held || over;
  const uses = (t: Tool) => (tool ? t === tool : t.used.includes(places[index].name));

  const show = (next: number, stop: boolean) => {
    setIndex(next);
    if (!stop) return;
    setHeld(true);
    setPicked(null);
    setHovered(null);
  };

  return (
    <motion.div
      className="grid grid-cols-1 gap-2.5 lg:grid-cols-12 lg:gap-[clamp(8px,1.4svh,12px)]"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
      variants={grid}
    >
      {groups.map((group, at) => (
        <motion.div
          data-reveal
          key={group.title}
          variants={tile}
          className={cn("rounded-2xl border border-white/10 bg-[#0e1020] p-3 lg:p-[clamp(12px,2svh,20px)]", SPANS[at % SPANS.length])}
        >
          <h3 className="font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">{group.title}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5 lg:mt-[clamp(8px,1.4svh,12px)] lg:gap-2">
            {group.tools.map((t) => {
              const lit = uses(t);
              return (
                <motion.li data-reveal key={t.name} variants={chip}>
                  <button
                    type="button"
                    aria-pressed={picked === t.name}
                    // Mouse and keyboard preview; a click or tap keeps the choice until clicked again.
                    onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(t.name)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={(event) => event.target.matches(":focus-visible") && setHovered(t.name)}
                    onBlur={() => setHovered(null)}
                    onClick={() => {
                      setPicked(picked === t.name ? null : t.name);
                      if (picked === t.name) setHovered(null);
                    }}
                    style={{ "--brand-color": t.color } as React.CSSProperties}
                    className={cn(
                      "group flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-[13px] lg:px-3 lg:py-[clamp(5px,0.95svh,8px)] lg:text-sm transition duration-300 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent-blue",
                      lit &&
                        "border-(--brand-color) bg-[color-mix(in_srgb,var(--brand-color)_16%,transparent)] shadow-[0_0_18px_color-mix(in_srgb,var(--brand-color)_35%,transparent)]",
                      chosen && !lit && "opacity-35",
                    )}
                  >
                    <ToolMark
                      tool={t}
                      className="size-4.5 text-[11px] transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6"
                    />
                    {t.name}
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </motion.div>
      ))}

      <motion.div
        ref={spotlight}
        data-reveal
        variants={tile}
        onPointerEnter={(event) => event.pointerType === "mouse" && setOver(true)}
        onPointerLeave={() => setOver(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setOver(true)}
        onBlur={() => setOver(false)}
        className={cn(
          "rounded-2xl border border-accent-blue/40 bg-[#111534] p-3 lg:col-span-7 lg:p-[clamp(10px,1.6svh,16px)]",
          // On small screens, picking a tool brings the answer to the foot of the screen.
          picked && "max-lg:sticky max-lg:bottom-21 max-lg:z-10 max-lg:shadow-[0_-12px_30px_rgb(0_0_0/0.6)]",
        )}
      >
        <p aria-live="polite" className="sr-only">
          {tool ? `${tool.name} was used in ${tool.used.join(", ")}.` : held ? `Showing ${places[index].name}.` : ""}
        </p>
        <ToolSpotlight
          places={places}
          tools={tools}
          index={index}
          tool={tool}
          running={seen && !chosen && !reduced}
          held={held}
          onShow={show}
          onHold={(next) => {
            setHeld(next);
            if (!next) setPicked(null);
          }}
        />
      </motion.div>
    </motion.div>
  );
}
