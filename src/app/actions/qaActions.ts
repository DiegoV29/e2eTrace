"use server";

import { revalidatePath } from "next/cache";
import {
  createBug,
  createRequirement,
  createUseCases,
  deleteUseCase,
  updateUseCase,
} from "@/lib/dataService";
import type { BugCategory, UseCaseStatus } from "@/types/qa";

function cleanGherkinLines(lines: string[]): string[] {
  return lines
    .map((line) =>
      line
        .trim()
        .replace(/^(dado|cuando|entonces|given|when|then|and|y)\s+/i, "")
        .trim(),
    )
    .filter(Boolean);
}

export async function createRequirementFromPrdAction(
  data: {
    sprintId: string;
    title: string;
    rawText: string;
    prdVersion: string;
  },
  sprintPath: string,
) {
  const created = await createRequirement({
    sprintId: data.sprintId,
    title: data.title.trim(),
    rawText: data.rawText.trim(),
    prdVersion: data.prdVersion.trim() || "v0",
    sourceType: "prd_md",
  });
  revalidatePath(sprintPath);
  revalidatePath("/");
  return created;
}

export async function createUseCaseAction(
  data: {
    sprintId: string;
    requirementId: string;
    title: string;
    given: string[];
    when: string[];
    then: string[];
    status?: UseCaseStatus;
  },
  sprintPath: string,
) {
  await createUseCases([
    {
      sprintId: data.sprintId,
      requirementId: data.requirementId,
      title: data.title.trim(),
      given: cleanGherkinLines(data.given),
      when: cleanGherkinLines(data.when),
      then: cleanGherkinLines(data.then),
      status: data.status ?? "approved",
      isExample: false,
    },
  ]);
  revalidatePath(sprintPath);
  revalidatePath("/");
}

export async function updateUseCaseStatusAction(
  id: string,
  status: UseCaseStatus,
  sprintPath: string,
) {
  await updateUseCase(id, { status });
  revalidatePath(sprintPath);
  revalidatePath("/");
}

export async function toggleUseCaseExampleAction(
  id: string,
  isExample: boolean,
  sprintPath: string,
) {
  await updateUseCase(id, { isExample });
  revalidatePath(sprintPath);
  revalidatePath("/");
}

export async function updateUseCaseAction(
  id: string,
  data: {
    title: string;
    given: string[];
    when: string[];
    then: string[];
  },
  sprintPath: string,
) {
  await updateUseCase(id, {
    title: data.title.trim(),
    given: cleanGherkinLines(data.given),
    when: cleanGherkinLines(data.when),
    then: cleanGherkinLines(data.then),
  });
  revalidatePath(sprintPath);
  revalidatePath("/");
}

export async function deleteUseCaseAction(id: string, sprintPath: string) {
  await deleteUseCase(id);
  revalidatePath(sprintPath);
  revalidatePath("/");
}

export async function createBugAction(
  data: {
    productId: string;
    sprintId: string;
    useCaseId?: string;
    title: string;
    category: BugCategory;
    environment: string;
    client: string;
    poCriteria?: string;
    stepsToReproduce: string;
    evidences?: string[];
  },
  sprintPath: string,
) {
  const cleanEvidences = (data.evidences ?? [])
    .map((e) => e.trim())
    .filter(Boolean);

  await createBug({
    productId: data.productId,
    sprintId: data.sprintId,
    useCaseId: data.useCaseId || undefined,
    title: data.title.trim(),
    category: data.category,
    environment: data.environment.trim() || "QA",
    client: data.client.trim() || "Sin especificar",
    poCriteria: data.poCriteria?.trim() || undefined,
    stepsToReproduce: data.stepsToReproduce.trim(),
    evidences: cleanEvidences.length > 0 ? cleanEvidences : undefined,
  });
  revalidatePath(sprintPath);
  revalidatePath("/");
}
