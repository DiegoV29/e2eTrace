export type UseCaseStatus = "draft" | "approved" | "rejected";
export type BugCategory =
  | "release_blocker"
  | "design_ux"
  | "functional"
  | "next_sprint";

export interface Product {
  id: string;
  name: string;
}

export interface Sprint {
  id: string;
  productId: string;
  name: string;
}

export interface Requirement {
  id: string;
  sprintId: string;
  title: string;
  rawText: string;
  prdVersion?: string;
  sourceType?: "prd_md" | "manual";
}

export interface UseCase {
  id: string;
  sprintId: string;
  requirementId: string;
  title: string;
  given: string[];
  when: string[];
  then: string[];
  status: UseCaseStatus;
  isExample: boolean; // Útil para elegir ejemplos de referencia para la IA
}

export interface BugReport {
  id: string;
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
}
