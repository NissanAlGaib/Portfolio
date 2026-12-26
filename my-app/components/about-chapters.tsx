"use client";

import { useState } from "react";

import { PhotoHelix } from "@/components/photo-helix";
import { about, gallery } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Turns **marked words** into brighter, heavier text. */
function highlight(text: string) {
  return text.split("**").map((part, index) =>
    index % 2 ? (
      <strong key={index} className="font-semibold text-ink-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

/** The story as chapters, one open at a time, with the photo helix following along. */
export function AboutChapters() {
  const [open, setOpen] = useState<string>(about.chapters[0].id);

  return (
    <div className="mt-3 grid items-center justify-items-center gap-3 lg:mt-[clamp(24px,calc(12svh-60px),56px)] lg:grid-cols-[480px_1fr] lg:gap-16">
      <PhotoHelix photos={gallery} focus={open} />

      {/* Pinned to the top of the row, so the list stays still as chapters change length. */}
      <div className="w-full lg:self-start lg:pt-[clamp(8px,3svh,32px)]">
        {about.chapters.map(({ id, title, text }, index) => {
          const active = open === id;
          return (
            <div key={id} className="border-t border-white/12">
              <h3>
                <button
                  type="button"
                  id={`chapter-${id}`}
                  aria-expanded={active}
                  aria-controls={`chapter-${id}-text`}
                  onClick={() => setOpen(id)}
                  className="group flex w-full cursor-pointer items-baseline gap-5 py-3 text-left lg:py-[clamp(10px,2svh,20px)] outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                >
                  <span className="w-5 font-mono text-xs tracking-[0.18em] text-ink-muted transition-colors group-aria-expanded:text-accent-pink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-[22px] leading-none lg:text-[clamp(20px,3.3svh,30px)] font-bold tracking-[-0.02em] text-ink-muted uppercase transition-colors group-hover:text-ink-foreground group-aria-expanded:text-ink-foreground">
                    {title}
                  </span>
                </button>
              </h3>
              {/* Animating the grid row lets the panel open to its natural height. */}
              <div
                id={`chapter-${id}-text`}
                role="region"
                aria-labelledby={`chapter-${id}`}
                inert={!active}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none",
                  active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="pb-3 text-[15px] leading-[1.55] text-[#b9bdd9] sm:pl-10 lg:pb-[clamp(14px,2.6svh,26px)] lg:text-[clamp(15px,2svh,18px)] lg:leading-[1.65]">
                    {highlight(text)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <p className="border-t border-white/12 pt-5 text-[clamp(14px,1.8svh,16px)] leading-[1.6] text-[#9599b8]">
          {about.closing}
        </p>
      </div>
    </div>
  );
}
