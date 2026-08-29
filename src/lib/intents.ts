import type { Locale } from "./content-types";

export interface Intent {
  id: string;
  patterns: string[];
  answer: string;
}

export type IntentSet = Record<Locale, Intent[]>;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[¿¡!?.,;:]+$/g, "")
    .trim();
}

export function matchIntent(
  query: string,
  locale: Locale,
  intents: IntentSet,
): { id: string; answer: string } | null {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return null;

  const fallbackIntents = Object.entries(intents)
    .filter(([intentLocale]) => intentLocale !== locale)
    .flatMap(([, localeIntents]) => localeIntents);
  const pool = [...(intents[locale] ?? []), ...fallbackIntents];
  for (const intent of pool) {
    if (intent.patterns.some((pattern) => normalize(pattern) === normalizedQuery)) {
      return { id: intent.id, answer: intent.answer };
    }
  }

  return null;
}
