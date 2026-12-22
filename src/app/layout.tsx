import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getActiveDataProvider } from "@/lib/dataService";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "e2eTrace — Trazabilidad de PRDs, casos de uso y bugs",
  description:
    "Plataforma de trazabilidad end-to-end para equipos de Producto, Diseño, QA y Desarrollo: carga de PRDs, casos de uso con IA, aprobación por sprint y seguimiento de bugs.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('e2etrace-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const dataProvider = getActiveDataProvider();

  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-50">
        <ThemeProvider>
          <Suspense
            fallback={
              <header className="h-16 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b0f17]" />
            }
          >
            <Navbar dataProvider={dataProvider} />
          </Suspense>
          <div className="flex-1">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
