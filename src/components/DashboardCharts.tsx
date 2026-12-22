"use client";

import type { BugReport, Product, Sprint, UseCase } from "@/types/qa";

interface DashboardChartsProps {
  products: Product[];
  sprints: Sprint[];
  useCases: UseCase[];
  bugs: BugReport[];
}

export function DashboardCharts({
  products,
  sprints,
  useCases,
  bugs,
}: DashboardChartsProps) {
  // 1. Distribución de casos de uso por estado
  const approvedCount = useCases.filter((u) => u.status === "approved").length;
  const draftCount = useCases.filter((u) => u.status === "draft").length;
  const rejectedCount = useCases.filter((u) => u.status === "rejected").length;
  const totalUseCases = useCases.length;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    {
      label: "Aprobados",
      count: approvedCount,
      strokeClass: "stroke-emerald-500",
      dotClass: "bg-emerald-500",
    },
    {
      label: "Borradores",
      count: draftCount,
      strokeClass: "stroke-orange-500",
      dotClass: "bg-orange-500",
    },
    {
      label: "Rechazados",
      count: rejectedCount,
      strokeClass: "stroke-rose-500",
      dotClass: "bg-rose-500",
    },
  ];

  let accumulatedOffset = 0;
  const donutArcs = segments.map((seg) => {
    const ratio = totalUseCases > 0 ? seg.count / totalUseCases : 0;
    const dash = ratio * circumference;
    const arc = {
      ...seg,
      dash,
      offset: -accumulatedOffset,
    };
    accumulatedOffset += dash;
    return arc;
  });

  // 2. Bugs por categoría QA
  const categoryItems = [
    {
      key: "release_blocker",
      label: "Bloquea liberación",
      count: bugs.filter((b) => b.category === "release_blocker").length,
      barClass: "bg-rose-600 dark:bg-rose-500",
      badgeClass:
        "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    },
    {
      key: "design_ux",
      label: "Desviación diseño / UX",
      count: bugs.filter((b) => b.category === "design_ux").length,
      barClass: "bg-violet-500 dark:bg-violet-400",
      badgeClass:
        "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    },
    {
      key: "functional",
      label: "Bug funcional",
      count: bugs.filter((b) => b.category === "functional").length,
      barClass: "bg-amber-500 dark:bg-amber-400",
      badgeClass:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    },
    {
      key: "next_sprint",
      label: "Siguiente sprint",
      count: bugs.filter((b) => b.category === "next_sprint").length,
      barClass: "bg-slate-400 dark:bg-slate-500",
      badgeClass:
        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    },
  ];
  const maxCategory = Math.max(1, ...categoryItems.map((s) => s.count));

  // 3. Comparativa por producto (Casos de uso vs Bugs)
  const productStats = products.map((product) => {
    const productSprintIds = new Set(
      sprints.filter((s) => s.productId === product.id).map((s) => s.id),
    );
    const ucCount = useCases.filter((u) =>
      productSprintIds.has(u.sprintId),
    ).length;
    const bugCount = bugs.filter((b) => b.productId === product.id).length;
    return {
      id: product.id,
      name: product.name,
      useCases: ucCount,
      bugs: bugCount,
    };
  });
  const maxProductMetric = Math.max(
    1,
    ...productStats.flatMap((p) => [p.useCases, p.bugs]),
  );

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Gráfica 1: Dona de Casos de Uso */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Casos de uso por estado
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Progreso global de revisión
            </p>
          </div>
          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
            {totalUseCases} total
          </span>
        </div>

        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                strokeWidth="16"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              {donutArcs.map((arc) =>
                arc.dash > 0 ? (
                  <circle
                    key={arc.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    strokeWidth="16"
                    strokeDasharray={`${arc.dash} ${circumference}`}
                    strokeDashoffset={arc.offset}
                    strokeLinecap="butt"
                    className={arc.strokeClass}
                  />
                ) : null,
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                {totalUseCases > 0
                  ? `${Math.round((approvedCount / totalUseCases) * 100)}%`
                  : "0%"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Aprobados
              </span>
            </div>
          </div>

          <ul className="w-full space-y-2.5 text-sm">
            {segments.map((seg) => (
              <li
                key={seg.label}
                className="flex items-center justify-between text-slate-700 dark:text-slate-200"
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${seg.dotClass}`} />
                  {seg.label}
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                  {seg.count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Gráfica 2: Barras horizontales de Bugs por categoría QA */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Bugs por categoría QA
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Incidencias detectadas en sprints
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {bugs.length} bugs
          </span>
        </div>

        <div className="space-y-3.5 pt-1">
          {categoryItems.map((item) => {
            const widthPct = Math.round((item.count / maxCategory) * 100);
            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {item.label}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-semibold tabular-nums ${item.badgeClass}`}
                  >
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${item.count === 0 ? 0 : Math.max(8, widthPct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfica 3: Comparativa por Producto */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Cobertura por producto
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Casos de uso vs. bugs reportados
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-slate-800 dark:bg-slate-200" />
              Casos
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Bugs
            </span>
          </div>
        </div>

        <div className="space-y-4 pt-1">
          {productStats.map((prod) => (
            <div key={prod.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                  {prod.name}
                </span>
                <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                  {prod.useCases} casos · {prod.bugs} bugs
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-slate-800 transition-all duration-300 dark:bg-slate-200"
                    style={{
                      width: `${prod.useCases === 0 ? 0 : Math.max(8, Math.round((prod.useCases / maxProductMetric) * 100))}%`,
                    }}
                  />
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all duration-300 dark:bg-orange-400"
                    style={{
                      width: `${prod.bugs === 0 ? 0 : Math.max(8, Math.round((prod.bugs / maxProductMetric) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
