import { getTranslations } from "next-intl/server";
import { loadContent } from "@/lib/markdown";
import { SectionReveal } from "@/components/terminal/SectionReveal";
import { ExperienceCard } from "./ExperienceCard";

export async function Experience({ locale }: { locale: "en" | "es" }) {
  const t = await getTranslations("sections");
  const bundle = await loadContent(process.cwd() + "/content", locale);
  return (
    <section id="experience" className="py-20 px-6 max-w-3xl mx-auto">
      <SectionReveal>
        <h2 className="text-2xl font-mono mb-8">
          <span className="text-[var(--color-accent)]">$</span> {t("experience")}
        </h2>
        <div className="space-y-4">
          {bundle.experiences.map((e) => (
            <ExperienceCard key={e.slug} experience={e} />
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
