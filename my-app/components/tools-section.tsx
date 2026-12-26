import {
  siBurpsuite,
  siExpo,
  siFastapi,
  siFigma,
  siGit,
  siGithub,
  siGooglegemini,
  siHuggingface,
  siJavascript,
  siKalilinux,
  siLaravel,
  siMysql,
  siNextdotjs,
  siPhp,
  siPostgresql,
  siPrisma,
  siPython,
  siPytorch,
  siReact,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siWireshark,
  type SimpleIcon,
} from "simple-icons";

import { BrushLine } from "@/components/brush-line";
import { RiseHeading } from "@/components/motion";
import { ToolGrid } from "@/components/tool-grid";
import { projects, toolGroups, toolPlaces, toolsHeading } from "@/lib/content";
import { shots } from "@/lib/shots";

// A tool with no logo here gets its first letter instead.
const logos: Record<string, SimpleIcon> = {
  "Next.js": siNextdotjs,
  React: siReact,
  "React Native": siReact,
  Expo: siExpo,
  Laravel: siLaravel,
  FastAPI: siFastapi,
  "Tailwind CSS": siTailwindcss,
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Python: siPython,
  PHP: siPhp,
  PostgreSQL: siPostgresql,
  MySQL: siMysql,
  Prisma: siPrisma,
  PyTorch: siPytorch,
  Transformers: siHuggingface,
  TensorFlow: siTensorflow,
  "Gemini API": siGooglegemini,
  Figma: siFigma,
  Git: siGit,
  GitHub: siGithub,
  Wireshark: siWireshark,
  "Burp Suite": siBurpsuite,
  "Kali Linux": siKalilinux,
};

/** The brand's colour, or plain ink for brands too dark to read on this background. */
function color(hex: string) {
  const [red, green, blue] = [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 80 ? "var(--ink-foreground)" : `#${hex}`;
}

export function ToolsSection() {
  const groups = toolGroups.map(({ title, tools }) => ({
    title,
    tools: tools.map(({ name, also = [] }) => ({
      name,
      path: logos[name]?.path ?? null,
      color: logos[name] ? color(logos[name].hex) : "var(--accent-blue)",
      used: [...new Set([...projects.filter((p) => p.stack.includes(name)).map((p) => p.title), ...also])],
    })),
  }));
  // Every place a tool was used, projects first and in their own order.
  const named = projects.map((project) => project.title);
  const others = groups.flatMap((group) => group.tools.flatMap((tool) => tool.used));
  const places = [...new Set([...named, ...others])].map((name) => {
    const project = projects.find((p) => p.title === name);
    return {
      name,
      label: project?.label ?? toolPlaces[name]?.label ?? "",
      images: project ? shots(project.id) : (toolPlaces[name]?.images ?? []),
      phone: project?.screens === "phone",
      // Screenshots keep their top; other pictures say what to keep.
      crop: toolPlaces[name]?.crop ?? "top",
    };
  });

  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="bg-grain flex min-h-svh flex-col justify-center rounded-t-(--lap) border-t border-white/10 px-4 pt-[clamp(28px,6svh,64px)] pb-24 text-ink-foreground sm:px-6"
    >
      <div className="mx-auto w-full max-w-270">
        <RiseHeading
          id="tools-heading"
          text={toolsHeading}
          // The last two words take the accent colour.
          accentFrom={toolsHeading.split(" ").length - 2}
          className="font-display text-[clamp(2.25rem,4.6vw,4.125rem)] leading-none font-bold tracking-tight text-balance uppercase"
        />
        <BrushLine className="mt-2 mb-[clamp(20px,3.5svh,36px)]" />

        <ToolGrid groups={groups} places={places} />
      </div>
    </section>
  );
}
