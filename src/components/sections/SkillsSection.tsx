import { loadContent } from "@/lib/markdown";
import { SectionReveal } from "@/components/terminal/SectionReveal";
import { Skills } from "./Skills";

export async function SkillsSection({ locale }: { locale: "en" | "es" }) {
  const bundle = await loadContent(process.cwd() + "/content", locale);
  return (
    <SectionReveal>
      <Skills categories={bundle.skills} />
    </SectionReveal>
  );
}
