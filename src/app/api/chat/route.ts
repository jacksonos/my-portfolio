import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NextRequest } from "next/server";
import { loadContent } from "@/lib/markdown";
import { buildSystemPrompt } from "@/lib/system-prompt";
import { createChatStream, stripThinkingTransform, type ChatMessage } from "@/lib/llm-client";
import { locales, type AppLocale } from "@/lib/i18n";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const promptCache = new Map<AppLocale, string>();

async function loadSystemPrompt(locale: AppLocale): Promise<string> {
  const cached = promptCache.get(locale);
  if (cached !== undefined) return cached;
  let result: string;
  try {
    const path = join(process.cwd(), ".next/cache/content", `${locale}.json`);
    const raw = await readFile(path, "utf-8");
    result = JSON.parse(raw).prompt as string;
  } catch {
    const bundle = await loadContent(join(process.cwd(), "content"), locale);
    result = buildSystemPrompt(bundle);
  }
  promptCache.set(locale, result);
  return result;
}

export async function POST(req: NextRequest) {
  let body: { messages?: ChatMessage[]; locale?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const { messages, locale } = body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return new Response("Missing messages", { status: 400 });
  }
  if (!locale || !locales.includes(locale as AppLocale)) {
    return new Response("Invalid locale", { status: 400 });
  }

  const last = messages[messages.length - 1];
  if (last?.role !== "user" || typeof last.content !== "string" || !last.content.trim()) {
    return new Response("Last message must be a non-empty user message", { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = checkRateLimit(`chat:${ip}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return new Response("Rate limit exceeded. Try again later.", {
      status: 429,
      headers: { "x-ratelimit-reset": String(limit.resetAt) },
    });
  }

  try {
    const systemPrompt = await loadSystemPrompt(locale as AppLocale);
    const history = messages.slice(0, -1);
    const result = createChatStream({
      systemPrompt,
      history,
      userMessage: last.content,
      locale: locale as AppLocale,
    });
    const filtered = result.textStream
      .pipeThrough(stripThinkingTransform())
      .pipeThrough(new TextEncoderStream());
    return new Response(filtered, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("[/api/chat] LLM error:", error);
    return new Response("LLM unavailable", { status: 503 });
  }
}
