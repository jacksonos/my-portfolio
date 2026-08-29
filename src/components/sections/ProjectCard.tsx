"use client";
import { useTranslations } from "next-intl";
import type { Project } from "@/lib/content-types";

export function ProjectCard({
  project,
  onAsk,
}: {
  project: Project;
  onAsk?: (title: string) => void;
}) {
  const t = useTranslations("chat");
  return (
    <article className="border border-[var(--color-border)] rounded-md overflow-hidden hover:border-[var(--color-accent)] transition-colors">
      {project.image && (
        <div
          className="aspect-video bg-[var(--color-border)] bg-cover bg-center"
          style={{ backgroundImage: `url(${project.image})` }}
          aria-label={`${project.title} screenshot`}
        />
      )}
      <div className="p-4">
        <header className="flex items-baseline gap-2">
          <h3 className="font-mono font-semibold">{project.title}</h3>
          <span className="text-xs font-mono text-[var(--color-muted)]">{project.year}</span>
          <span
            className={`text-xs font-mono px-1.5 py-0.5 rounded ${
              project.status === "shipped"
                ? "bg-[var(--color-accent)] text-black"
                : "border border-[var(--color-border)] text-[var(--color-muted)]"
            }`}
          >
            {project.status}
          </span>
        </header>
        <p className="mt-2 text-sm">{project.summary}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {project.stack.map((s) => (
            <span
              key={s}
              className="text-xs font-mono px-1.5 py-0.5 border border-[var(--color-border)] rounded text-[var(--color-muted)]"
            >
              {s}
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-3 text-xs font-mono">
          {project.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-accent)] hover:underline"
            >
              {l.label} ↗
            </a>
          ))}
          <button
            type="button"
            onClick={() => onAsk?.(project.title)}
            data-ask-about={project.slug}
            className="ml-auto text-[var(--color-muted)] hover:text-[var(--color-accent)]"
          >
            {t("askAboutProject")}
          </button>
        </div>
      </div>
    </article>
  );
}
