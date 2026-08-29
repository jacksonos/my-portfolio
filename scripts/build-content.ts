import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { loadContent } from "../src/lib/markdown";
import { buildSystemPrompt } from "../src/lib/system-prompt";

const CONTENT_ROOT = resolve(process.env.CONTENT_ROOT ?? join(process.cwd(), "content"));
const OUTPUT_DIR = resolve(process.env.OUTPUT_DIR ?? join(process.cwd(), ".next/cache/content"));

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  for (const locale of ["en", "es"] as const) {
    const content = await loadContent(CONTENT_ROOT, locale);
    const prompt = buildSystemPrompt(content);
    const out = { prompt, content };
    const path = join(OUTPUT_DIR, `${locale}.json`);
    await writeFile(path, JSON.stringify(out));
    console.log(`[build-content] wrote ${path} (${prompt.length} chars)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
