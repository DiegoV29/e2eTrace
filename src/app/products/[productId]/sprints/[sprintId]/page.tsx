import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SprintWorkspace } from "@/components/sprint/SprintWorkspace";
import {
  getBugsBySprint,
  getExampleUseCasesByProduct,
  getProduct,
  getRequirementsBySprint,
  getSprint,
  getSprintsByProduct,
  getUseCasesBySprint,
} from "@/lib/dataService";

interface SprintPageProps {
  params: Promise<{
    productId: string;
    sprintId: string;
  }>;
}

async function SprintDetailContent({ params }: SprintPageProps) {
  await connection();
  const { productId, sprintId } = await params;

  const [product, sprint] = await Promise.all([
    getProduct(productId),
    getSprint(sprintId),
  ]);

  if (!product || !sprint || sprint.productId !== product.id) {
    notFound();
  }

  const [productSprints, requirements, useCases, productExamples, bugs] =
    await Promise.all([
      getSprintsByProduct(product.id),
      getRequirementsBySprint(sprint.id),
      getUseCasesBySprint(sprint.id),
      getExampleUseCasesByProduct(product.id),
      getBugsBySprint(sprint.id),
    ]);

  const approvedCount = useCases.filter((u) => u.status === "approved").length;
  const draftCount = useCases.filter((u) => u.status === "draft").length;
  const sprintPath = `/products/${product.id}/sprints/${sprint.id}`;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb y cambio rápido de sprint */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link
              href="/"
              className="hover:text-orange-600 dark:hover:text-orange-400"
            >
              Inicio
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {product.name}
            </span>
            <span>/</span>
            <span className="text-orange-600 dark:text-orange-400">
              {sprint.name}
            </span>
          </nav>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            {sprint.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {approvedCount} aprobados · {draftCount} borradores · {bugs.length}{" "}
            bugs en este sprint
          </p>
        </div>

        {/* Selector de otros sprints del mismo producto */}
        {productSprints.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {productSprints.map((s) => {
              const current = s.id === sprint.id;
              return (
                <Link
                  key={s.id}
                  href={`/products/${product.id}/sprints/${s.id}`}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    current
                      ? "bg-orange-50 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-700 dark:border-slate-800 dark:bg-[#131b2b] dark:text-slate-300 dark:hover:border-orange-500/40"
                  }`}
                >
                  {s.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Área de trabajo separada en pestañas */}
      <SprintWorkspace
        productId={product.id}
        sprintId={sprint.id}
        sprintPath={sprintPath}
        requirements={requirements}
        useCases={useCases}
        productExampleCount={productExamples.length}
        bugs={bugs}
      />
    </main>
  );
}

function SprintSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-20 w-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
          />
        ))}
      </div>
    </main>
  );
}

export default function SprintPage(props: SprintPageProps) {
  return (
    <Suspense fallback={<SprintSkeleton />}>
      <SprintDetailContent {...props} />
    </Suspense>
  );
}
