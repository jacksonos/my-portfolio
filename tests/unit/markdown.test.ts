import { describe, it, expect, beforeAll } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { INTENTS, loadContent } from "@/lib/markdown";

const TMP = join(process.cwd(), ".tmp-test-content");

describe("loadContent", () => {
  beforeAll(() => {
    mkdirSync(join(TMP, "profile"), { recursive: true });
    mkdirSync(join(TMP, "experience"), { recursive: true });
    mkdirSync(join(TMP, "projects"), { recursive: true });
    mkdirSync(join(TMP, "skills"), { recursive: true });

    writeFileSync(
      join(TMP, "profile/en.md"),
      `---
---
AI-first developer.`,
    );
    writeFileSync(
      join(TMP, "experience/01-acme.en.md"),
      `---
organizationId: acme
roleId: engineer
relationship: employer
clients: [Client A]
company: Acme
role: Engineer
start: "2022-01"
end: present
location: Remote
summary: Did things.
aiWorkflows:
  - name: Code review agent
    description: Reviews PRs.
    tools: [Claude]
---
Work details here.`,
    );
    writeFileSync(
      join(TMP, "projects/foo.en.md"),
      `---
title: Foo
slug: foo
year: 2024
status: shipped
stack: [Next.js]
summary: A project.
links: []
---
Project body.`,
    );
    writeFileSync(
      join(TMP, "skills/skills.en.md"),
      `---
categories:
  - category: Languages
    items:
      - name: TypeScript
        level: expert
---
Skills body.`,
    );
  });

  it("loads profile for locale", async () => {
    const bundle = await loadContent(TMP, "en");
    expect(bundle.profile.body).toContain("AI-first");
  });

  it("loads experiences sorted by filename", async () => {
    const bundle = await loadContent(TMP, "en");
    expect(bundle.experiences).toHaveLength(1);
    expect(bundle.experiences[0]?.company).toBe("Acme");
    expect(bundle.experiences[0]?.organizationId).toBe("acme");
    expect(bundle.experiences[0]?.clients).toEqual(["Client A"]);
    expect(bundle.experiences[0]?.aiWorkflows[0]?.name).toBe("Code review agent");
  });

  it("loads projects", async () => {
    const bundle = await loadContent(TMP, "en");
    expect(bundle.projects).toHaveLength(1);
    expect(bundle.projects[0]?.title).toBe("Foo");
  });

  it("loads skills", async () => {
    const bundle = await loadContent(TMP, "en");
    expect(bundle.skills).toHaveLength(1);
    expect(bundle.skills[0]?.items[0]?.name).toBe("TypeScript");
  });

  it("returns empty for missing locale files", async () => {
    const bundle = await loadContent(TMP, "es");
    expect(bundle.experiences).toHaveLength(0);
  });

  it("loads intents", () => {
    expect(INTENTS.en.length).toBeGreaterThan(5);
    expect(INTENTS.es.length).toBeGreaterThan(5);
  });
});
