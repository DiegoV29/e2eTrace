import type {
  AiProvider,
  GeneratedUseCaseDraft,
  GenerateUseCasesInput,
} from "@/lib/ai/types";

/**
 * Adaptador HTTP universal pensado para conectar un agente en Google ADK
 * o cualquier microservicio propio sin cambiar la ruta de Next.js.
 *
 * Contrato esperado:
 * POST AI_ENDPOINT_URL
 * Body: { productName, requirement, examples }
 * Response JSON: { useCases: GeneratedUseCaseDraft[] } o GeneratedUseCaseDraft[]
 */
export const httpAgentAiProvider: AiProvider = {
  name: "http-agent",
  async generateUseCases(
    input: GenerateUseCasesInput,
  ): Promise<GeneratedUseCaseDraft[]> {
    const endpoint = process.env.AI_ENDPOINT_URL;
    if (!endpoint) {
      throw new Error("Falta AI_ENDPOINT_URL en .env.local.");
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.AI_API_KEY) {
      headers.Authorization = `Bearer ${process.env.AI_API_KEY}`;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        productName: input.productName,
        requirement: {
          id: input.requirement.id,
          title: input.requirement.title,
          rawText: input.requirement.rawText,
        },
        examples: input.examples.map((ex) => ({
          title: ex.title,
          given: ex.given,
          when: ex.when,
          then: ex.then,
        })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error en agente HTTP (${res.status}): ${errText}`);
    }

    const data = await res.json();
    return Array.isArray(data) ? data : (data.useCases ?? []);
  },
};
