"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";

export function Navbar({ dataProvider }: { dataProvider: "mock" | "firestore" }) {
  const { toggleTheme } = useTheme();
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0b0f17]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-xs font-bold tracking-tight text-white shadow-sm">
              e2e
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                e2eTrace
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                PRDs, casos de uso y bugs
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isHome
                  ? "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
              }`}
            >
              Inicio y métricas
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:inline-flex"
            title="Origen de datos activo"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                dataProvider === "firestore" ? "bg-emerald-500" : "bg-orange-500"
              }`}
            />
            {dataProvider === "firestore" ? "Firestore" : "Datos Mock"}
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Alternar modo claro y oscuro"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-orange-500/50 dark:hover:bg-orange-500/15 dark:hover:text-orange-300"
          >
            <span className="hidden items-center gap-2 dark:inline-flex">
              <svg
                className="h-4 w-4 text-orange-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              <span>Modo claro</span>
            </span>

            <span className="inline-flex items-center gap-2 dark:hidden">
              <svg
                className="h-4 w-4 text-orange-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              <span>Modo oscuro</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
