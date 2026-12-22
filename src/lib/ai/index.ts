import { geminiAiProvider } from "@/lib/ai/providers/geminiProvider";
import { httpAgentAiProvider } from "@/lib/ai/providers/httpAgentProvider";
import { mockAiProvider } from "@/lib/ai/providers/mockProvider";
import type { AiProvider } from "@/lib/ai/types";

export function getAiProvider(): AiProvider {
  const mode = (process.env.AI_PROVIDER ?? "mock").toLowerCase();

  if (mode === "http-agent" && process.env.AI_ENDPOINT_URL) {
    return httpAgentAiProvider;
  }

  if (mode === "gemini" && process.env.GEMINI_API_KEY) {
    return geminiAiProvider;
  }

  return mockAiProvider;
}
