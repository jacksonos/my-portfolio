import { describe, it, expect } from "vitest";
import { buildSystemPrompt, BASE_RULES } from "@/lib/system-prompt";
import type { ContentBundle } from "@/lib/content-types";

function makeBundle(overrides: Partial<ContentBundle> = {}): ContentBundle {
  return {
    locale: "en",
    profile: { body: "AI-first developer." },
    experiences: [
      {
        organizationId: "acme",
        company: "Acme",
        roleId: "engineer",
        role: "Engineer",
        relationship: "employer",
        clients: ["Client A"],
        start: "2022-01",
        end: "present",
        location: "Remote",
        summary: "Did things.",
        aiWorkflows: [{ name: "Agent A", description: "Did AI things.", tools: ["Claude"] }],
        slug: "01-acme",
      },
    ],
    projects: [
      {
        title: "Foo",
        slug: "foo",
        year: 2024,
        status: "shipped",
        stack: ["Next.js"],
        summary: "Pitch",
        links: [],
      },
    ],
    skills: [{ category: "Languages", items: [{ name: "TypeScript", level: "expert" }] }],
    ...overrides,
  };
}

describe("buildSystemPrompt", () => {
  it("includes the base rules", () => {
    const prompt = buildSystemPrompt(makeBundle());
    expect(prompt).toContain("Never invent, infer, merge, or update facts");
    expect(prompt).toContain("Answer the question once");
  });

  it("includes the profile body", () => {
    const prompt = buildSystemPrompt(makeBundle());
    expect(prompt).toContain("AI-first developer");
  });

  it("includes experiences with AI workflows", () => {
    const prompt = buildSystemPrompt(makeBundle());
    expect(prompt).toContain("Acme");
    expect(prompt).toContain("Agent A");
    expect(prompt).toContain("Organization ID: acme");
    expect(prompt).toContain("Role ID: engineer");
    expect(prompt).toContain("Clients: Client A");
  });

  it("includes projects", () => {
    const prompt = buildSystemPrompt(makeBundle());
    expect(prompt).toContain("Foo");
    expect(prompt).toContain("Next.js");
  });

  it("includes skills", () => {
    const prompt = buildSystemPrompt(makeBundle());
    expect(prompt).toContain("TypeScript");
  });

  it("uses the right language in the language rule", () => {
    const prompt = buildSystemPrompt(makeBundle({ locale: "es" }));
    expect(prompt).toContain("Responde en español");
  });

  it("groups roles and keeps self-employment out of the companies example", () => {
    const base = makeBundle();
    const prompt = buildSystemPrompt({
      ...base,
      experiences: [
        ...base.experiences,
        {
          ...base.experiences[0]!,
          roleId: "lead",
          role: "Lead Engineer",
        },
        {
          ...base.experiences[0]!,
          organizationId: "independent",
          company: "Independent",
          roleId: "consultant",
          role: "Consultant",
          relationship: "self-employed",
          clients: [],
        },
      ],
    });
    const examples = prompt.slice(0, prompt.lastIndexOf('<portfolio_knowledge locale="'));

    expect(prompt.match(/## Acme/g)).toHaveLength(1);
    expect(prompt).toContain("- Role: Engineer");
    expect(prompt).toContain("- Role: Lead Engineer");
    expect(examples).toContain("1. Acme");
    expect(examples).not.toContain("1. Independent");
  });
});
