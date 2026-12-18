import { z } from 'zod';

export const LocaleSchema = z.enum(['es', 'en']);
export type Locale = z.infer<typeof LocaleSchema>;

export const ThemeSchema = z.enum(['dark', 'light']);
export type Theme = z.infer<typeof ThemeSchema>;

export const RoleSchema = z.enum(['STUDENT', 'INSTRUCTOR', 'ADMIN']);
export type Role = z.infer<typeof RoleSchema>;

export const PlanSchema = z.enum(['FREE', 'PRO']);
export type Plan = z.infer<typeof PlanSchema>;

export const DifficultyLevelSchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
export type DifficultyLevel = z.infer<typeof DifficultyLevelSchema>;

export const CodeLanguageSchema = z.enum([
  'javascript',
  'typescript',
  'python',
  'java',
  'csharp',
  'go',
  'cpp',
]);
export type CodeLanguage = z.infer<typeof CodeLanguageSchema>;

export const QuizQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(['multiple_choice', 'true_false', 'fill_code']),
  promptEs: z.string(),
  promptEn: z.string(),
  optionsEs: z.array(z.string()).optional(),
  optionsEn: z.array(z.string()).optional(),
  codeSnippet: z.string().optional(),
  correctAnswer: z.string(),
  explanationEs: z.string(),
  explanationEn: z.string(),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export const ExerciseTestCaseSchema = z.object({
  id: z.string(),
  nameEs: z.string(),
  nameEn: z.string(),
  callExpression: z.string(),
  expected: z.unknown(),
});
export type ExerciseTestCase = z.infer<typeof ExerciseTestCaseSchema>;

export const ExerciseSchema = z.object({
  id: z.string(),
  language: CodeLanguageSchema,
  functionName: z.string(),
  promptEs: z.string(),
  promptEn: z.string(),
  starterCode: z.string(),
  solutionCode: z.string(),
  hintsEs: z.array(z.string()).min(1),
  hintsEn: z.array(z.string()).min(1),
  tests: z.array(ExerciseTestCaseSchema).min(1),
  xpReward: z.number().int().positive().default(100),
});
export type ExerciseDefinition = z.infer<typeof ExerciseSchema>;

export const FlashcardItemSchema = z.object({
  id: z.string(),
  lessonSlug: z.string(),
  frontEs: z.string(),
  backEs: z.string(),
  frontEn: z.string(),
  backEn: z.string(),
  source: z.enum(['CURRICULUM', 'AI']).default('CURRICULUM'),
});
export type FlashcardItem = z.infer<typeof FlashcardItemSchema>;

export const MiniProjectStepSchema = z.object({
  id: z.string(),
  titleEs: z.string(),
  titleEn: z.string(),
  descriptionEs: z.string(),
  descriptionEn: z.string(),
});

export const MiniProjectSchema = z.object({
  id: z.string(),
  titleEs: z.string(),
  titleEn: z.string(),
  summaryEs: z.string(),
  summaryEn: z.string(),
  steps: z.array(MiniProjectStepSchema),
  xpReward: z.number().int().positive().default(200),
});
export type MiniProjectDefinition = z.infer<typeof MiniProjectSchema>;

export const LessonDefinitionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  moduleSlug: z.string(),
  pathSlug: z.string(),
  order: z.number().int().positive(),
  titleEs: z.string(),
  titleEn: z.string(),
  summaryEs: z.string(),
  summaryEn: z.string(),
  bodyEs: z.string(),
  bodyEn: z.string(),
  videoUrl: z.string().url().optional(),
  xpReward: z.number().int().positive().default(50),
  estimatedMinutes: z.number().int().positive().default(15),
  quiz: z.array(QuizQuestionSchema).default([]),
  exercise: ExerciseSchema.optional(),
  flashcards: z.array(FlashcardItemSchema).default([]),
});
export type LessonDefinition = z.infer<typeof LessonDefinitionSchema>;

export const ModuleDefinitionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  pathSlug: z.string(),
  order: z.number().int().positive(),
  titleEs: z.string(),
  titleEn: z.string(),
  descriptionEs: z.string(),
  descriptionEn: z.string(),
  lessons: z.array(LessonDefinitionSchema),
  miniProject: MiniProjectSchema.optional(),
});
export type ModuleDefinition = z.infer<typeof ModuleDefinitionSchema>;

export const LearningPathDefinitionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  order: z.number().int().positive(),
  titleEs: z.string(),
  titleEn: z.string(),
  descriptionEs: z.string(),
  descriptionEn: z.string(),
  level: DifficultyLevelSchema,
  icon: z.string(),
  estimatedHours: z.number().positive(),
  isPremium: z.boolean().default(false),
  modules: z.array(ModuleDefinitionSchema),
});
export type LearningPathDefinition = z.infer<typeof LearningPathDefinitionSchema>;

// === Auth & API Request Schemas ===

export const RegisterSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_-]+$/),
  displayName: z.string().min(2).max(60),
  password: z.string().min(8).max(128),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const LessonProgressUpdateSchema = z.object({
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']),
  quizScore: z.number().int().min(0).max(100).optional(),
  timeSpentSeconds: z.number().int().min(0).max(86400).default(0),
});

export const ExerciseSubmissionInputSchema = z.object({
  code: z.string().min(1).max(50000),
  language: CodeLanguageSchema,
  passed: z.boolean(),
  passedCount: z.number().int().min(0),
  totalCount: z.number().int().min(1),
  runtimeMs: z.number().int().min(0).max(60000),
  sharedWithCommunity: z.boolean().default(false),
});

export const FlashcardReviewInputSchema = z.object({
  quality: z.number().int().min(0).max(5),
});

export const NoteUpsertSchema = z.object({
  contentMarkdown: z.string().max(20000),
});

export const CommentCreateSchema = z.object({
  content: z.string().min(2).max(4000),
  parentId: z.string().optional(),
});

export const AiTutorRequestSchema = z.object({
  lessonSlug: z.string(),
  lessonTitle: z.string(),
  question: z.string().min(2).max(2000),
  code: z.string().max(20000).optional(),
  errorOutput: z.string().max(5000).optional(),
  locale: LocaleSchema.default('es'),
  mode: z.enum(['TUTOR', 'ERROR_EXPLAIN', 'INTERVIEW']).default('TUTOR'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(12)
    .default([]),
});
export type AiTutorRequest = z.infer<typeof AiTutorRequestSchema>;

export const AiGenerateExerciseSchema = z.object({
  topic: z.string().min(2).max(200),
  language: CodeLanguageSchema.default('javascript'),
  difficulty: DifficultyLevelSchema.default('BEGINNER'),
  locale: LocaleSchema.default('es'),
});

export const PlacementTestSubmitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      answer: z.string(),
    }),
  ),
});

// === Local-First & JSON Export/Import Schema (REQ-061, REQ-070, REQ-081) ===

export const FlashcardStateSchema = z.object({
  repetitions: z.number().int().min(0),
  intervalDays: z.number().int().min(0),
  easeFactor: z.number().min(1.3),
  nextReviewAt: z.string(),
  lastQuality: z.number().int().min(0).max(5),
});
export type FlashcardState = z.infer<typeof FlashcardStateSchema>;

export const LocalLessonProgressSchema = z.object({
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']),
  quizScore: z.number().int().min(0).max(100).optional(),
  exercisePassed: z.boolean().default(false),
  timeSpentSeconds: z.number().int().min(0).default(0),
  completedAt: z.string().optional(),
});
export type LocalLessonProgress = z.infer<typeof LocalLessonProgressSchema>;

export const LocalCertificateSchema = z.object({
  id: z.string(),
  verificationCode: z.string(),
  pathSlug: z.string(),
  pathTitle: z.string(),
  recipientName: z.string(),
  issuedAt: z.string(),
});
export type LocalCertificate = z.infer<typeof LocalCertificateSchema>;

export const UserExportSchemaV1 = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  preferences: z.object({
    locale: LocaleSchema.default('es'),
    theme: ThemeSchema.default('dark'),
    dailyGoalMinutes: z.number().int().min(5).max(240).default(30),
    editorFontSize: z.number().int().min(11).max(24).default(14),
    readerFontSize: z.number().int().min(13).max(24).default(16),
    onboardingCompleted: z.boolean().default(false),
    recommendedPathSlug: z.string().optional(),
    displayName: z.string().default('Invitado'),
  }),
  stats: z.object({
    xp: z.number().int().min(0).default(0),
    level: z.number().int().min(1).default(1),
    streakCurrent: z.number().int().min(0).default(0),
    streakLongest: z.number().int().min(0).default(0),
    lastActiveDate: z.string().nullable().default(null),
    todayStudyMinutes: z.number().int().min(0).default(0),
  }),
  lessonProgress: z.record(z.string(), LocalLessonProgressSchema).default({}),
  completedMiniProjects: z.array(z.string()).default([]),
  badges: z.array(z.string()).default([]),
  flashcardReviews: z.record(z.string(), FlashcardStateSchema).default({}),
  notes: z.record(z.string(), z.string()).default({}),
  bookmarks: z.array(z.string()).default([]),
  certificates: z.array(LocalCertificateSchema).default([]),
});
export type UserExportData = z.infer<typeof UserExportSchemaV1>;

// === Sandbox postMessage Protocol (REQ-084) ===

export const SandboxRunRequestSchema = z.object({
  type: z.literal('RUN_TESTS'),
  requestId: z.string(),
  language: z.enum(['javascript', 'typescript', 'python']),
  code: z.string(),
  functionName: z.string().optional(),
  tests: z.array(ExerciseTestCaseSchema).default([]),
  timeoutMs: z.number().int().min(500).max(10000).default(3000),
});
export type SandboxRunRequest = z.infer<typeof SandboxRunRequestSchema>;

export const SandboxTestResultSchema = z.object({
  id: z.string(),
  nameEs: z.string(),
  nameEn: z.string(),
  passed: z.boolean(),
  expected: z.unknown(),
  actual: z.unknown(),
  error: z.string().optional(),
});
export type SandboxTestResult = z.infer<typeof SandboxTestResultSchema>;

export const SandboxRunResponseSchema = z.object({
  type: z.literal('RUN_RESULT'),
  requestId: z.string(),
  status: z.enum(['OK', 'ERROR', 'TIMEOUT']),
  passed: z.boolean(),
  stdout: z.array(z.string()),
  stderr: z.string().optional(),
  durationMs: z.number(),
  results: z.array(SandboxTestResultSchema),
});
export type SandboxRunResponse = z.infer<typeof SandboxRunResponseSchema>;
