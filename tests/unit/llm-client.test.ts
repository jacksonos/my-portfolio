import { describe, expect, it } from "vitest";
import { stripThinkingTransform } from "@/lib/llm-client";

async function run(input: string[]): Promise<string> {
  const stream = new ReadableStream<string>({
    start(controller) {
      for (const chunk of input) controller.enqueue(chunk);
      controller.close();
    },
  });
  const filtered = stream.pipeThrough(stripThinkingTransform());
  const reader = filtered.getReader();
  let out = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    out += value;
  }
  return out;
}

describe("stripThinkingTransform", () => {
  it("strips a complete <think> block", async () => {
    const out = await run(["<think>hidden</think>visible"]);
    expect(out).toBe("visible");
  });

  it("handles a block split across chunks", async () => {
    const out = await run(["<think>hid", "den</think>vis", "ible"]);
    expect(out).toBe("visible");
  });

  it("keeps text before and after a block", async () => {
    const out = await run(["before<think>h</think>after"]);
    expect(out).toBe("beforeafter");
  });

  it("passes through text without any think blocks", async () => {
    const out = await run(["just normal text"]);
    expect(out).toBe("just normal text");
  });

  it("drops unterminated blocks on flush", async () => {
    const out = await run(["<think>never closes"]);
    expect(out).toBe("");
  });
});
