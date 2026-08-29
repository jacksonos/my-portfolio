"use client";
import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import type { SkillCategory } from "@/lib/content-types";

export function Skills({ categories }: { categories: SkillCategory[] }) {
  const t = useTranslations("sections");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter((i) => i.name.toLowerCase().includes(q)),
      }))
      .filter((c) => c.items.length > 0);
  }, [categories, query]);

  return (
    <section id="skills" className="py-20 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-mono mb-8">
        <span className="text-[var(--color-accent)]">$</span> {t("skills")}
      </h2>
      <div className="mb-6 font-mono text-sm flex items-center gap-2">
        <span className="text-[var(--color-muted)]">grep</span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="python"
          className="flex-1 bg-transparent border-b border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-1 py-0.5 font-mono"
          aria-label="Filter skills"
        />
      </div>
      <div className="space-y-4">
        {filtered.map((c) => (
          <div key={c.category}>
            <h3 className="font-mono text-sm text-[var(--color-muted)] mb-2">## {c.category}</h3>
            <ul className="flex flex-wrap gap-2">
              {c.items.map((i) => (
                <li
                  key={i.name}
                  className="font-mono text-sm border border-[var(--color-border)] rounded px-2 py-0.5"
                >
                  {i.name}
                  {i.level && (
                    <span className="ml-1 text-[var(--color-muted)] text-xs">{i.level}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="font-mono text-sm text-[var(--color-muted)]">no matches.</p>
        )}
      </div>
    </section>
  );
}
