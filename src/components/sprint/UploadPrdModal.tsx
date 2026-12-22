"use client";

import { useState, useTransition } from "react";
import { createRequirementFromPrdAction } from "@/app/actions/qaActions";

interface UploadPrdModalProps {
  sprintId: string;
  sprintPath: string;
  onCreated?: (requirementId: string) => void;
  onClose: () => void;
}

const SAMPLE_PRD_TITLE = "Reglas y Evidencia (Control de Alarmas Agnóstico)";
const SAMPLE_PRD_MD = `## 2. Alcance y Fuera de Alcance
- HU 2.1: Activación/desactivación de alarmas, selección inline del tipo de evidencia (Ninguno, Captura, Video · 10s) y selección de canales de cámara (hasta 5) para dispositivos Streamax.
- HU 2.2: Indicadores visuales de estado de alarma y subida a nube, lista única filtrable por proveedor/origen y modo solo lectura con banner informativo para Go Focus.
- Fuera de alcance: Edición de cámaras Go Focus desde IRIS y selector editable de duración de video (fijo en 10s).

## 3. Criterios Funcionales UX/UI
- Lista única filtrable por proveedor/origen (Todos, Streamax, Telemática / GO, Go Focus).
- El selector de canales solo se habilita si la alarma está encendida y tiene Captura o Video · 10s.
- Validación antes de guardar: con evidencia activa y 0 canales, mostrar inline "Selecciona por lo menos 1 canal" y bloquear guardado.
- Guardado explícito mediante botón global Guardar cambios y diálogo de confirmación al salir con cambios sin guardar.

## 6. Tabla de Secuencia de Estados
- Vacío | Inactiva | Activa sin evidencia | Activa con evidencia | Solo lectura (Go Focus) | Validación incompleta | Cambios pendientes | Salida sin guardar | Guardando | Guardado exitoso.

## 9. Preguntas Abiertas
- Confirmar si el guardado en lote es todo-o-nada o parcial ante error de API de Streamax.`;

function detectPrdSections(markdown: string) {
  const lower = markdown.toLowerCase();
  return [
    {
      label: "Alcance / HUs",
      found: lower.includes("alcance") || lower.includes("hu "),
    },
    {
      label: "Fuera de alcance",
      found: lower.includes("fuera de alcance"),
    },
    {
      label: "Criterios funcionales",
      found: lower.includes("criterios") || lower.includes("reglas"),
    },
    {
      label: "Tabla de estados",
      found: lower.includes("estado") || lower.includes("secuencia"),
    },
    {
      label: "Preguntas abiertas",
      found: lower.includes("preguntas abiertas") || lower.includes("por confirmar"),
    },
  ];
}

export function UploadPrdModal({
  sprintId,
  sprintPath,
  onCreated,
  onClose,
}: UploadPrdModalProps) {
  const [title, setTitle] = useState("");
  const [prdVersion, setPrdVersion] = useState("v1");
  const [rawText, setRawText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const detectedSections = rawText.trim() ? detectPrdSections(rawText) : [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(md|markdown|txt)$/i, ""));
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setRawText(content);
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    setTitle(SAMPLE_PRD_TITLE);
    setPrdVersion("v0");
    setRawText(SAMPLE_PRD_MD);
    setFileName("PRD-v0-Reglas-y-Evidencia.md");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rawText.trim()) return;
    startTransition(async () => {
      const created = await createRequirementFromPrdAction(
        {
          sprintId,
          title,
          rawText,
          prdVersion,
        },
        sprintPath,
      );
      onCreated?.(created.id);
      onClose();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-prd-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131b2b]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              Paso 1 del flujo · PRD → Casos → Bugs
            </span>
            <h2
              id="upload-prd-title"
              className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Cargar PRD (.md)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sube el archivo Markdown del PRD de UX/Producto o pega su contenido
              para alimentar la generación de casos de uso con IA.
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
          {/* Zona de archivo .md */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Importar archivo Markdown (.md)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {fileName
                    ? `Archivo cargado: ${fileName}`
                    : "Formato recomendado para optimizar tokens y conservar tablas de estado."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  Seleccionar .md
                  <input
                    type="file"
                    accept=".md,.markdown,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-100 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300 dark:hover:bg-orange-500/20"
                >
                  Cargar ejemplo PRD
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="prd-title"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Nombre del módulo / PRD
              </label>
              <input
                id="prd-title"
                type="text"
                required
                placeholder="Ej. Reglas y Evidencia (Control de Alarmas)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="prd-version"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Versión del PRD
              </label>
              <select
                id="prd-version"
                value={prdVersion}
                onChange={(e) => setPrdVersion(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="v0">v0 (Borrador alineación)</option>
                <option value="v1">v1 (Aprobado para QA)</option>
                <option value="v2">v2 (Actualización)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="prd-content"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Contenido Markdown del PRD
            </label>
            <textarea
              id="prd-content"
              rows={8}
              required
              placeholder="Pega aquí las secciones del PRD (Alcance/HUs, Criterios funcionales, Tabla de estados, Fuera de alcance...)"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {detectedSections.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Secciones detectadas para generación IA
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {detectedSections.map((sec) => (
                  <span
                    key={sec.label}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      sec.found
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
                    }`}
                  >
                    {sec.found ? "✓ " : "○ "}
                    {sec.label}
                  </span>
                ))}
              </div>
            </div>
          )}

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
              {isPending ? "Cargando PRD..." : "Guardar PRD en el sprint"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
