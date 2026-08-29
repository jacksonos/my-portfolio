import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import matter from "gray-matter";
import { INTENTS } from "./intent-data";
import type {
  ContentBundle,
  Experience,
  Locale,
  Profile,
  Project,
  SkillCategory,
} from "./content-types";

const LOCALES: Locale[] = ["en", "es"];

export { INTENTS };

async function readMarkdownFile<T>(path: string): Promise<{ data: T; body: string }> {
  const raw = await readFile(path, "utf-8");
  const parsed = matter(raw);
  return { data: parsed.data as T, body: parsed.content };
}

async function loadProfile(root: string, locale: Locale): Promise<Profile> {
  try {
    const { body } = await readMarkdownFile<Record<string, unknown>>(
      join(root, `profile/${locale}.md`),
    );
    return { body };
  } catch {
    return { body: "" };
  }
}

async function loadExperiences(root: string, locale: Locale): Promise<Experience[]> {
  const dir = join(root, "experience");
  let files: string[];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(`.${locale}.md`));
  } catch {
    return [];
  }
  files.sort(); // lexical sort = chronological because of "01-", "02-" prefix
  const experiences: Experience[] = [];
  for (const file of files) {
    const { data } = await readMarkdownFile<Omit<Experience, "slug">>(join(dir, file));
    const slug = file.replace(`.${locale}.md`, "");
    experiences.push({ ...data, slug });
  }
  return experiences;
}

async function loadProjects(root: string, locale: Locale): Promise<Project[]> {
  const dir = join(root, "projects");
  let files: string[];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(`.${locale}.md`));
  } catch {
    return [];
  }
  const projects: Project[] = [];
  for (const file of files) {
    const { data } = await readMarkdownFile<Project>(join(dir, file));
    projects.push(data);
  }
  return projects;
}

async function loadSkills(root: string, locale: Locale): Promise<SkillCategory[]> {
  try {
    const { data } = await readMarkdownFile<{ categories: SkillCategory[] }>(
      join(root, `skills/skills.${locale}.md`),
    );
    return data.categories ?? [];
  } catch {
    return [];
  }
}

export async function loadContent(root: string, locale: Locale): Promise<ContentBundle> {
  return {
    locale,
    profile: await loadProfile(root, locale),
    experiences: await loadExperiences(root, locale),
    projects: await loadProjects(root, locale),
    skills: await loadSkills(root, locale),
  };
}

export { LOCALES };
