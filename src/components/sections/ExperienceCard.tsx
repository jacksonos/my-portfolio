"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Experience as ExperienceType } from "@/lib/content-types";

export function ExperienceCard({ experience }: { experience: ExperienceType }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  return (
    <article className="border border-[var(--color-border)] rounded-md p-4 hover:border-[var(--color-accent)] transition-colors">
      <header className="flex flex-wrap items-baseline gap-2">
        <h3 className="text-lg font-semibold font-mono">
          {experience.role}{" "}
          <span className="text-[var(--color-muted)]">@ {experience.company}</span>
        </h3>
        <span className="ml-auto text-xs font-mono text-[var(--color-muted)]">
          {experience.start} – {experience.end}
        </span>
      </header>
      <p className="text-xs font-mono text-[var(--color-muted)] mt-1">{experience.location}</p>
      <p className="mt-3 text-sm">{experience.summary}</p>
      {experience.aiWorkflows.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-xs font-mono text-[var(--color-accent)] hover:underline"
            aria-expanded={open}
          >
            {open ? "▾" : "▸"} {t("common.aiWorkflows")} ({experience.aiWorkflows.length})
          </button>
          {open && (
            <ul className="mt-2 space-y-2 pl-4 border-l-2 border-[var(--color-accent)]">
              {experience.aiWorkflows.map((w) => (
                <li key={w.name} className="text-sm">
                  <div className="font-mono font-semibold">{w.name}</div>
                  <p className="text-[var(--color-muted)]">{w.description}</p>
                  <div className="text-xs font-mono text-[var(--color-muted)] mt-1">
                    tools: {w.tools.join(", ")}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
