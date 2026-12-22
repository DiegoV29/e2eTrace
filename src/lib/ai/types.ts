import type { Requirement, UseCase } from "@/types/qa";

export interface GeneratedUseCaseDraft {
  title: string;
  given: string[];
  when: string[];
  then: string[];
}

export interface GenerateUseCasesInput {
  productName: string;
  requirement: Requirement;
  examples: UseCase[];
}

export interface AiProvider {
  readonly name: string;
  generateUseCases(
    input: GenerateUseCasesInput,
  ): Promise<GeneratedUseCaseDraft[]>;
}
