"use client";

import { useState, useTransition } from "react";
import { createBugAction } from "@/app/actions/qaActions";
import type { BugCategory, UseCase } from "@/types/qa";

interface CreateBugModalProps {
  productId: string;
  sprintId: string;
  sprintPath: string;
  useCases: UseCase[];
  onClose: () => void;
}

export function CreateBugModal({
  productId,
  sprintId,
  sprintPath,
  useCases,
  onClose,
}: CreateBugModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BugCategory>("functional");
  const [environment, setEnvironment] = useState("QA");
  const [client, setClient] = useState("");
  const [useCaseId, setUseCaseId] = useState("");
  const [poCriteria, setPoCriteria] = useState("");
  const [stepsToReproduce, setStepsToReproduce] = useState("");
  const [evidences, setEvidences] = useState<string[]>([]);
  const [evidenceInput, setEvidenceInput] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAddEvidenceText = () => {
    const val = evidenceInput.trim();
    if (!val) return;
    setEvidences((prev) => [...prev, val]);
    setEvidenceInput("");
  };

  const handleEvidenceFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setEvidences((prev) => [...prev, ...files.map((f) => f.name)]);
    e.target.value = "";
  };

  const handleRemoveEvidence = (index: number) => {
    setEvidences((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !stepsToReproduce.trim()) return;
    const allEvidences = evidenceInput.trim()
      ? [...evidences, evidenceInput.trim()]
      : evidences;

    startTransition(async () => {
      await createBugAction(
        {
          productId,
          sprintId,
          useCaseId: useCaseId || undefined,
          title,
          category,
          environment,
          client: client || "Sin especificar",
          poCriteria: poCriteria || undefined,
          stepsToReproduce,
          evidences: allEvidences,
        },
        sprintPath,
      );
      onClose();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-bug-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="create-bug-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Reportar nuevo bug / hallazgo QA
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registra la incidencia clasificada con criterio del PO y evidencias.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="bug-title"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Título del bug
            </label>
            <input
              id="bug-title"
              type="text"
              required
              placeholder="Ej. Una OT pasada y sin cerrar se queda en Programado"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bug-category"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Categoría QA
              </label>
              <select
                id="bug-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as BugCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="release_blocker">Bloquea liberación</option>
                <option value="design_ux">
                  Desviación de diseño / Mejora de UX
                </option>
                <option value="functional">Bug funcional</option>
                <option value="next_sprint">Se pasa a siguiente sprint</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="bug-uc"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Caso de uso vinculado
              </label>
              <select
                id="bug-uc"
                value={useCaseId}
                onChange={(e) => setUseCaseId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">Sin vincular</option>
                {useCases.map((uc) => (
                  <option key={uc.id} value={uc.id}>
                    {uc.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bug-env"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Entorno
              </label>
              <select
                id="bug-env"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="QA">QA</option>
                <option value="Staging">Staging</option>
                <option value="Desarrollo">Desarrollo</option>
                <option value="Producción">Producción</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="bug-client"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Cliente afectado
              </label>
              <input
                id="bug-client"
                type="text"
                required
                placeholder="Ej. autos_metricamovil o Múltiple cliente"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bug-po-criteria"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Criterio del PO / Referencia HU
            </label>
            <input
              id="bug-po-criteria"
              type="text"
              placeholder="Ej. POHS-46 · Cumplir con las características del prototipo"
              value={poCriteria}
              onChange={(e) => setPoCriteria(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="bug-steps"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Pasos para reproducir
            </label>
            <textarea
              id="bug-steps"
              rows={3}
              required
              placeholder="1. Ir a...&#10;2. Ingresar...&#10;3. Resultado observado vs. esperado..."
              value={stepsToReproduce}
              onChange={(e) => setStepsToReproduce(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Espacio para evidencias */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Evidencias (capturas, GIFs o enlaces)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Adjunta archivos de prueba o agrega enlaces/referencias.
                </p>
              </div>
              <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                + Adjuntar archivos
                <input
                  type="file"
                  multiple
                  accept="image/*,.gif,.mp4,.pdf"
                  onChange={handleEvidenceFiles}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="O pega una ruta/URL de evidencia (ej. ev/captura-error.png)"
                value={evidenceInput}
                onChange={(e) => setEvidenceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddEvidenceText();
                  }
                }}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleAddEvidenceText}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Agregar
              </button>
            </div>

            {evidences.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {evidences.map((ev, idx) => (
                  <li
                    key={`${ev}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span className="max-w-[220px] truncate">{ev}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEvidence(idx)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label="Quitar evidencia"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Registrar bug"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
