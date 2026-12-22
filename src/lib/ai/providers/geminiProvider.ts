import type {
  AiProvider,
  GeneratedUseCaseDraft,
  GenerateUseCasesInput,
} from "@/lib/ai/types";

function buildPrompt({
  productName,
  requirement,
  examples,
}: GenerateUseCasesInput): string {
  const examplesBlock =
    examples.length > 0
      ? examples
          .map(
            (ex, i) =>
              `Ejemplo ${i + 1}:\n${JSON.stringify(
                {
                  title: ex.title,
                  given: ex.given,
                  when: ex.when,
                  then: ex.then,
                },
                null,
                2,
              )}`,
          )
          .join("\n\n")
      : "No hay ejemplos previos; redacta escenarios Gherkin claros, concisos y accionables en español.";

  return `Eres un ingeniero de QA senior para el producto "${productName}".
Genera entre 3 y 5 casos de prueba funcionales en formato Gherkin (flujo feliz, validaciones y casos límite) en español para el siguiente requisito.

REQUISITO:
Título: ${requirement.title}
Descripción: ${requirement.rawText}

EJEMPLOS DE REFERENCIA DEL PRODUCTO (respeta su estilo y nivel de detalle):
${examplesBlock}

Responde EXCLUSIVAMENTE con un arreglo JSON válido con objetos que tengan exactamente las claves:
"title" (string), "given" (string[]), "when" (string[]), "then" (string[]).
No incluyas las palabras clave "Dado", "Cuando", "Entonces" ni "Y" al inicio de cada elemento; solo el enunciado.`;
}

export const geminiAiProvider: AiProvider = {
  name: "gemini-api",
  async generateUseCases(
    input: GenerateUseCasesInput,
  ): Promise<GeneratedUseCaseDraft[]> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Falta GEMINI_API_KEY en .env.local.");
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt(input) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error en Gemini API (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const rawText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("Gemini no devolvió contenido utilizable.");
    }

    const parsed = JSON.parse(rawText);
    return Array.isArray(parsed) ? parsed : (parsed.useCases ?? []);
  },
};
