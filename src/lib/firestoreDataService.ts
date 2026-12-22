import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getFirestoreDb } from "@/lib/firebase";
import type {
  BugReport,
  Product,
  Requirement,
  Sprint,
  UseCase,
} from "@/types/qa";

const COLLECTIONS = {
  products: "products",
  sprints: "sprints",
  requirements: "requirements",
  useCases: "useCases",
  bugs: "bugs",
} as const;

export async function getProducts(): Promise<Product[]> {
  const db = getFirestoreDb();
  const snap = await getDocs(collection(db, COLLECTIONS.products));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, "id">) }));
}

export async function getProduct(id: string): Promise<Product | undefined> {
  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, COLLECTIONS.products, id));
  if (!snap.exists()) return undefined;
  return { id: snap.id, ...(snap.data() as Omit<Product, "id">) };
}

export async function getSprintsByProduct(productId: string): Promise<Sprint[]> {
  const db = getFirestoreDb();
  const q = query(
    collection(db, COLLECTIONS.sprints),
    where("productId", "==", productId),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sprint, "id">) }));
}

export async function getSprint(id: string): Promise<Sprint | undefined> {
  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, COLLECTIONS.sprints, id));
  if (!snap.exists()) return undefined;
  return { id: snap.id, ...(snap.data() as Omit<Sprint, "id">) };
}

export async function getRequirementsBySprint(
  sprintId: string,
): Promise<Requirement[]> {
  const db = getFirestoreDb();
  const q = query(
    collection(db, COLLECTIONS.requirements),
    where("sprintId", "==", sprintId),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Requirement, "id">),
  }));
}

export async function getUseCasesBySprint(sprintId: string): Promise<UseCase[]> {
  const db = getFirestoreDb();
  const q = query(
    collection(db, COLLECTIONS.useCases),
    where("sprintId", "==", sprintId),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UseCase, "id">) }));
}

export async function getExampleUseCasesByProduct(
  productId: string,
): Promise<UseCase[]> {
  const sprints = await getSprintsByProduct(productId);
  if (sprints.length === 0) return [];
  const sprintIds = new Set(sprints.map((s) => s.id));
  const db = getFirestoreDb();
  const q = query(
    collection(db, COLLECTIONS.useCases),
    where("isExample", "==", true),
    where("status", "==", "approved"),
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<UseCase, "id">) }))
    .filter((u) => sprintIds.has(u.sprintId));
}

export async function getBugsBySprint(sprintId: string): Promise<BugReport[]> {
  const db = getFirestoreDb();
  const q = query(
    collection(db, COLLECTIONS.bugs),
    where("sprintId", "==", sprintId),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<BugReport, "id">),
  }));
}

export async function getDashboardData(): Promise<{
  products: Product[];
  sprints: Sprint[];
  useCases: UseCase[];
  bugs: BugReport[];
}> {
  const db = getFirestoreDb();
  const [productsSnap, sprintsSnap, useCasesSnap, bugsSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.products)),
    getDocs(collection(db, COLLECTIONS.sprints)),
    getDocs(collection(db, COLLECTIONS.useCases)),
    getDocs(collection(db, COLLECTIONS.bugs)),
  ]);

  return {
    products: productsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Product, "id">),
    })),
    sprints: sprintsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Sprint, "id">),
    })),
    useCases: useCasesSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<UseCase, "id">),
    })),
    bugs: bugsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BugReport, "id">),
    })),
  };
}

export async function createRequirement(
  req: Omit<Requirement, "id">,
): Promise<Requirement> {
  const db = getFirestoreDb();
  const payload = Object.fromEntries(
    Object.entries(req).filter(([, value]) => value !== undefined),
  ) as Omit<Requirement, "id">;
  const ref = await addDoc(collection(db, COLLECTIONS.requirements), payload);
  return { id: ref.id, ...payload };
}

export async function createUseCases(
  items: Omit<UseCase, "id">[],
): Promise<UseCase[]> {
  const db = getFirestoreDb();
  const batch = writeBatch(db);
  const created: UseCase[] = [];

  for (const item of items) {
    const ref = doc(collection(db, COLLECTIONS.useCases));
    batch.set(ref, item);
    created.push({ id: ref.id, ...item });
  }

  await batch.commit();
  return created;
}

export async function updateUseCase(
  id: string,
  patch: Partial<Omit<UseCase, "id">>,
): Promise<UseCase> {
  const db = getFirestoreDb();
  const ref = doc(db, COLLECTIONS.useCases, id);
  await updateDoc(ref, patch);
  const updated = await getDoc(ref);
  if (!updated.exists()) {
    throw new Error(`Caso de uso no encontrado: ${id}`);
  }
  return { id: updated.id, ...(updated.data() as Omit<UseCase, "id">) };
}

export async function deleteUseCase(id: string): Promise<void> {
  const db = getFirestoreDb();
  await deleteDoc(doc(db, COLLECTIONS.useCases, id));
}

export async function createBug(
  bug: Omit<BugReport, "id">,
): Promise<BugReport> {
  const db = getFirestoreDb();
  const payload = Object.fromEntries(
    Object.entries(bug).filter(([, value]) => value !== undefined),
  ) as Omit<BugReport, "id">;
  const ref = await addDoc(collection(db, COLLECTIONS.bugs), payload);
  return { id: ref.id, ...payload };
}
