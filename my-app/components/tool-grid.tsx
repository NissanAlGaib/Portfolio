"use client";

import { motion, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { ease } from "@/components/motion";
import { cn } from "@/lib/utils";

type Tool = { name: string; path: string | null; color: string; used: string[] };
type Group = { title: string; tools: Tool[] };
// What is being looked at: one tool, or one of the places tools were used.
type Focus = { kind: "tool" | "source"; name: string };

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

/** The tools in tiles. Picking one shows where it was used, and the other way round. */
export function ToolGrid({ groups, sources }: { groups: Group[]; sources: string[] }) {
  const [hovered, setHovered] = useState<Focus | null>(null);
  const [picked, setPicked] = useState<Focus | null>(null);
  const focus = hovered ?? picked;
  const names = useRef<HTMLUListElement>(null);

  const tools = groups.flatMap((group) => group.tools);
  const used = focus?.kind === "tool" ? (tools.find((tool) => tool.name === focus.name)?.used ?? []) : [];
  const uses = (tool: Tool) => (focus?.kind === "tool" ? tool.name === focus.name : tool.used.includes(focus!.name));

  useEffect(() => {
    const row = names.current;
    const first = row?.querySelector<HTMLElement>("[data-lit]");
    if (!row || !first || row.scrollWidth <= row.clientWidth) return;
    const left = first.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
    row.scrollTo({ left: left - 8, behavior: "smooth" });
  }, [focus?.kind, focus?.name]);

  // Mouse and keyboard preview; a click or tap keeps the choice until it is clicked again.
  const handlers = (kind: Focus["kind"], name: string) => ({
    "aria-pressed": picked?.kind === kind && picked.name === name,
    onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && setHovered({ kind, name }),
    onPointerLeave: () => setHovered(null),
    onFocus: (event: React.FocusEvent) => event.target.matches(":focus-visible") && setHovered({ kind, name }),
    onBlur: () => setHovered(null),
    onClick: () => {
      const same = picked?.kind === kind && picked.name === name;
      setPicked(same ? null : { kind, name });
      if (same) setHovered(null);
    },
  });

  const status = !focus
    ? "Pick a tool to see where I used it, or a project to see what went into it."
    : focus.kind === "tool"
      ? `${focus.name} was used in ${used.join(", ")}.`
      : `${focus.name} was built or played with ${tools.filter(uses).length} of these.`;

  return (
    <motion.div
      className="grid grid-cols-1 gap-2.5 lg:grid-cols-12 lg:gap-[clamp(8px,1.4svh,12px)]"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
      variants={grid}
    >
      {groups.map((group, index) => (
        <motion.div
          data-reveal
          key={group.title}
          variants={tile}
          className={cn("rounded-2xl border border-white/10 bg-[#0e1020] p-3 lg:p-[clamp(12px,2svh,20px)]", SPANS[index % SPANS.length])}
        >
          <h3 className="font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">{group.title}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5 lg:mt-[clamp(8px,1.4svh,12px)] lg:gap-2">
            {group.tools.map((tool) => {
              const lit = focus !== null && uses(tool);
              return (
                <motion.li data-reveal key={tool.name} variants={chip}>
                  <button
                    type="button"
                    {...handlers("tool", tool.name)}
                    style={{ "--brand-color": tool.color } as React.CSSProperties}
                    className={cn(
                      "group flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-[13px] lg:px-3 lg:py-[clamp(5px,0.95svh,8px)] lg:text-sm transition duration-200 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent-blue",
                      lit &&
                        "border-(--brand-color) bg-[color-mix(in_srgb,var(--brand-color)_16%,transparent)] shadow-[0_0_18px_color-mix(in_srgb,var(--brand-color)_35%,transparent)]",
                      focus && !lit && "opacity-35",
                    )}
                  >
                    {tool.path ? (
                      <svg
                        aria-hidden
                        viewBox="0 0 24 24"
                        className="size-4.5 fill-(--brand-color) transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6"
                      >
                        <path d={tool.path} />
                      </svg>
                    ) : (
                      <span
                        aria-hidden
                        className="flex size-4.5 items-center justify-center rounded bg-(--brand-color) font-display text-[11px] font-bold text-white transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6"
                      >
                        {tool.name[0]}
                      </span>
                    )}
                    {tool.name}
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </motion.div>
      ))}

      {/* On small screens it stays above the nav while you scroll the tiles. */}
      <motion.div
        data-reveal
        variants={tile}
        className="rounded-2xl border border-accent-blue/40 bg-[#111534] p-3 max-lg:sticky max-lg:bottom-21 max-lg:z-10 max-lg:shadow-[0_-12px_30px_rgb(0_0_0/0.6)] lg:col-span-7 lg:p-[clamp(12px,2svh,20px)]"
      >
        <p aria-live="polite" className="text-sm leading-snug text-[#b9bdd9]">
          {status}
        </p>
        <ul
          ref={names}
          aria-label="Where the tools were used"
          className="mt-2 flex gap-2 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:mt-[clamp(8px,1.4svh,12px)] lg:flex-wrap"
        >
          {sources.map((source) => {
            const lit = focus?.kind === "source" ? focus.name === source : used.includes(source);
            return (
              <li key={source} className="shrink-0">
                <button
                  type="button"
                  {...handlers("source", source)}
                  data-lit={lit || undefined}
                  className={cn(
                    "cursor-pointer rounded-full border border-white/15 px-3 py-1.5 font-mono text-[11px] transition duration-200 outline-none hover:border-accent-pink focus-visible:ring-2 focus-visible:ring-accent-blue",
                    lit && "border-accent-pink bg-accent-pink text-ink",
                    focus && !lit && "opacity-40",
                  )}
                >
                  {source}
                </button>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}
