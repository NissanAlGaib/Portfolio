import { ScrollProgress } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";
import { profile } from "@/lib/content";
import { cn } from "@/lib/utils";

const links = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#competitions", label: "Competitions" },
  { href: "#leadership", label: "Leadership" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="hidden font-display text-xl sm:block" aria-label={profile.name}>
          {profile.initials}
        </a>
        <nav aria-label="Sections" className="w-full overflow-x-auto sm:w-auto">
          <ul className="flex justify-between">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "px-1 sm:px-2.5",
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <ScrollProgress />
    </header>
  );
}
