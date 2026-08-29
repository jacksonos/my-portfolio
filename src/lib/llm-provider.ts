import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/**
 * Any OpenAI-compatible endpoint: Groq, a self-hosted Ollama, or a gateway.
 * Swap providers by changing LLM_BASE_URL / LLM_API_KEY / LLM_MODEL only.
 */
export function getLLMProvider() {
  const baseURL = process.env.LLM_BASE_URL ?? "https://api.groq.com/openai/v1";
  return createOpenAICompatible({
    name: "llm",
    baseURL,
    apiKey: process.env.LLM_API_KEY ?? "",
  });
}
