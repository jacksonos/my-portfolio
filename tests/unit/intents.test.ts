import { describe, it, expect } from "vitest";
import { matchIntent, type IntentSet } from "@/lib/intents";

const FIXTURE: IntentSet = {
  en: [
    {
      id: "who-are-you",
      patterns: ["who are you", "tell me about yourself", "introduce yourself"],
      answer: "I'm Michel.",
    },
    {
      id: "contact",
      patterns: ["how do i contact you", "your email"],
      answer: "michel@example.com",
    },
  ],
  es: [
    {
      id: "quien-eres",
      patterns: ["quien eres", "habla de ti"],
      answer: "Soy Michel.",
    },
  ],
};

describe("matchIntent", () => {
  it("returns null when nothing matches", () => {
    expect(matchIntent("what's the weather", "en", FIXTURE)).toBeNull();
  });

  it("matches a pattern in the right locale", () => {
    const r = matchIntent("Who are you?", "en", FIXTURE);
    expect(r?.id).toBe("who-are-you");
  });

  it("is case-insensitive", () => {
    const r = matchIntent("WHO ARE YOU", "en", FIXTURE);
    expect(r?.id).toBe("who-are-you");
  });

  it("ignores trailing punctuation", () => {
    const r = matchIntent("Who are you?!", "en", FIXTURE);
    expect(r?.id).toBe("who-are-you");
  });

  it("uses the right locale", () => {
    const r = matchIntent("Quien eres?", "es", FIXTURE);
    expect(r?.id).toBe("quien-eres");
  });

  it("returns null for empty query", () => {
    expect(matchIntent("", "en", FIXTURE)).toBeNull();
  });

  it("falls back to other locales if no match in target", () => {
    const r = matchIntent("quien eres", "en", FIXTURE);
    expect(r?.id).toBe("quien-eres");
  });
});
