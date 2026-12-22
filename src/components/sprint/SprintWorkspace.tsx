"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteUseCaseAction,
  toggleUseCaseExampleAction,
  updateUseCaseStatusAction,
} from "@/app/actions/qaActions";
import { CreateBugModal } from "@/components/sprint/CreateBugModal";
import { CreateUseCaseModal } from "@/components/sprint/CreateUseCaseModal";
import { UploadPrdModal } from "@/components/sprint/UploadPrdModal";
import { UseCaseEditModal } from "@/components/sprint/UseCaseEditModal";
import type {
  BugCategory,
  BugReport,
  Requirement,
  UseCase,
  UseCaseStatus,
} from "@/types/qa";

type TabId = "use-cases" | "requirements" | "bugs";

interface SprintWorkspaceProps {
  productId: string;
  sprintId: string;
  sprintPath: string;
  requirements: Requirement[];
  useCases: UseCase[];
  productExampleCount: number;
  bugs: BugReport[];
}

const statusLabels: Record<UseCaseStatus, string> = {
  approved: "Aprobado",
  draft: "Borrador",
  rejected: "Rechazado",
};

const statusBadgeClasses: Record<UseCaseStatus, string> = {
  approved:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  draft:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
  rejected:
    "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
};

const categoryLabels: Record<BugCategory, string> = {
  release_blocker: "Bloquea liberación",
  design_ux: "Desviación de diseño / Mejora de UX",
  functional: "Bug funcional",
  next_sprint: "Se pasa a siguiente sprint",
};

const categoryBadgeClasses: Record<BugCategory, string> = {
  release_blocker:
    "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  design_ux:
    "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
  functional:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  next_sprint:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export function SprintWorkspace({
  productId,
  sprintId,
  sprintPath,
  requirements,
  useCases,
  productExampleCount,
  bugs,
}: SprintWorkspaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("use-cases");
  const [statusFilter, setStatusFilter] = useState<"all" | UseCaseStatus>("all");
  const [reqFilter, setReqFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | BugCategory>(
    "all",
  );
  const [selectedReqId, setSelectedReqId] = useState<string>(
    requirements[0]?.id ?? "",
  );
  const [editingUseCase, setEditingUseCase] = useState<UseCase | null>(null);
  const [showCreateUseCase, setShowCreateUseCase] = useState(false);
  const [showUploadPrd, setShowUploadPrd] = useState(false);
  const [showCreateBug, setShowCreateBug] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const requirementMap = new Map(requirements.map((r) => [r.id, r]));
  const useCaseMap = new Map(useCases.map((u) => [u.id, u]));

  const filteredUseCases = useCases.filter((uc) => {
    if (statusFilter !== "all" && uc.status !== statusFilter) return false;
    if (reqFilter !== "all" && uc.requirementId !== reqFilter) return false;
    return true;
  });

  const filteredBugs = bugs.filter((bug) => {
    if (categoryFilter !== "all" && bug.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  const handleStatusChange = (id: string, status: UseCaseStatus) => {
    startTransition(async () => {
      await updateUseCaseStatusAction(id, status, sprintPath);
    });
  };

  const handleToggleExample = (id: string, current: boolean) => {
    startTransition(async () => {
      await toggleUseCaseExampleAction(id, !current, sprintPath);
    });
  };

  const handleDeleteUseCase = (id: string) => {
    startTransition(async () => {
      await deleteUseCaseAction(id, sprintPath);
    });
  };

  const handleGenerateAi = async () => {
    if (!selectedReqId) return;
    setIsGenerating(true);
    setAiFeedback(null);

    try {
      const res = await fetch("/api/generate-use-cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          sprintId,
          requirementId: selectedReqId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "No se pudieron generar los casos.");
      }

      setAiFeedback({
        type: "success",
        message: `Se generaron ${data.created.length} casos en estado borrador usando "${data.provider}" (${data.examplesUsed} ejemplos de referencia).`,
      });
      router.refresh();
    } catch (error) {
      setAiFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Error inesperado al generar casos con IA.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const selectedRequirement = requirements.find((r) => r.id === selectedReqId);

  return (
    <div className="space-y-6">
      {/* Flujo visual PRD -> Casos -> Bugs */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b] md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500 dark:text-slate-400">
            Flujo QA:
          </span>
          <button
            type="button"
            onClick={() => setActiveTab("requirements")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
              activeTab === "requirements"
                ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span className="font-bold">1.</span> PRD ({requirements.length})
          </button>
          <span className="text-slate-400">→</span>
          <button
            type="button"
            onClick={() => setActiveTab("use-cases")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
              activeTab === "use-cases"
                ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span className="font-bold">2.</span> Casos de uso ({useCases.length})
          </button>
          <span className="text-slate-400">→</span>
          <button
            type="button"
            onClick={() => setActiveTab("bugs")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
              activeTab === "bugs"
                ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span className="font-bold">3.</span> Bugs QA ({bugs.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowUploadPrd(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-orange-600"
        >
          + Cargar PRD (.md)
        </button>
      </div>

      {/* Navegación por pestañas */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            {
              id: "requirements",
              label: "PRD y generación IA",
              count: requirements.length,
            },
            { id: "use-cases", label: "Casos de uso", count: useCases.length },
            { id: "bugs", label: "Bugs del sprint", count: bugs.length },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-orange-500 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-700 dark:border-slate-800 dark:bg-[#131b2b] dark:text-slate-300 dark:hover:border-orange-500/40 dark:hover:text-orange-300"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* PESTAÑA 1: CASOS DE USO */}
      {activeTab === "use-cases" && (
        <section className="space-y-5">
          {/* Filtros */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131b2b] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", "draft", "approved", "rejected"] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === status
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {status === "all" ? "Todos" : statusLabels[status]}
                  </button>
                ),
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="filter-req"
                className="text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                PRD / Requisito:
              </label>
              <select
                id="filter-req"
                value={reqFilter}
                onChange={(e) => setReqFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">Todos los requisitos</option>
                {requirements.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.prdVersion ? `[${req.prdVersion}] ` : ""}
                    {req.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowCreateUseCase(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-orange-600"
              >
                + Crear caso manual
              </button>
            </div>
          </div>

          {/* Listado */}
          {filteredUseCases.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#131b2b]">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No hay casos de uso con los filtros seleccionados.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Puedes cambiar los filtros o generar nuevos borradores en la
                pestaña de Requisitos e IA.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUseCases.map((uc) => {
                const req = requirementMap.get(uc.requirementId);
                return (
                  <article
                    key={uc.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#131b2b]"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClasses[uc.status]}`}
                          >
                            {statusLabels[uc.status]}
                          </span>
                          {uc.isExample && (
                            <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
                              ★ Ejemplo IA
                            </span>
                          )}
                          {req && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Requisito: {req.title}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                          {uc.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {uc.status !== "approved" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatusChange(uc.id, "approved")}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Aprobar
                          </button>
                        )}
                        {uc.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatusChange(uc.id, "rejected")}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                          >
                            Rechazar
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleExample(uc.id, uc.isExample)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                            uc.isExample
                              ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                              : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-orange-500/40 dark:hover:text-orange-300"
                          }`}
                          title="Usar como ejemplo de referencia para la IA"
                        >
                          {uc.isExample ? "Quitar ejemplo" : "Marcar ejemplo"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingUseCase(uc)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDeleteUseCase(uc.id)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800 lg:grid-cols-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-slate-500 dark:bg-slate-400" />
                          Dado (Given)
                        </p>
                        {uc.given.length === 0 ? (
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            Sin precondiciones definidas.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-1.5 text-slate-700 dark:text-slate-200">
                            {uc.given.map((item, idx) => (
                              <li key={idx} className="leading-relaxed">
                                <span className="mr-1.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                                  {idx === 0 ? "Dado" : "Y"}
                                </span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="rounded-xl border border-orange-100 bg-orange-50/40 p-3.5 dark:border-orange-500/20 dark:bg-orange-500/5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-300">
                          <span className="h-2 w-2 rounded-full bg-orange-500 dark:bg-orange-400" />
                          Cuando (When)
                        </p>
                        {uc.when.length === 0 ? (
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            Sin acciones definidas.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-1.5 text-slate-700 dark:text-slate-200">
                            {uc.when.map((item, idx) => (
                              <li key={idx} className="leading-relaxed">
                                <span className="mr-1.5 font-mono text-xs font-semibold text-orange-600 dark:text-orange-400">
                                  {idx === 0 ? "Cuando" : "Y"}
                                </span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 dark:border-emerald-500/20 dark:bg-emerald-500/5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                          Entonces (Then)
                        </p>
                        {uc.then.length === 0 ? (
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            Sin resultados esperados definidos.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-1.5 text-slate-700 dark:text-slate-200">
                            {uc.then.map((item, idx) => (
                              <li key={idx} className="leading-relaxed">
                                <span className="mr-1.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                  {idx === 0 ? "Entonces" : "Y"}
                                </span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* PESTAÑA 2: REQUISITOS Y GENERACIÓN IA */}
      {activeTab === "requirements" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Lista de PRDs / requisitos */}
          <div className="space-y-3 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                PRDs y requisitos del sprint ({requirements.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadPrd(true)}
                className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-100 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300 dark:hover:bg-orange-500/25"
              >
                + Cargar PRD (.md)
              </button>
            </div>

            {requirements.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#131b2b] dark:text-slate-400">
                Este sprint no tiene PRDs ni requisitos cargados todavía. Usa
                &quot;Cargar PRD (.md)&quot; para comenzar.
              </div>
            ) : (
              requirements.map((req) => {
                const isSelected = req.id === selectedReqId;
                const reqUseCasesCount = useCases.filter(
                  (u) => u.requirementId === req.id,
                ).length;

                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedReqId(req.id)}
                    className={`w-full rounded-2xl border p-5 text-left transition-colors ${
                      isSelected
                        ? "border-orange-400 bg-orange-50/60 dark:border-orange-500/60 dark:bg-orange-500/10"
                        : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#131b2b] dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {req.prdVersion && (
                          <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
                            PRD {req.prdVersion}
                          </span>
                        )}
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {req.title}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {reqUseCasesCount} casos
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {req.rawText}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Panel separado de generación IA */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]">
            <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              Asistente IA
            </span>
            <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-50">
              Generar casos de uso
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Toma el requisito seleccionado y los casos aprobados marcados como
              ejemplo del producto para redactar nuevos borradores.
            </p>

            <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Requisito activo
                </span>
                <span className="max-w-[180px] truncate font-semibold text-slate-900 dark:text-slate-100">
                  {selectedRequirement?.title ?? "Ninguno"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Ejemplos de referencia
                </span>
                <span className="font-semibold text-orange-600 dark:text-orange-400">
                  {productExampleCount} aprobados
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedReqId || isGenerating}
              onClick={handleGenerateAi}
              className="mt-5 w-full rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isGenerating
                ? "Generando borradores..."
                : "Generar casos con IA"}
            </button>

            {aiFeedback && (
              <div
                className={`mt-4 rounded-xl border p-3 text-xs ${
                  aiFeedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                }`}
              >
                <p>{aiFeedback.message}</p>
                {aiFeedback.type === "success" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("draft");
                      setActiveTab("use-cases");
                    }}
                    className="mt-2 font-semibold underline"
                  >
                    Ver borradores generados →
                  </button>
                )}
              </div>
            )}
          </aside>
        </section>
      )}

      {/* PESTAÑA 3: BUGS */}
      {activeTab === "bugs" && (
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131b2b] lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  "all",
                  "release_blocker",
                  "design_ux",
                  "functional",
                  "next_sprint",
                ] as const
              ).map((cat) => {
                const count =
                  cat === "all"
                    ? bugs.length
                    : bugs.filter((b) => b.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      categoryFilter === cat
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{cat === "all" ? "Todas" : categoryLabels[cat]}</span>
                    <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums dark:bg-white/15">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowCreateBug(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-orange-600"
            >
              + Reportar bug
            </button>
          </div>

          {filteredBugs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#131b2b]">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No hay bugs registrados en esta categoría.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Usa el botón &quot;Reportar bug&quot; para añadir una incidencia.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredBugs.map((bug) => {
                const linkedUc = bug.useCaseId
                  ? useCaseMap.get(bug.useCaseId)
                  : undefined;

                return (
                  <article
                    key={bug.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131b2b]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                        {bug.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryBadgeClasses[bug.category]}`}
                      >
                        {categoryLabels[bug.category]}
                      </span>
                    </div>

                    {/* Metadatos QA: entorno y cliente */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Entorno: {bug.environment}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Cliente: {bug.client}
                      </span>
                    </div>

                    {linkedUc && (
                      <p className="mt-2.5 text-xs text-orange-600 dark:text-orange-400">
                        Caso vinculado: {linkedUc.title}
                      </p>
                    )}

                    {bug.poCriteria && (
                      <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          Criterio PO:{" "}
                        </span>
                        {bug.poCriteria}
                      </div>
                    )}

                    <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Pasos para reproducir
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
                        {bug.stepsToReproduce}
                      </p>
                    </div>

                    {bug.evidences && bug.evidences.length > 0 && (
                      <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Evidencias ({bug.evidences.length})
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {bug.evidences.map((ev, idx) => (
                            <span
                              key={`${ev}-${idx}`}
                              className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            >
                              📎 {ev}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Modales independientes */}
      {editingUseCase && (
        <UseCaseEditModal
          useCase={editingUseCase}
          sprintPath={sprintPath}
          onClose={() => setEditingUseCase(null)}
        />
      )}

      {showCreateUseCase && (
        <CreateUseCaseModal
          sprintId={sprintId}
          sprintPath={sprintPath}
          requirements={requirements}
          defaultRequirementId={reqFilter !== "all" ? reqFilter : selectedReqId}
          onClose={() => setShowCreateUseCase(false)}
        />
      )}

      {showUploadPrd && (
        <UploadPrdModal
          sprintId={sprintId}
          sprintPath={sprintPath}
          onCreated={(newReqId) => {
            setSelectedReqId(newReqId);
            setActiveTab("requirements");
            router.refresh();
          }}
          onClose={() => setShowUploadPrd(false)}
        />
      )}

      {showCreateBug && (
        <CreateBugModal
          productId={productId}
          sprintId={sprintId}
          sprintPath={sprintPath}
          useCases={useCases}
          onClose={() => setShowCreateBug(false)}
        />
      )}
    </div>
  );
}
