# e2eTrace

Plataforma de trazabilidad end-to-end que conecta el **trazo de producto y diseño (PRDs)** con la **validación de QA** y la **entrega de desarrollo** por producto y por sprint.

## Funcionalidades principales

- **Gestión de productos y sprints:** Organización centralizada de PRDs, casos de uso y bugs por producto y sprint.
- **Carga de PRDs y requisitos:** Importación de documentos PRD (`.md` o texto manual) versionados por sprint.
- **Generación de casos de uso con IA:** Creación asistida de escenarios *Given / When / Then* usando ejemplos aprobados como referencia (compatible con modo Mock, Gemini API o agente HTTP / Google ADK).
- **Flujo de aprobación:** Revisión, edición, aprobación o rechazo de casos de uso antes de pruebas y liberación.
- **Reporte y trazabilidad de bugs:** Registro de incidencias clasificadas (`release_blocker`, `design_ux`, `functional`, `next_sprint`) con entorno, pasos de reproducción, criterios de PO y evidencias.
- **Dashboard y métricas:** Resumen ejecutivo de avance, casos aprobados y bloqueadores de liberación.

## Stack tecnológico

- [Next.js](https://nextjs.org) (App Router + Server Actions)
- [React 19](https://react.dev) & TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Firebase / Firestore](https://firebase.google.com) (opcional, con modo `mock` listo para desarrollo local)

## Primeros pasos

1. Instala las dependencias:

```bash
npm install
```

2. Crea tu archivo de variables de entorno a partir de `.env.example`:

```bash
cp .env.example .env.local
```

> Por defecto, la aplicación corre con `DATA_PROVIDER=mock` y `AI_PROVIDER=mock`, por lo que no necesitas credenciales externas para probarla localmente.

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Scripts disponibles

- `npm run dev` — Inicia el entorno de desarrollo.
- `npm run build` — Genera el build de producción.
- `npm run start` — Ejecuta el servidor de producción.
- `npm run lint` — Ejecuta ESLint sobre el proyecto.
