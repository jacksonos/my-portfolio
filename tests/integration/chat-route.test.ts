import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/route";

vi.mock(import("@/lib/llm-client"), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    createChatStream: () => ({
      textStream: new ReadableStream<string>({
        start(controller) {
          controller.enqueue("<think>hidden reasoning</think>mocked llm response");
          controller.close();
        },
      }),
    }),
  };
});

describe("POST /api/chat", () => {
  beforeEach(() => {
    process.env.LLM_BASE_URL = "http://mock";
    process.env.LLM_MODEL = "mock-model";
  });

  it("returns 400 for missing messages", async () => {
    const req = new Request("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({ locale: "en" }),
      headers: { "content-type": "application/json" },
    });
    const res = await POST(req as never);
    expect(res.status).toBe(400);
  });

  it("streams the LLM response on success", async () => {
    const req = new Request("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({
        messages: [{ role: "user", content: "hello" }],
        locale: "en",
      }),
      headers: { "content-type": "application/json" },
    });
    const res = await POST(req as never);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("mocked llm response");
  });
});
