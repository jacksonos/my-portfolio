import { getTranslations } from "next-intl/server";
import { loadContent } from "@/lib/markdown";
import { SectionReveal } from "@/components/terminal/SectionReveal";
import { ProjectsClient } from "./ProjectsClient";

export async function Projects({ locale }: { locale: "en" | "es" }) {
  const t = await getTranslations("sections");
  const bundle = await loadContent(process.cwd() + "/content", locale);
  return (
    <section id="projects" className="py-20 px-6 max-w-5xl mx-auto">
      <SectionReveal>
        <h2 className="text-2xl font-mono mb-8">
          <span className="text-[var(--color-accent)]">$</span> {t("projects")}
        </h2>
        <ProjectsClient projects={bundle.projects} />
      </SectionReveal>
    </section>
  );
}
