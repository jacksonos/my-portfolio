import { getTranslations } from "next-intl/server";
import { loadContent } from "@/lib/markdown";
import { SectionReveal } from "@/components/terminal/SectionReveal";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

export async function About({ locale }: { locale: "en" | "es" }) {
  const t = await getTranslations("sections");
  const bundle = await loadContent(process.cwd() + "/content", locale);
  return (
    <section id="about" className="py-20 px-6 max-w-3xl mx-auto">
      <SectionReveal>
        <h2 className="text-2xl font-mono mb-8">
          <span className="text-[var(--color-accent)]">$</span> {t("about")}
        </h2>
        <div className="prose dark:prose-invert font-mono">
          <MDXRemote
            source={bundle.profile.body}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </div>
      </SectionReveal>
    </section>
  );
}
