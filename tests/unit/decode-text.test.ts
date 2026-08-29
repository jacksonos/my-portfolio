import { describe, expect, it } from "vitest";
import { getDecodeDuration } from "@/components/chat/DecodeText";

describe("adaptive decode duration", () => {
  it("uses 1.4 seconds for short responses", () => {
    expect(getDecodeDuration(40)).toBe(1400);
    expect(getDecodeDuration(80)).toBe(1400);
  });

  it("scales medium responses up to 2.2 seconds", () => {
    expect(getDecodeDuration(160)).toBe(1800);
    expect(getDecodeDuration(240)).toBe(2200);
  });

  it("caps long responses at 3 seconds", () => {
    expect(getDecodeDuration(420)).toBe(2600);
    expect(getDecodeDuration(600)).toBe(3000);
    expect(getDecodeDuration(1200)).toBe(3000);
  });
});
