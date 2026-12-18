# DATA_MODEL.md — Modelo de Datos y Contratos de API

> [!IMPORTANT]
> Todos los modelos aquí definidos quedan congelados como contrato SDD (`REQ-090`) antes de iniciar la implementación y se validan en tiempo de ejecución mediante esquemas Zod compartidos en `packages/shared`.

---

## 1. Diagrama Entidad-Relación (Base de Datos Relacional)

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ LessonProgress : tracks
    User ||--o{ ExerciseSubmission : submits
    User ||--o{ UserBadge : earns
    User ||--o{ FlashcardReview : schedules
    User ||--o{ Note : writes
    User ||--o{ Bookmark : saves
    User ||--o{ Comment : posts
    User ||--o{ Notification : receives
    User ||--o{ AiMessage : chats
    User ||--o{ Certificate : earns
    User ||--o{ LearningEvent : generates

    LearningPath ||--o{ Module : contains
    Module ||--o{ Lesson : contains
    Lesson ||--o{ Exercise : includes
    Lesson ||--o{ Flashcard : defines
    Lesson ||--o{ Comment : has
    Exercise ||--o{ ExerciseSubmission : receives
    Badge ||--o{ UserBadge : awarded_as
    LearningPath ||--o{ Certificate : certifies
```

---

## 2. Entidades Principales (Prisma: SQLite Dev / PostgreSQL Prod)

### 2.1 Usuarios, Roles y Autenticación (`REQ-061` – `REQ-069`, `REQ-087`)
- **`User`**
  - `id` (cuid), `email` (unique), `username` (unique), `displayName`, `passwordHash` (nullable si OAuth), `role` (`STUDENT | INSTRUCTOR | ADMIN`, default `STUDENT`), `plan` (`FREE | PRO`, default `FREE`), `locale` (`es | en`, default `es`), `theme` (`dark | light`, default `dark`), `dailyGoalMinutes` (int, default `30`), `xp` (int, default `0`), `level` (int, default `1`), `streakCurrent` (int, default `0`), `streakLongest` (int, default `0`), `lastActiveDate` (string `YYYY-MM-DD`, nullable), `aiRequestsToday` (int, default `0`), `aiQuotaResetAt` (DateTime), `isProfilePublic` (boolean, default `true`), `onboardingCompleted` (boolean, default `false`), `createdAt`, `updatedAt`.
- **`Session`**
  - `id`, `userId`, `tokenHash` (unique), `expiresAt`, `createdAt`.
- **`OAuthAccount`**
  - `id`, `userId`, `provider` (`google | github`), `providerAccountId`, unique `(provider, providerAccountId)`.

### 2.2 Currículo y Contenido (`REQ-011` – `REQ-030`, `REQ-077`)
> El contenido fuente vive en archivos MDX/JSON en `content/courses/` y se sincroniza/indexa en BD para consultas rápidas, búsqueda, progreso y edición desde el panel Admin (`REQ-010`).

- **`LearningPath`**
  - `id`, `slug` (unique), `titleEs`, `titleEn`, `descriptionEs`, `descriptionEn`, `level` (`BEGINNER | INTERMEDIATE | ADVANCED`), `order`, `icon`, `estimatedHours`, `isPublished`, `isPremium` (boolean, default `false`).
- **`Module`**
  - `id`, `pathId`, `slug`, `titleEs`, `titleEn`, `order`, `miniProjectJson` (pasos verificables del mini-proyecto).
- **`Lesson`**
  - `id`, `moduleId`, `slug`, `titleEs`, `titleEn`, `order`, `mdxPath`, `bodyEs`, `bodyEn`, `videoUrl` (nullable), `xpReward` (default `50`), `estimatedMinutes`, `quizJson` (preguntas opción múltiple, V/F y completar código).
- **`Exercise`**
  - `id`, `lessonId`, `language` (`javascript | typescript | python | java | csharp | go | cpp`), `promptEs`, `promptEn`, `starterCode`, `solutionCode`, `hintsJson` (array de 3 pistas progresivas), `testsJson` (casos de prueba unitarios), `xpReward` (default `100`).

### 2.3 Progreso, Gamificación y Repaso Espaciado (`REQ-041` – `REQ-050`, `REQ-088`)
- **`LessonProgress`**
  - `id`, `userId`, `lessonId`, `status` (`NOT_STARTED | IN_PROGRESS | COMPLETED`), `quizScore` (0–100), `timeSpentSeconds`, `completedAt`, unique `(userId, lessonId)`.
- **`ExerciseSubmission`**
  - `id`, `userId`, `exerciseId`, `code`, `language`, `passed` (boolean), `passedCount`, `totalCount`, `runtimeMs`, `sharedWithCommunity` (boolean, default `false`), `createdAt`.
- **`Badge`** & **`UserBadge`**
  - `Badge`: `id`, `code` (unique, ej. `FIRST_LESSON`, `STREAK_7`, `POLYGLOT_PY_JS`, `PATH_MASTER`), `nameEs`, `nameEn`, `descriptionEs`, `descriptionEn`, `icon`.
  - `UserBadge`: `userId`, `badgeId`, `unlockedAt`, unique `(userId, badgeId)`.
- **`Flashcard`** & **`FlashcardReview`** (Algoritmo **SM-2**)
  - `Flashcard`: `id`, `lessonId`, `frontEs`, `backEs`, `frontEn`, `backEn`, `source` (`CURRICULUM | AI`).
  - `FlashcardReview`: `id`, `userId`, `flashcardId`, `repetitions` (int), `intervalDays` (int), `easeFactor` (float, default `2.5`), `nextReviewAt` (DateTime), `lastQuality` (0–5), unique `(userId, flashcardId)`.
- **`Note`** & **`Bookmark`**
  - `Note`: `id`, `userId`, `lessonId`, `contentMarkdown`, `updatedAt`, unique `(userId, lessonId)`.
  - `Bookmark`: `id`, `userId`, `lessonId`, `createdAt`, unique `(userId, lessonId)`.
- **`Certificate`**
  - `id`, `verificationCode` (unique, ej. `DF-2026-XXXXXX`), `userId`, `pathId`, `issuedAt`.

### 2.4 Tutor IA, Comunidad y Analíticas (`REQ-037`, `REQ-065` – `REQ-068`, `REQ-088`)
- **`AiMessage`**
  - `id`, `userId`, `lessonId` (nullable), `mode` (`TUTOR | ERROR_EXPLAIN | INTERVIEW`), `role` (`user | assistant`), `content`, `providerMode` (`gemini | local-fallback`), `createdAt`.
- **`Comment`**
  - `id`, `lessonId`, `userId`, `parentId` (nullable, para respuestas anidadas), `content`, `createdAt`, `updatedAt`.
- **`Notification`**
  - `id`, `userId`, `type` (`BADGE | REPLY | STREAK | SYSTEM`), `title`, `body`, `link`, `readAt` (nullable), `createdAt`.
- **`LearningEvent`**
  - `id`, `userId`, `eventType` (`LESSON_VIEW | CODE_RUN | TEST_PASS | TEST_FAIL | QUIZ_SUBMIT | FLASHCARD_REVIEW`), `lessonId`, `metadataJson`, `createdAt`.

---

## 3. Esquema Local-First y Exportación JSON (`REQ-061`, `REQ-070`, `REQ-081`)

Tanto el modo invitado/offline (`localStorage` + `IndexedDB`) como el archivo de respaldo exportable/importable comparten el mismo esquema Zod (`UserExportSchemaV1`):

```json
{
  "schemaVersion": 1,
  "exportedAt": "2026-12-17T21:30:00.000Z",
  "preferences": {
    "locale": "es",
    "theme": "dark",
    "dailyGoalMinutes": 30,
    "editorFontSize": 14,
    "readerFontSize": 16,
    "onboardingCompleted": true,
    "recommendedPathSlug": "fundamentals"
  },
  "stats": {
    "xp": 350,
    "level": 2,
    "streakCurrent": 3,
    "streakLongest": 5,
    "lastActiveDate": "2026-12-17",
    "todayStudyMinutes": 20
  },
  "lessonProgress": {},
  "submissions": [],
  "badges": ["FIRST_LESSON"],
  "flashcardReviews": {},
  "notes": {},
  "bookmarks": [],
  "certificates": []
}
```

---

## 4. Contratos de API REST (`/api/*` + OpenAPI `/api/docs`) (`REQ-075`, `REQ-078`)

| Grupo | Endpoints principales | Protección |
|---|---|---|
| **Salud & Docs** | `GET /api/health`, `GET /api/docs` (Swagger UI), `GET /api/docs/json` | Público |
| **Autenticación** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/oauth/:provider`, `POST /api/auth/sync-guest` | Público / Cookie `HttpOnly` + Rate Limit |
| **Currículo** | `GET /api/paths`, `GET /api/paths/:slug`, `GET /api/lessons/:slug`, `GET /api/search?q=`, `POST /api/placement-test` | Público |
| **Progreso & Gamificación** | `GET /api/progress`, `POST /api/progress/lessons/:id`, `POST /api/exercises/:id/submissions`, `GET /api/leaderboard`, `GET /api/certificates`, `POST /api/certificates/:pathId`, `GET /api/export`, `POST /api/import` | Cookie `HttpOnly` |
| **Flashcards, Notas & Marcadores** | `GET /api/flashcards/due`, `POST /api/flashcards/:id/review`, `PUT /api/notes/:lessonId`, `POST /api/bookmarks/:lessonId` | Cookie `HttpOnly` |
| **Tutor IA (Gemini)** | `GET /api/ai/status`, `POST /api/ai/tutor`, `POST /api/ai/explain-error`, `POST /api/ai/generate-exercise`, `POST /api/ai/interview`, `POST /api/ai/flashcards`, `GET /api/ai/history/:lessonId` | Cookie / Invitado con Rate Limit + Cuota diaria |
| **Comunidad & Perfil** | `GET /api/users/:username`, `GET /api/lessons/:id/comments`, `POST /api/lessons/:id/comments`, `GET /api/exercises/:id/solutions`, `GET /api/notifications`, `PATCH /api/notifications/:id/read` | Público (lectura) / Cookie (escritura) |
| **Administración** | `POST /api/admin/paths`, `PUT /api/admin/lessons/:id`, `DELETE /api/admin/lessons/:id`, `GET /api/admin/analytics` | Rol `INSTRUCTOR` o `ADMIN` (403 si `STUDENT`) |
