import { describe, it, expect } from "vitest";
import type { Experience, Project, Profile, ContentBundle } from "@/lib/content-types";

describe("content-types", () => {
  it("Experience is structurally typed", () => {
    const e: Experience = {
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
      aiWorkflows: [{ name: "Agent", description: "Did AI things.", tools: ["Claude"] }],
    };
    expect(e.company).toBe("Acme");
    expect(e.relationship).toBe("employer");
  });

  it("Project is structurally typed", () => {
    const p: Project = {
      title: "Foo",
      slug: "foo",
      year: 2024,
      status: "shipped",
      stack: ["Next.js"],
      summary: "Pitch",
      links: [],
    };
    expect(p.status).toBe("shipped");
  });

  it("ContentBundle holds all sections for a locale", () => {
    const b: ContentBundle = {
      locale: "en",
      profile: { body: "Bio." } as Profile,
      experiences: [],
      projects: [],
      skills: [],
    };
    expect(b.locale).toBe("en");
  });
});
