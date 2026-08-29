"use client";

import type { Project } from "@/lib/content-types";
import { ProjectCard } from "./ProjectCard";

export function ProjectsClient({ projects }: { projects: Project[] }) {
  function askAboutProject(title: string) {
    window.dispatchEvent(
      new CustomEvent("chat:send", {
        detail: { query: `Tell me about ${title}` },
      }),
    );
    document.getElementById("hero-chat")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} onAsk={askAboutProject} />
      ))}
    </div>
  );
}
