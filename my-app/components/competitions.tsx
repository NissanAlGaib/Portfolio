"use client";

import { motion, useScroll } from "motion/react";
import { useRef } from "react";

import { Reveal } from "@/components/motion";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { competitions } from "@/lib/content";

export function Competitions() {
  const timeline = useRef<HTMLDivElement>(null);
  // The line draws itself as the timeline passes the middle of the screen.
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ["start center", "end center"],
  });

  return (
    <Section id="competitions" eyebrow="Competitions" title="Where I have competed">
      <div ref={timeline} className="relative pl-8">
        <div aria-hidden className="absolute inset-y-0 left-1 w-px bg-border" />
        <motion.div
          aria-hidden
          className="absolute inset-y-0 left-1 w-px origin-top bg-brand"
          style={{ scaleY: scrollYProgress }}
        />

        <ol className="space-y-12">
          {competitions.map((competition, index) => (
            <li key={index} className="relative">
              <span
                aria-hidden
                className="absolute top-1.5 -left-8 size-2.25 rounded-full bg-brand ring-4 ring-background"
              />
              <Reveal>
                <p className="mb-2 font-mono text-xs text-muted-foreground">
                  {competition.date}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-medium">{competition.name}</h3>
                  <Badge>{competition.result}</Badge>
                </div>
                <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
                  {competition.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
