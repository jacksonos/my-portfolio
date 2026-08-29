export type Locale = "en" | "es";

export interface AIWorkflow {
  name: string;
  description: string;
  tools: string[];
}

export interface Experience {
  organizationId: string;
  company: string;
  roleId: string;
  role: string;
  relationship: "employer" | "self-employed";
  clients: string[];
  start: string; // "YYYY-MM" or "YYYY"
  end: string; // "YYYY-MM" or "present"
  location: string;
  summary: string;
  aiWorkflows: AIWorkflow[];
  slug?: string; // derived from filename
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  title: string;
  slug: string;
  year: number;
  status: "shipped" | "wip" | "archived";
  stack: string[];
  summary: string;
  image?: string;
  links: ProjectLink[];
}

export interface Skill {
  name: string;
  level?: "beginner" | "intermediate" | "advanced" | "expert";
}

export interface SkillCategory {
  category: string;
  items: Skill[];
}

export interface Profile {
  body: string; // markdown body
}

export interface ContentBundle {
  locale: Locale;
  profile: Profile;
  experiences: Experience[];
  projects: Project[];
  skills: SkillCategory[];
}
