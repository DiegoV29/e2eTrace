"use client";

import { useState, useTransition } from "react";
import { createUseCaseAction } from "@/app/actions/qaActions";
import type { Requirement, UseCaseStatus } from "@/types/qa";

interface CreateUseCaseModalProps {
  sprintId: string;
  sprintPath: string;
  requirements: Requirement[];
  defaultRequirementId?: string;
  onClose: () => void;
}

export function CreateUseCaseModal({
  sprintId,
  sprintPath,
  requirements,
  defaultRequirementId,
  onClose,
}: CreateUseCaseModalProps) {
  const [requirementId, setRequirementId] = useState(
    defaultRequirementId || requirements[0]?.id || "",
  );
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<UseCaseStatus>("approved");
  const [givenText, setGivenText] = useState("");
  const [whenText, setWhenText] = useState("");
  const [thenText, setThenText] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requirementId) return;
    startTransition(async () => {
      await createUseCaseAction(
        {
          sprintId,
          requirementId,
          title,
          given: givenText.split("\n"),
          when: whenText.split("\n"),
          then: thenText.split("\n"),
          status,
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
      aria-labelledby="create-uc-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="create-uc-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Crear caso de uso manual (Gherkin)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Agrega un escenario específico que no haya generado la IA. Escribe
              una cláusula por línea.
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-uc-req"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                PRD / Requisito origen
              </label>
              <select
                id="new-uc-req"
                required
                value={requirementId}
                onChange={(e) => setRequirementId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {requirements.length === 0 ? (
                  <option value="">Primero carga un PRD o requisito</option>
                ) : (
                  requirements.map((req) => (
                    <option key={req.id} value={req.id}>
                      {req.prdVersion ? `[${req.prdVersion}] ` : ""}
                      {req.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-uc-status"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Estado inicial
              </label>
              <select
                id="new-uc-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as UseCaseStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="approved">Aprobado</option>
                <option value="draft">Borrador</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-uc-title"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Escenario (Título)
            </label>
            <input
              id="new-uc-title"
              type="text"
              required
              placeholder="Ej. Validación de canales obligatorios al activar evidencia en video"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="new-uc-given"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Dado (Given) — una precondición por línea
            </label>
            <textarea
              id="new-uc-given"
              rows={3}
              required
              placeholder="que el usuario tiene permisos de administrador de flota&#10;se encuentra en Configuración > Reglas y evidencia"
              value={givenText}
              onChange={(e) => setGivenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="new-uc-when"
              className="mb-1 block text-xs font-medium text-orange-700 dark:text-orange-300"
            >
              Cuando (When) — una acción por línea
            </label>
            <textarea
              id="new-uc-when"
              rows={3}
              required
              placeholder="enciende una alarma Streamax y selecciona Video · 10s&#10;deja 0 canales seleccionados y presiona 'Guardar cambios'"
              value={whenText}
              onChange={(e) => setWhenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="new-uc-then"
              className="mb-1 block text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              Entonces (Then) — un resultado esperado por línea
            </label>
            <textarea
              id="new-uc-then"
              rows={3}
              required
              placeholder="el sistema bloquea el guardado&#10;resalta la fila con el mensaje 'Selecciona por lo menos 1 canal'"
              value={thenText}
              onChange={(e) => setThenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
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
              disabled={isPending || requirements.length === 0}
              className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
            >
              {isPending ? "Creando..." : "Crear caso de uso"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
