import { NextResponse } from "next/server";
import { getAiProvider } from "@/lib/ai";
import type { GeneratedUseCaseDraft } from "@/lib/ai/types";
import {
  createUseCases,
  getExampleUseCasesByProduct,
  getProduct,
  getRequirementsBySprint,
} from "@/lib/dataService";

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isValidDraft(item: unknown): item is GeneratedUseCaseDraft {
  if (!item || typeof item !== "object") return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    isStringArray(record.given) &&
    isStringArray(record.when) &&
    isStringArray(record.then)
  );
}

function normalizeClauses(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: string;
      sprintId?: string;
      requirementId?: string;
    };

    const { productId, sprintId, requirementId } = body;
    if (!productId || !sprintId || !requirementId) {
      return NextResponse.json(
        { error: "Faltan productId, sprintId o requirementId." },
        { status: 400 },
      );
    }

    const [product, requirements, examples] = await Promise.all([
      getProduct(productId),
      getRequirementsBySprint(sprintId),
      getExampleUseCasesByProduct(productId),
    ]);

    if (!product) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 },
      );
    }

    const requirement = requirements.find((r) => r.id === requirementId);
    if (!requirement) {
      return NextResponse.json(
        { error: "Requisito no encontrado en el sprint." },
        { status: 404 },
      );
    }

    const provider = getAiProvider();
    const rawGenerated = await provider.generateUseCases({
      productName: product.name,
      requirement,
      examples,
    });

    const validDrafts = rawGenerated.filter(isValidDraft);
    if (validDrafts.length === 0) {
      return NextResponse.json(
        {
          error:
            "La IA no devolvió casos de uso en formato Gherkin (given/when/then).",
        },
        { status: 502 },
      );
    }

    const created = await createUseCases(
      validDrafts.map((draft) => ({
        sprintId,
        requirementId,
        title: draft.title.trim(),
        given: normalizeClauses(draft.given),
        when: normalizeClauses(draft.when),
        then: normalizeClauses(draft.then),
        status: "draft",
        isExample: false,
      })),
    );

    return NextResponse.json({
      provider: provider.name,
      examplesUsed: examples.length,
      created,
    });
  } catch (error) {
    console.error("Error en /api/generate-use-cases:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Error interno al generar casos de uso.",
      },
      { status: 500 },
    );
  }
}
