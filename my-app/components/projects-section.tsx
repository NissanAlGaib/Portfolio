import { BrushLine } from "@/components/brush-line";
import { RiseHeading } from "@/components/motion";
import { ProjectStack } from "@/components/project-stack";
import { projects, projectsHeading } from "@/lib/content";
import { shots } from "@/lib/shots";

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
