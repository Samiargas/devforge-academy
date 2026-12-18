# ARCHITECTURE.md — Arquitectura Técnica de DevForge Academy

> [!NOTE]
> Este documento resuelve cómo conviven de forma limpia y sin contradicciones las 100 decisiones SDD dentro de una arquitectura monorepo modular, segura y mantenible.

---

## 1. Reconciliación Arquitectónica de Decisiones Clave

Al aprobarse todos los requisitos en el cuestionario SDD, existen dos pares de decisiones que se armonizan explícitamente por diseño:

1. **Next.js App Router (`REQ-072`) + Vite React SPA (`REQ-073`) + API dedicada (`REQ-075`) en Monorepo (`REQ-076`):**
   - `apps/web` (**Next.js App Router + Tailwind + Radix UI**): Aplicación principal SSR/PWA, catálogo, lector MDX, dashboard, gamificación, comunidad, perfiles públicos SEO, panel admin e i18n (`es`/`en`).
   - `apps/sandbox` (**Vite + React SPA aislada**): Runtime ligero e independiente para el ejecutor de código (JS/TS Worker + Pyodide WASM), pensado para montarse en `iframe sandbox="allow-scripts"` en origen separado/aislado y también usable como playground standalone.
   - `apps/api` (**Fastify + TypeScript + OpenAPI/Swagger + Prisma**): Backend REST dedicado con autenticación `HttpOnly`, OAuth, persistencia relacional, analíticas, comunidad, administración y proxy seguro hacia la API de Gemini.
2. **Persistencia Local (`REQ-081`) + Base de Datos Relacional (`REQ-082`):**
   - **Arquitectura Dual-Storage (Local-First + Cloud Sync):**
     - En **Modo Invitado** u **Offline**, el cliente persiste todo en `localStorage` + `IndexedDB` a través de un `StorageAdapter` unificado.
     - Cuando el usuario inicia sesión con cuenta, el `StorageAdapter` sincroniza con `apps/api` (Prisma: **SQLite** sin fricción para desarrollo local, **PostgreSQL** en Docker/producción cambiando únicamente `DATABASE_URL` / provider).

---

## 2. Diagrama de Arquitectura del Sistema

```mermaid
flowchart TB
    subgraph Client["Navegador del Usuario (Web / PWA)"]
        Web["apps/web (Next.js App Router + Tailwind + Radix + i18n)"]
        LocalStore["Local Storage / IndexedDB (Invitado y Offline)"]
        SW["Service Worker (PWA Cache Offline)"]
        subgraph Isolated["Sandbox Aislado (REQ-084)"]
            SandboxFrame["apps/sandbox (Vite + React iframe)"]
            JSWorker["Web Worker (JS/TS Runner + Timeout 3s)"]
            PyWorker["Pyodide Worker (Python WASM)"]
        end
    end

    subgraph Backend["Backend & Datos"]
        API["apps/api (Fastify REST + Zod + Rate Limit + OpenAPI)"]
        Content["content/courses (MDX Versionado en Git)"]
        DB[("Prisma DB (SQLite Dev / PostgreSQL Prod)")]
    end

    subgraph External["Servicios Externos (Opcionales / Degradación Elegante)"]
        Gemini["Gemini API (@google/genai)"]
        OAuth["OAuth Providers (Google / GitHub)"]
        Mail["Email Provider (SMTP / Resend / Dev Preview)"]
    end

    Web <--> LocalStore
    Web <--> SW
    Web -- "postMessage (Contrato tipado)" --> SandboxFrame
    SandboxFrame --> JSWorker
    SandboxFrame --> PyWorker
    Web -- "HTTPS + Cookies HttpOnly" --> API
    Web -. "Lectura estática / build" .-> Content
    API --> DB
    API --> Content
    API -- "Solo si GEMINI_API_KEY existe" --> Gemini
    API -. "OAuth 2.0" .-> OAuth
    API -. "Notificaciones" .-> Mail
```

---

## 3. Topología del Monorepo (`REQ-076`)

```text
devforge-academy/
├── specs/                        # Fuente de verdad SDD (REQ-091)
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   ├── DATA_MODEL.md
│   └── TASKS.md
├── content/
│   └── courses/                  # Cursos y lecciones en MDX + metadata JSON (REQ-077)
│       ├── fundamentals/         # Ruta 1 completa (seed data jugable)
│       ├── frontend/             # Ruta 2
│       ├── backend/              # Ruta 3
│       ├── algorithms/           # Ruta 4
│       ├── git/                  # Ruta 5
│       ├── databases/            # Ruta 6
│       └── clean-architecture/   # Ruta 7
├── packages/
│   └── shared/                   # Contratos Zod, tipos TS, motor XP/Streaks/SM-2, i18n
├── apps/
│   ├── web/                      # Next.js App Router + Tailwind + Radix UI + PWA
│   ├── sandbox/                  # Vite + React SPA (JS/TS & Pyodide sandbox runner)
│   └── api/                      # Fastify REST API + Prisma + OpenAPI + Gemini Tutor
├── e2e/                          # Pruebas Playwright (REQ-094)
├── .github/workflows/ci.yml      # CI automatizado (REQ-096)
├── docker-compose.yml            # Stack local con PostgreSQL (REQ-083)
├── package.json                  # Workspaces + scripts globales
└── README.md                     # Documentación completa (REQ-098)
```

---

## 4. Flujo de Ejecución Segura en Sandbox (`REQ-024`, `REQ-025`, `REQ-084`)

```mermaid
sequenceDiagram
    participant Student as Estudiante (apps/web)
    participant Frame as iframe Sandbox (apps/sandbox)
    participant Worker as Web Worker / Pyodide
    participant Engine as Motor de Pruebas

    Student->>Frame: postMessage({ type: "RUN_TESTS", language, code, tests })
    Frame->>Worker: Inicia ejecución aislada (sin DOM, sin cookies, sin fetch externo)
    activate Worker
    alt Termina dentro de 3000ms
        Worker->>Engine: Ejecuta aserciones sobre la función del estudiante
        Engine-->>Frame: { passed, results[], stdout, stderr, durationMs }
    else Excede 3000ms (bucle infinito)
        Frame->>Worker: worker.terminate()
        Frame-->>Student: { status: "TIMEOUT", error: "Tiempo límite excedido (3s)" }
    end
    deactivate Worker
    Frame-->>Student: postMessage({ type: "RUN_RESULT", payload })
```

**Capas de seguridad del sandbox:**
1. El `iframe` corre con atributo `sandbox="allow-scripts"` (sin `allow-same-origin` en producción, bloqueando acceso a `localStorage`, cookies y DOM de `apps/web`).
2. Dentro del sandbox, el código se ejecuta en un **Web Worker dedicado** con `fetch`, `XMLHttpRequest` e `importScripts` deshabilitados para código de usuario.
3. Un temporizador estricto de **3 segundos** invoca `worker.terminate()` ante bucles infinitos.
4. Para lenguajes compilados (Java, C#, Go, C++ — `REQ-026`), `apps/api` define una interfaz `CodeRunnerAdapter` desacoplada preparada para conectar contenedores efímeros (ej. Judge0/Docker aislado) en Fase 2.

---

## 5. Integración con Gemini API y Degradación Elegante (`REQ-031` – `REQ-040`)

- **SDK Oficial:** `@google/genai` (nunca `@google/generative-ai`).
- **Modelo por defecto:** `gemini-4-hydrogen` (configurable por `GEMINI_MODEL`).
- **Ubicación:** Exclusivamente en `apps/api/src/services/ai-tutor.service.ts` para que `GEMINI_API_KEY` jamás se exponga al navegador.
- **Modos de operación:**
  1. **Modo Conectado (`GEMINI_API_KEY` presente):**
     - Tutoría socrática con instrucción de sistema pedagógica (guía con preguntas y pistas sin regalar la solución).
     - Explicación de errores a partir de `code + stderr + testResult`.
     - Generador de ejercicios extra en JSON estructurado validado con Zod.
     - Entrevista técnica simulada con evaluación por rúbrica.
     - Generador de flashcards de la lección.
  2. **Modo Degradado / Offline (`GEMINI_API_KEY` ausente o sin conexión):**
     - `GET /api/ai/status` reporta `{ available: false, mode: "local-fallback" }`.
     - El tutor entrega pistas progresivas curadas de la lección, diagnóstico por reglas de errores comunes (SyntaxError, TypeError, ReferenceError, AssertionError) y flashcards pre-curadas del currículo.
     - El estudiante nunca ve una pantalla rota.

---

## 6. Seguridad, Autenticación y Despliegue (`REQ-085` – `REQ-097`)

- **Autenticación:** Contraseñas hasheadas con `crypto.scrypt` + salt aleatorio por usuario; tokens de sesión firmados almacenados en cookies `HttpOnly`, `SameSite=Lax`, `Path=/` (`Secure` en producción).
- **OAuth (Google / GitHub):** Rutas `/api/auth/oauth/:provider` habilitadas dinámicamente cuando existen `GOOGLE_CLIENT_ID`/`GITHUB_CLIENT_ID`; muestran estado claro si no están configuradas en local.
- **Rate Limiting:** `@fastify/rate-limit` por IP y por usuario (límites diferenciados para `/api/auth/*` y `/api/ai/*`).
- **Validación:** 100% de `body`, `params` y `query` validados con esquemas Zod en `packages/shared`.
- **Despliegue:**
  - `apps/web`: listo para Vercel / Netlify / Cloudflare o contenedor Docker standalone.
  - `apps/sandbox`: build estático desplegable en Cloudflare Pages / Netlify / Vercel o servido en sub-ruta/subdominio aislado.
  - `apps/api`: contenedor Docker Node 22 + Prisma + PostgreSQL.
