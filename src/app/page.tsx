import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DashboardCharts } from "@/components/DashboardCharts";
import { QuickNavigator } from "@/components/QuickNavigator";
import { getDashboardData } from "@/lib/dataService";

async function DashboardContent() {
  await connection();
  const { products, sprints, useCases, bugs } = await getDashboardData();

  const approvedCount = useCases.filter((u) => u.status === "approved").length;
  const exampleCount = useCases.filter(
    (u) => u.isExample && u.status === "approved",
  ).length;
  const releaseBlockerBugs = bugs.filter(
    (b) => b.category === "release_blocker",
  ).length;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
            Panel de trazabilidad
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Resumen general y productos
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Monitorea el estado de tus PRDs, casos de uso e incidencias por
            sprint y accede rápidamente a cada producto.
          </p>
        </div>
      </section>

      {/* Tarjetas KPI */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Productos
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {sprints.length} sprints registrados
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Casos de uso
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">
            {useCases.length}
          </p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
            {approvedCount} aprobados
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Ejemplos para IA
          </p>
          <p className="mt-2 text-3xl font-bold text-orange-600 dark:text-orange-400">
            {exampleCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Base de referencia aprobada
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bugs reportados
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">
            {bugs.length}
          </p>
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
            {releaseBlockerBugs} bloquean liberación
          </p>
        </div>
      </section>

      {/* Gráficas */}
      <DashboardCharts
        products={products}
        sprints={sprints}
        useCases={useCases}
        bugs={bugs}
      />

      {/* Selector rápido */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Selector rápido de sprint
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Salta directamente al espacio de revisión de cualquier sprint.
          </p>
        </div>
        <QuickNavigator products={products} sprints={sprints} />
      </section>

      {/* Lista de productos y sus sprints */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Productos activos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selecciona un sprint para revisar requisitos, casos de uso y bugs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {products.map((product) => {
            const productSprints = sprints.filter(
              (s) => s.productId === product.id,
            );
            const productSprintIds = new Set(productSprints.map((s) => s.id));
            const productUseCases = useCases.filter((u) =>
              productSprintIds.has(u.sprintId),
            );
            const productBugs = bugs.filter((b) => b.productId === product.id);

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-orange-300 dark:border-slate-800 dark:bg-[#131b2b] dark:hover:border-orange-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {productUseCases.length} casos de uso ·{" "}
                        {productBugs.length} bugs
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {productSprints.length}{" "}
                      {productSprints.length === 1 ? "sprint" : "sprints"}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2">
                    {productSprints.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                        Este producto aún no tiene sprints asignados.
                      </p>
                    ) : (
                      productSprints.map((sprint) => {
                        const sprintUcCount = useCases.filter(
                          (u) => u.sprintId === sprint.id,
                        ).length;
                        const sprintBugCount = bugs.filter(
                          (b) => b.sprintId === sprint.id,
                        ).length;

                        return (
                          <Link
                            key={sprint.id}
                            href={`/products/${product.id}/sprints/${sprint.id}`}
                            className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 transition-colors hover:border-orange-300 hover:bg-orange-50/70 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-orange-500/40 dark:hover:bg-orange-500/10"
                          >
                            <div>
                              <span className="block text-sm font-medium text-slate-900 group-hover:text-orange-700 dark:text-slate-100 dark:group-hover:text-orange-300">
                                {sprint.name}
                              </span>
                              <span className="block text-xs text-slate-500 dark:text-slate-400">
                                {sprintUcCount} casos · {sprintBugCount} bugs
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-orange-600 transition-transform group-hover:translate-x-0.5 dark:text-orange-400">
                              Abrir →
                            </span>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-20 w-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-60 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
          />
        ))}
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
