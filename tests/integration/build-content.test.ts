import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { cpSync, mkdtempSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execSync } from "node:child_process";

const TMP = mkdtempSync(join(tmpdir(), "build-content-"));

describe("build-content script", () => {
  beforeAll(() => {
    // copy fixture content (cross-platform via fs.cpSync)
    const src = join(process.cwd(), "content");
    cpSync(src, join(TMP, "content"), { recursive: true });
  });

  afterAll(() => {
    rmSync(TMP, { recursive: true, force: true });
  });

  it("produces a JSON file for each locale", () => {
    execSync(`npx tsx scripts/build-content.ts`, {
      env: { ...process.env, CONTENT_ROOT: join(TMP, "content"), OUTPUT_DIR: join(TMP, "out") },
    });
    expect(existsSync(join(TMP, "out/en.json"))).toBe(true);
    expect(existsSync(join(TMP, "out/es.json"))).toBe(true);
  });

  it("JSON contains a prompt string and a content bundle", () => {
    const raw = readFileSync(join(TMP, "out/en.json"), "utf-8");
    const parsed = JSON.parse(raw);
    expect(typeof parsed.prompt).toBe("string");
    expect(parsed.prompt.length).toBeGreaterThan(100);
    expect(parsed.content.locale).toBe("en");
    expect(parsed.content.experiences.length).toBeGreaterThan(0);
  });
});
