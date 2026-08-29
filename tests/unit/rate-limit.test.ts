import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimit("test-key");
  });

  it("allows requests under the limit", () => {
    for (let i = 0; i < 20; i++) {
      const result = checkRateLimit("test-key", 20, 60_000);
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks requests over the limit", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("test-key", 20, 60_000);
    const result = checkRateLimit("test-key", 20, 60_000);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("tracks different keys independently", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("k1", 20, 60_000);
    const first = checkRateLimit("k1", 20, 60_000);
    const second = checkRateLimit("k2", 20, 60_000);
    expect(first.allowed).toBe(false);
    expect(second.allowed).toBe(true);
  });
});
