# TASKS.md — Plan de Implementación SDD de DevForge Academy

> [!IMPORTANT]
> **Punto de Aprobación SDD (Fase 3 -> Fase 4)**
> Al hacer clic en **Proceed** (o confirmar en el chat), crearé el proyecto en `C:\Users\ACER\.gemini\antigravity\scratch\devforge-academy`, copiaré los 4 documentos SDD dentro de `/specs` y ejecutaré la **Fase 1 (MVP Completo y Verificable)** tarea por tarea, validando build, pruebas unitarias y E2E.

---

## Fase 1 — MVP Sólido y Funcional (Ejecución Inmediata tras Aprobación)

### Milestone 1: Bootstrap del Monorepo y Documentación SDD (`REQ-071`, `REQ-076`, `REQ-091`, `REQ-095`, `REQ-098`, `REQ-100`)
- [ ] **T-01:** Crear `C:\Users\ACER\.gemini\antigravity\scratch\devforge-academy` con workspaces (`apps/web`, `apps/api`, `apps/sandbox`, `packages/shared`, `content/courses`, `specs`).
- [ ] **T-02:** Copiar `SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md` y `TASKS.md` dentro de `/specs`.
- [ ] **T-03:** Configurar TypeScript estricto compartido, ESLint + Prettier, Vitest y scripts raíz (`dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`).

### Milestone 2: Núcleo Compartido (`packages/shared`) y Currículo MDX (`content/courses`) (`REQ-001`–`REQ-022`, `REQ-041`–`REQ-048`, `REQ-077`, `REQ-080`, `REQ-085`, `REQ-089`)
- [ ] **T-04:** Implementar esquemas Zod compartidos (auth, currículo, ejercicios, progreso, import/export JSON, IA, comunidad, admin).
- [ ] **T-05:** Implementar motores puros testeables con Vitest:
  - Motor de XP, niveles y rangos de desarrollador.
  - Motor de rachas diarias (streaks) y metas diarias.
  - Motor de desbloqueo de insignias (badges).
  - Motor de repaso espaciado **SM-2** para flashcards.
  - Diccionarios i18n tipados (`es` por defecto + `en`).
- [ ] **T-06:** Crear el currículo seed en `content/courses/`:
  - **Ruta 1 — Fundamentos de Programación (100% completa y jugable):** variables/tipos, condicionales, ciclos, funciones, arreglos/objetos, práctica en JS y Python, quizzes, pruebas unitarias automáticas, pistas progresivas, flashcards y mini-proyecto guiado.
  - **Rutas 2 a 7** (Frontend, Backend, Algoritmos, Git, Bases de Datos, Testing/Arquitectura Limpia & SDD): estructura completa + primeras lecciones interactivas listas para explorar sin bloqueos (`REQ-019`).
  - Test de nivelación de 10 preguntas con recomendador automático (`REQ-020`).

### Milestone 3: Sandbox Seguro Vite + React (`apps/sandbox`) (`REQ-023`–`REQ-027`, `REQ-073`, `REQ-084`)
- [ ] **T-07:** Crear SPA Vite + React dedicada como runtime aislado de ejecución de código.
- [ ] **T-08:** Implementar Web Worker aislado para **JavaScript/TypeScript** con captura de `console.log`, runner de aserciones unitarias y terminación forzada a los 3000ms ante bucles infinitos.
- [ ] **T-09:** Integrar carga bajo demanda de **Pyodide (WASM)** para ejecutar código y tests de **Python** en aislamiento.
- [ ] **T-10:** Definir contrato `postMessage` tipado entre `apps/web` y `apps/sandbox`, más pruebas unitarias del evaluador.

### Milestone 4: Backend API REST + Prisma + OpenAPI + Gemini Tutor (`apps/api`) (`REQ-031`–`REQ-040`, `REQ-062`–`REQ-069`, `REQ-075`, `REQ-078`, `REQ-082`, `REQ-086`–`REQ-088`)
- [ ] **T-11:** Configurar Fastify + `@fastify/swagger` / `@fastify/swagger-ui` (`/api/docs`) + `@fastify/rate-limit` + `@fastify/cookie` + validación Zod.
- [ ] **T-12:** Configurar Prisma (`schema.prisma` compatible SQLite dev / PostgreSQL prod) y script `seed` que sincroniza `content/courses` y badges iniciales.
- [ ] **T-13:** Implementar autenticación segura (`scrypt` + cookies `HttpOnly`), endpoints de OAuth Google/GitHub (configurables vía `.env`), sincronización de progreso de invitado (`POST /api/auth/sync-guest`) y middleware RBAC (`STUDENT`, `INSTRUCTOR`, `ADMIN`).
- [ ] **T-14:** Implementar endpoints de currículo, progreso, submissions, flashcards SM-2, notas, marcadores, leaderboard, certificados, comentarios, galería de soluciones, notificaciones, servicio de email desacoplado (preview dev), import/export JSON, analíticas y panel Admin.
- [ ] **T-15:** Implementar `AiTutorService` con `@google/genai` (`gemini-4-hydrogen`): tutor socrático, explicador de errores, generador de ejercicios, entrevista técnica simulada y generador de flashcards, con control de cuota diaria y **degradación elegante completa sin API key**.

### Milestone 5: Aplicación Web / PWA Next.js (`apps/web`) (`REQ-004`–`REQ-010`, `REQ-046`–`REQ-061`, `REQ-072`, `REQ-074`, `REQ-079`, `REQ-081`)
- [ ] **T-16:** Configurar Next.js App Router + Tailwind CSS + componentes accesibles estilo Radix/shadcn + tema oscuro por defecto con switch Light/Dark + i18n `es`/`en` + PWA (`manifest.webmanifest` + Service Worker para cache offline).
- [ ] **T-17:** Implementar capa `StorageAdapter` Dual-Storage (`localStorage`/IndexedDB para modo invitado/offline + sincronización transparente con `apps/api`).
- [ ] **T-18:** Construir pantallas principales:
  - **Inicio + Onboarding + Test de Nivelación.**
  - **Catálogo de Rutas y Módulos** (acceso libre, nivel, horas estimadas, filtro por nivel/idioma).
  - **Estudio de Lección en Vista Dividida Redimensionable:** lector Markdown/MDX + video embebido + quizzes + mini-proyecto + notas + marcadores + comentarios + editor de código (CodeMirror 6) + consola/tests + pistas progresivas + solución + panel del Tutor IA + atajos (`Ctrl+Enter`, `Ctrl+Shift+Enter`).
  - **Dashboard Personal:** XP, nivel, rango, racha diaria, meta diaria, dominio por ruta, actividad y generación/descarga de Certificado verificable.
  - **Repaso Espaciado (Flashcards SM-2)** y **Modo Entrevista Técnica IA**.
  - **Paleta de Comandos Global (`Ctrl+K`)**, **Leaderboard**, **Perfil Público (`/u/:username`)**, **Notificaciones**, **Ajustes** (fuente lectura/editor, importar/exportar JSON, tema, idioma) y **Panel Admin (`/admin`)**.

### Milestone 6: Infraestructura, Calidad y Verificación SDD (`REQ-083`, `REQ-093`–`REQ-098`)
- [ ] **T-19:** Crear `Dockerfile`s, `docker-compose.yml` (web + api + sandbox + PostgreSQL), configuraciones de despliegue (`vercel.json` / guía Netlify/Cloudflare) y `.github/workflows/ci.yml`.
- [ ] **T-20:** Escribir pruebas unitarias Vitest (motores de gamificación/SM-2, esquemas Zod, sandbox evaluator, rutas de API + degradación IA) y pruebas E2E Playwright (onboarding invitado, ejecutar ejercicio JS, protección bucle infinito, quiz, `Ctrl+K`, cambio tema/idioma, registro y export/import JSON).
- [ ] **T-21:** Redactar `README.md` completo y ejecutar verificación integral (`lint`, `typecheck`, `test`, `build` y prueba en vivo).

---

## Fases 2 y 3 — Roadmap Post-MVP (Preparado en Arquitectura y Datos)

- **Fase 2:** Runners remotos Dockerizados para lenguajes compilados (`Java`, `C#`, `Go`, `C++`), integración de pagos Stripe/freemium sobre el campo `User.plan`, proveedor de correo en producción (Resend/SMTP) y modo entrevista técnica por voz (Gemini Live API).
- **Fase 3:** Sincronización offline-first con resolución de conflictos avanzada, analíticas avanzadas para instructores y generación adaptativa de currículo completo con IA.

---

### Confirmación Requerida antes de Codificar
Revisa los 4 artefactos SDD (`SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `TASKS.md`). Si estás de acuerdo con este plan y la reconciliación técnica (Next.js App Router para `apps/web` + Vite React SPA aislada para `apps/sandbox` + Fastify/Prisma para `apps/api` + persistencia dual Local/DB), haz clic en **Proceed** o responde para iniciar la **Fase 4 (Implementación)**.
