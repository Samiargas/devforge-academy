# DevForge Academy

Plataforma web/PWA bilingüe (`es` / `en`) de aprendizaje interactivo de desarrollo de software diseñada y construida 100% mediante **SDD (Spec-Driven Development)** a partir de 100 requisitos verificables (`REQ-001` – `REQ-100`).

## Especificación SDD (Fuente de Verdad)
- [`specs/SPEC.md`](./specs/SPEC.md) — Requisitos funcionales/no funcionales y criterios de aceptación Gherkin (`Dado / Cuando / Entonces`).
- [`specs/ARCHITECTURE.md`](./specs/ARCHITECTURE.md) — Topología monorepo, seguridad del sandbox e integración Gemini.
- [`specs/DATA_MODEL.md`](./specs/DATA_MODEL.md) — Esquema Prisma, almacenamiento local/JSON y contratos OpenAPI.
- [`specs/TASKS.md`](./specs/TASKS.md) — Plan ejecutable por milestones y roadmap Fases 2–3.

## Arquitectura Monorepo
- `apps/web` — **Next.js App Router + Tailwind CSS + PWA + i18n** (puerto `3000`).
- `apps/sandbox` — **Vite + React SPA** aislada para ejecución segura en Web Workers (JS/TS + Pyodide WASM, puerto `4173`).
- `apps/api` — **Fastify + Prisma (SQLite dev / PostgreSQL prod) + OpenAPI (`/api/docs`) + Gemini Tutor (`@google/genai`)** (puerto `4000`).
- `packages/shared` — Esquemas Zod compartidos, motores XP/niveles/rachas/insignias/SM-2, test de nivelación y currículo seed.
- `content/courses` — Lecciones versionadas en MDX.

## Inicio Rápido Local

```bash
# 1. Instalar dependencias del monorepo
npm install

# 2. Compilar núcleo compartido y preparar base de datos SQLite + seed
npm run build -w @devforge/shared
npm run db:generate
npm run db:push
npm run db:seed

# 3. Levantar API (4000), Sandbox (4173) y Web (3000) simultáneamente
npm run dev
```

- **App Web / PWA:** http://localhost:3000
- **Documentación OpenAPI / Swagger:** http://localhost:4000/api/docs
- **Sandbox Vite Standalone:** http://localhost:4173
- **Usuario Admin demo:** `admin@devforge.local` / `DevForge2026!`

## Tutor IA con Gemini (Opcional / Degradación Elegante)
Copia `.env.example` a `.env` y define `GEMINI_API_KEY` para activar respuestas generativas con `gemini-4-hydrogen`. Si no defines clave, la plataforma opera al 100% en modo `local-fallback`.

## Scripts de Verificación SDD
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript estricto en los 4 workspaces
npm test            # Pruebas unitarias y de integración (Vitest)
npm run build       # Build completo de shared, sandbox, api y web
npm run test:e2e    # Pruebas E2E (Playwright, requiere apps/web corriendo)
```

## Despliegue
- **Docker Compose:** `docker compose up --build`
- **Vercel / Netlify / Cloudflare:** `vercel.json` incluido para `apps/web`, build estático en `apps/sandbox/dist` y contenedor Docker para `apps/api`.
