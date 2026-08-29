import { loadContent } from "../src/lib/markdown";

const root = process.cwd();

async function main() {
  for (const locale of ["en", "es"] as const) {
    const bundle = await loadContent(root + "/content", locale);
    console.log(
      `[${locale}] profile: ${bundle.profile.body.length}b, experiences: ${bundle.experiences.length}, projects: ${bundle.projects.length}, skills: ${bundle.skills.length} categories`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
