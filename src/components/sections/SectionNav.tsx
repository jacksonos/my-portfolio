"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const SECTIONS = [
  { id: "experience", key: "experience" },
  { id: "projects", key: "projects" },
  { id: "skills", key: "skills" },
  { id: "about", key: "about" },
  { id: "contact", key: "contact" },
] as const;

export function SectionNav() {
  const t = useTranslations("sections");
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (!el) continue;
      const ob = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) setActive(s.id);
        },
        { rootMargin: "-50% 0px -50% 0px" },
      );
      ob.observe(el);
      observers.push(ob);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <nav
      aria-label="Section navigation"
      className="hidden md:block fixed left-4 top-1/2 -translate-y-1/2 z-40 font-mono text-xs"
    >
      <ol className="space-y-1">
        {SECTIONS.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={`flex items-center gap-2 px-2 py-1 rounded hover:bg-[var(--color-border)] transition-colors ${
                active === s.id ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"
              }`}
            >
              <span className="opacity-50">{i + 1}.</span>
              <span>{t(s.key)}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
