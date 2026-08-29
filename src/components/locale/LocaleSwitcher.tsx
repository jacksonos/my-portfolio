"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter, useParams } from "next/navigation";
import { locales } from "@/lib/i18n";

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ locale: string }>();

  function switchTo(target: "en" | "es") {
    if (!pathname) return;
    const segments = pathname.split("/").filter(Boolean);
    if (locales.includes(segments[0] as (typeof locales)[number])) {
      segments[0] = target;
    } else {
      segments.unshift(target);
    }
    const nextPath = "/" + segments.join("/");
    router.push(nextPath as Parameters<typeof router.push>[0]);
  }

  return (
    <div className="flex gap-1 text-xs font-mono">
      {(locales as readonly string[]).map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => switchTo(locale as "en" | "es")}
          aria-label={t("languageSwitch")}
          aria-current={params.locale === locale ? "true" : undefined}
          className={`px-1.5 py-0.5 rounded ${
            params.locale === locale
              ? "text-[var(--color-accent)]"
              : "text-[var(--color-muted)] hover:text-[var(--color-fg)]"
          }`}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
