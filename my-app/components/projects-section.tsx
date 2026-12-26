import { readdirSync } from "node:fs";
import path from "node:path";

import { BrushLine } from "@/components/brush-line";
import { RiseHeading } from "@/components/motion";
import { ProjectStack } from "@/components/project-stack";
import { projects, projectsHeading } from "@/lib/content";

/** The image files in public/projects/<id>, so adding a photo needs no code change. */
function shots(id: string) {
  try {
    return readdirSync(path.join(process.cwd(), "public", "projects", id))
      .filter((file) => /\.(png|jpe?g|webp|avif|gif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((file) => `/projects/${id}/${encodeURIComponent(file)}`);
  } catch {
    return []; // no folder yet
  }
}

export function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="bg-grain rounded-t-(--lap) border-t border-white/10 px-4 pt-[clamp(48px,8svh,88px)] pb-24 text-ink-foreground sm:px-6"
    >
      <div className="mx-auto max-w-270">
        <RiseHeading
          id="projects-heading"
          text={projectsHeading}
          // The last two words take the accent colour.
          accentFrom={projectsHeading.split(" ").length - 2}
          className="font-display text-[clamp(2.25rem,4.6vw,4.125rem)] leading-none font-bold tracking-tight text-balance uppercase"
        />
        <BrushLine className="mt-2 mb-8" />

        <ProjectStack projects={projects.map((project) => ({ ...project, shots: shots(project.id) }))} />
      </div>
    </section>
  );
}
