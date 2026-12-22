"use client";

import { useState, useTransition } from "react";
import { updateUseCaseAction } from "@/app/actions/qaActions";
import type { UseCase } from "@/types/qa";

interface UseCaseEditModalProps {
  useCase: UseCase;
  sprintPath: string;
  onClose: () => void;
}

export function UseCaseEditModal({
  useCase,
  sprintPath,
  onClose,
}: UseCaseEditModalProps) {
  const [title, setTitle] = useState(useCase.title);
  const [givenText, setGivenText] = useState(useCase.given.join("\n"));
  const [whenText, setWhenText] = useState(useCase.when.join("\n"));
  const [thenText, setThenText] = useState(useCase.then.join("\n"));
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await updateUseCaseAction(
        useCase.id,
        {
          title,
          given: givenText.split("\n"),
          when: whenText.split("\n"),
          then: thenText.split("\n"),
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
      aria-labelledby="edit-uc-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="edit-uc-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Editar escenario (Gherkin)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Escribe una cláusula por línea. Las líneas adicionales se
              mostrarán automáticamente con &quot;Y&quot;.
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
              htmlFor="uc-title"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Escenario (Título)
            </label>
            <input
              id="uc-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="uc-given"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Dado (Given) — una condición por línea
            </label>
            <textarea
              id="uc-given"
              rows={3}
              required
              placeholder="que el usuario tiene una cuenta activa&#10;se encuentra en la pantalla de login"
              value={givenText}
              onChange={(e) => setGivenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="uc-when"
              className="mb-1 block text-xs font-medium text-orange-700 dark:text-orange-300"
            >
              Cuando (When) — una acción por línea
            </label>
            <textarea
              id="uc-when"
              rows={4}
              required
              placeholder="ingresa su correo registrado&#10;presiona el botón 'Iniciar sesión'"
              value={whenText}
              onChange={(e) => setWhenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="uc-then"
              className="mb-1 block text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              Entonces (Then) — un resultado esperado por línea
            </label>
            <textarea
              id="uc-then"
              rows={3}
              required
              placeholder="el sistema valida las credenciales&#10;redirige al panel principal"
              value={thenText}
              onChange={(e) => setThenText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
              disabled={isPending}
              className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
