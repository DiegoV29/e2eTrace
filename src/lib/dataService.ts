/**
 * Capa de datos desacoplada. Todas las funciones son async.
 * - Por defecto usa un almacén en memoria del servidor (mock).
 * - Con DATA_PROVIDER=firestore y credenciales de Firebase en .env.local,
 *   delega todas las operaciones a Cloud Firestore sin cambiar las pantallas.
 */
import {
  mockBugs,
  mockProducts,
  mockRequirements,
  mockSprints,
  mockUseCases,
} from "@/data/mockData";
import { isFirebaseConfigured } from "@/lib/firebase";
import * as firestoreService from "@/lib/firestoreDataService";
import type {
  BugReport,
  Product,
  Requirement,
  Sprint,
  UseCase,
} from "@/types/qa";

interface Store {
  products: Product[];
  sprints: Sprint[];
  requirements: Requirement[];
  useCases: UseCase[];
  bugs: BugReport[];
}

export interface DashboardData {
  products: Product[];
  sprints: Sprint[];
  useCases: UseCase[];
  bugs: BugReport[];
}

export type ActiveDataProvider = "mock" | "firestore";

export function getActiveDataProvider(): ActiveDataProvider {
  if (
    process.env.DATA_PROVIDER?.toLowerCase() === "firestore" &&
    isFirebaseConfigured()
  ) {
    return "firestore";
  }
  return "mock";
}

function isFirestoreActive(): boolean {
  return getActiveDataProvider() === "firestore";
}

// globalThis evita que el hot reload de Next reinicie los datos en modo mock.
const g = globalThis as unknown as { __qaStore?: Store };
const store: Store = (g.__qaStore ??= {
  products: structuredClone(mockProducts),
  sprints: structuredClone(mockSprints),
  requirements: structuredClone(mockRequirements),
  useCases: structuredClone(mockUseCases),
  bugs: structuredClone(mockBugs),
});

const newId = (prefix: string) =>
  `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

// ---------- Lectura ----------
export async function getProducts(): Promise<Product[]> {
  if (isFirestoreActive()) return firestoreService.getProducts();
  return store.products;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  if (isFirestoreActive()) return firestoreService.getProduct(id);
  return store.products.find((p) => p.id === id);
}

export async function getSprintsByProduct(productId: string): Promise<Sprint[]> {
  if (isFirestoreActive()) return firestoreService.getSprintsByProduct(productId);
  return store.sprints.filter((s) => s.productId === productId);
}

export async function getSprint(id: string): Promise<Sprint | undefined> {
  if (isFirestoreActive()) return firestoreService.getSprint(id);
  return store.sprints.find((s) => s.id === id);
}

export async function getRequirementsBySprint(
  sprintId: string,
): Promise<Requirement[]> {
  if (isFirestoreActive()) return firestoreService.getRequirementsBySprint(sprintId);
  return store.requirements.filter((r) => r.sprintId === sprintId);
}

export async function getUseCasesBySprint(sprintId: string): Promise<UseCase[]> {
  if (isFirestoreActive()) return firestoreService.getUseCasesBySprint(sprintId);
  return store.useCases.filter((u) => u.sprintId === sprintId);
}

/** Casos aprobados marcados como ejemplo, de cualquier sprint del producto. */
export async function getExampleUseCasesByProduct(
  productId: string,
): Promise<UseCase[]> {
  if (isFirestoreActive()) {
    return firestoreService.getExampleUseCasesByProduct(productId);
  }
  const sprintIds = new Set(
    store.sprints.filter((s) => s.productId === productId).map((s) => s.id),
  );
  return store.useCases.filter(
    (u) => sprintIds.has(u.sprintId) && u.isExample && u.status === "approved",
  );
}

export async function getBugsBySprint(sprintId: string): Promise<BugReport[]> {
  if (isFirestoreActive()) return firestoreService.getBugsBySprint(sprintId);
  return store.bugs.filter((b) => b.sprintId === sprintId);
}

export async function getDashboardData(): Promise<DashboardData> {
  if (isFirestoreActive()) return firestoreService.getDashboardData();
  return {
    products: store.products,
    sprints: store.sprints,
    useCases: store.useCases,
    bugs: store.bugs,
  };
}

// ---------- Escritura ----------
export async function createRequirement(
  req: Omit<Requirement, "id">,
): Promise<Requirement> {
  if (isFirestoreActive()) return firestoreService.createRequirement(req);
  const created: Requirement = { ...req, id: newId("r") };
  store.requirements.push(created);
  return created;
}

export async function createUseCases(
  items: Omit<UseCase, "id">[],
): Promise<UseCase[]> {
  if (isFirestoreActive()) return firestoreService.createUseCases(items);
  const created = items.map((i) => ({ ...i, id: newId("uc") }));
  store.useCases.push(...created);
  return created;
}

export async function updateUseCase(
  id: string,
  patch: Partial<Omit<UseCase, "id">>,
): Promise<UseCase> {
  if (isFirestoreActive()) return firestoreService.updateUseCase(id, patch);
  const idx = store.useCases.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error(`Caso de uso no encontrado: ${id}`);
  store.useCases[idx] = { ...store.useCases[idx], ...patch };
  return store.useCases[idx];
}

export async function deleteUseCase(id: string): Promise<void> {
  if (isFirestoreActive()) return firestoreService.deleteUseCase(id);
  store.useCases = store.useCases.filter((u) => u.id !== id);
}

export async function createBug(
  bug: Omit<BugReport, "id">,
): Promise<BugReport> {
  if (isFirestoreActive()) return firestoreService.createBug(bug);
  const created: BugReport = { ...bug, id: newId("b") };
  store.bugs.push(created);
  return created;
}
