"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

import { ease } from "@/components/motion";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { projectCategories, projects, type Project } from "@/lib/content";

const filters = ["All", ...projectCategories] as const;

function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <p className="font-mono text-xs text-muted-foreground">
          {project.category} · {project.year}
        </p>
        <CardTitle className="text-xl">
          <h3>{project.title}</h3>
        </CardTitle>
        <CardDescription className="leading-relaxed">
          {project.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-wrap content-end gap-2">
        {project.stack.map((tech, index) => (
          <Badge key={`${tech}-${index}`} variant="outline">
            {tech}
          </Badge>
        ))}
      </CardContent>
      {project.href && (
        <CardFooter>
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
          >
            View project
            <span className="sr-only">: {project.title}</span>
            <ArrowUpRight className="size-4" />
          </a>
        </CardFooter>
      )}
    </Card>
  );
}

export function Projects() {
  return (
    <Section id="projects" eyebrow="Projects" title="Things I have built">
      <Tabs defaultValue="All" className="gap-8">
        <TabsList aria-label="Filter projects">
          {filters.map((filter) => (
            <TabsTrigger key={filter} value={filter} className="px-3">
              {filter}
            </TabsTrigger>
          ))}
        </TabsList>

        {filters.map((filter) => {
          const visible = projects.filter(
            (project) => filter === "All" || project.category === filter,
          );

          return (
            <TabsContent key={filter} value={filter}>
              {visible.length === 0 ? (
                <p className="text-muted-foreground">Nothing here yet.</p>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((project, index) => (
                    <motion.li
                      data-reveal
                      key={project.title}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -6 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.07, ease }}
                    >
                      <ProjectCard project={project} />
                    </motion.li>
                  ))}
                </ul>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </Section>
  );
}
