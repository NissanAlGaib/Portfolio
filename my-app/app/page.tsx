import { AboutSection } from "@/components/about-section";
import { ContactSection } from "@/components/contact-section";
import { Hero } from "@/components/hero";
import { HeroStage } from "@/components/hero-stage";
import { ProjectsSection } from "@/components/projects-section";
import { ScreenStack } from "@/components/screen-stack";
import { ToolsSection } from "@/components/tools-section";

// The page is being rebuilt one section at a time. The older Competitions, Leadership,
// Contact and SiteHeader components are still in /components, not used.

export default function Home() {
  return (
    <main id="top" className="bg-ink">
      <HeroStage hero={<Hero />}>
        <ScreenStack
          name="projects"
          first={<AboutSection />}
          second={
            <ScreenStack
              name="tools"
              first={<ProjectsSection />}
              second={<ScreenStack name="contact" first={<ToolsSection />} second={<ContactSection />} />}
            />
          }
        />
      </HeroStage>
    </main>
  );
}
