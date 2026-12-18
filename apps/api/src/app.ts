import Fastify, { type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import {
  AiGenerateExerciseSchema,
  AiTutorRequestSchema,
  BADGE_CATALOG,
  CommentCreateSchema,
  ExerciseSubmissionInputSchema,
  FlashcardReviewInputSchema,
  LessonProgressUpdateSchema,
  LoginSchema,
  NoteUpsertSchema,
  PlacementTestSubmitSchema,
  RegisterSchema,
  SEED_LEARNING_PATHS,
  UserExportSchemaV1,
  calculateRank,
  calculateSm2Review,
  evaluatePlacementTest,
  generateCertificateCode,
  getAllFlashcards,
  getAllLessons,
  getLessonBySlug,
  getPathBySlug,
  updateStreak,
} from '@devforge/shared';
import { z } from 'zod';
import { prisma } from './services/prisma.js';
import {
  SESSION_COOKIE_NAME,
  createSession,
  getAuthenticatedUser,
  hashPassword,
  hashSessionToken,
  requireAuth,
  requireRole,
  verifyPassword,
} from './services/auth.service.js';
import { AiTutorService } from './services/ai-tutor.service.js';
import { EmailService, LocalStubCompiledRunner } from './services/integrations.service.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  const aiTutor = new AiTutorService();
  const emailService = new EmailService();
  const compiledRunner = new LocalStubCompiledRunner();

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(cors, {
    origin: [
      process.env.WEB_ORIGIN || 'http://localhost:3000',
      process.env.SANDBOX_ORIGIN || 'http://localhost:4173',
    ],
    credentials: true,
  });

  await app.register(cookie, {
    secret: process.env.SESSION_SECRET || 'devforge-local-change-me-in-production-32chars',
  });

  await app.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
  });

  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'DevForge Academy API (SDD)',
        description: 'REST API oficial de DevForge Academy — Spec-Driven Development',
        version: '1.0.0',
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
  });

  // === Health ===
  app.get('/api/health', async () => ({
    status: 'ok',
    service: 'devforge-api',
    ai: aiTutor.getStatus(),
    timestamp: new Date().toISOString(),
  }));

  // === Auth (REQ-061..REQ-063, REQ-087) ===
  app.post('/api/auth/register', async (request, reply) => {
    const parsed = RegisterSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const { email, username, displayName, password } = parsed.data;
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      return reply.code(409).send({ error: 'CONFLICT', message: 'El correo o usuario ya existe.' });
    }

    const user = await prisma.user.create({
      data: {
        email,
        username,
        displayName,
        passwordHash: hashPassword(password),
        role: 'STUDENT',
      },
    });

    await createSession(user.id, reply);
    await emailService.send({
      to: user.email,
      subject: 'Bienvenido a DevForge Academy',
      body: `Hola ${user.displayName}, tu cuenta está lista para empezar a programar.`,
    });

    return reply.code(201).send({
      user: sanitizeUser(user),
    });
  });

  app.post('/api/auth/login', async (request, reply) => {
    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return reply.code(401).send({ error: 'INVALID_CREDENTIALS', message: 'Credenciales inválidas.' });
    }
    await createSession(user.id, reply);
    return { user: sanitizeUser(user) };
  });

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies?.[SESSION_COOKIE_NAME];
    if (token) {
      await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
    }
    reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    return { ok: true };
  });

  app.get('/api/auth/me', async (request) => {
    const user = await getAuthenticatedUser(request);
    return { user: user ? sanitizeUser(user) : null };
  });

  app.get('/api/auth/oauth/:provider', async (request, reply) => {
    const { provider } = request.params as { provider: string };
    if (provider !== 'google' && provider !== 'github') {
      return reply.code(400).send({ error: 'UNSUPPORTED_PROVIDER' });
    }
    const clientId =
      provider === 'google' ? process.env.GOOGLE_CLIENT_ID : process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      return reply.code(501).send({
        error: 'OAUTH_NOT_CONFIGURED',
        provider,
        message: `OAuth con ${provider} está listo en el backend; configura ${provider.toUpperCase()}_CLIENT_ID y SECRET en .env para habilitarlo.`,
      });
    }
    const redirectUri = `${process.env.WEB_ORIGIN || 'http://localhost:3000'}/auth/callback/${provider}`;
    const url =
      provider === 'google'
        ? `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile`
        : `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read:user%20user:email`;
    return { provider, authUrl: url };
  });

  app.post('/api/auth/sync-guest', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const parsed = UserExportSchemaV1.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const data = parsed.data;
    const nextXp = Math.max(user.xp, data.stats.xp);
    const rank = calculateRank(nextXp);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        xp: nextXp,
        level: rank.level,
        streakCurrent: Math.max(user.streakCurrent, data.stats.streakCurrent),
        streakLongest: Math.max(user.streakLongest, data.stats.streakLongest),
        dailyGoalMinutes: data.preferences.dailyGoalMinutes,
        locale: data.preferences.locale,
        theme: data.preferences.theme,
        onboardingCompleted: true,
      },
    });
    return { ok: true, syncedXp: nextXp, level: rank.level };
  });

  // === Curriculum & Placement (REQ-011..REQ-020) ===
  app.get('/api/paths', async () => {
    return { paths: SEED_LEARNING_PATHS };
  });

  app.get('/api/paths/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const path = getPathBySlug(slug);
    if (!path) return reply.code(404).send({ error: 'NOT_FOUND' });
    return { path };
  });

  app.get('/api/lessons/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const lesson = getLessonBySlug(slug);
    if (!lesson) return reply.code(404).send({ error: 'NOT_FOUND' });
    return { lesson };
  });

  app.get('/api/search', async (request) => {
    const { q = '' } = request.query as { q?: string };
    const query = q.trim().toLowerCase();
    if (!query) {
      return { paths: SEED_LEARNING_PATHS.slice(0, 5), lessons: getAllLessons().slice(0, 6) };
    }
    const paths = SEED_LEARNING_PATHS.filter(
      (p) =>
        p.titleEs.toLowerCase().includes(query) ||
        p.titleEn.toLowerCase().includes(query) ||
        p.descriptionEs.toLowerCase().includes(query),
    );
    const lessons = getAllLessons().filter(
      (l) =>
        l.titleEs.toLowerCase().includes(query) ||
        l.titleEn.toLowerCase().includes(query) ||
        l.summaryEs.toLowerCase().includes(query),
    );
    return { paths, lessons };
  });

  app.post('/api/placement-test', async (request, reply) => {
    const parsed = PlacementTestSubmitSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    return evaluatePlacementTest(parsed.data.answers);
  });

  // === Progress, Submissions, Gamification & Export/Import (REQ-041..REQ-050, REQ-070, REQ-088) ===
  app.post('/api/progress/lessons/:slug', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { slug } = request.params as { slug: string };
    const parsed = LessonProgressUpdateSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const lesson = await prisma.lesson.findUnique({ where: { slug } });
    if (!lesson) return reply.code(404).send({ error: 'LESSON_NOT_FOUND' });

    const prev = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
    });

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      update: {
        status: parsed.data.status,
        quizScore: parsed.data.quizScore ?? prev?.quizScore,
        timeSpentSeconds: (prev?.timeSpentSeconds ?? 0) + parsed.data.timeSpentSeconds,
        completedAt: parsed.data.status === 'COMPLETED' ? new Date() : prev?.completedAt,
      },
      create: {
        userId: user.id,
        lessonId: lesson.id,
        status: parsed.data.status,
        quizScore: parsed.data.quizScore,
        timeSpentSeconds: parsed.data.timeSpentSeconds,
        completedAt: parsed.data.status === 'COMPLETED' ? new Date() : null,
      },
    });

    const gainedXp =
      parsed.data.status === 'COMPLETED' && prev?.status !== 'COMPLETED' ? lesson.xpReward : 0;
    const today = new Date().toISOString().slice(0, 10);
    const streak = updateStreak(user.streakCurrent, user.streakLongest, user.lastActiveDate, today);
    const nextXp = user.xp + gainedXp;
    const rank = calculateRank(nextXp);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        xp: nextXp,
        level: rank.level,
        ...streak,
      },
    });

    await prisma.learningEvent.create({
      data: {
        userId: user.id,
        eventType: parsed.data.status === 'COMPLETED' ? 'LESSON_COMPLETED' : 'LESSON_VIEW',
        lessonSlug: slug,
        metadataJson: JSON.stringify({ quizScore: parsed.data.quizScore, gainedXp }),
      },
    });

    return { progress, xp: nextXp, level: rank.level, streakCurrent: streak.streakCurrent };
  });

  app.post('/api/exercises/:exerciseId/submissions', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { exerciseId } = request.params as { exerciseId: string };
    const parsed = ExerciseSubmissionInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const submission = await prisma.exerciseSubmission.create({
      data: {
        userId: user.id,
        exerciseId,
        ...parsed.data,
      },
    });

    await prisma.learningEvent.create({
      data: {
        userId: user.id,
        eventType: parsed.data.passed ? 'TEST_PASS' : 'TEST_FAIL',
        metadataJson: JSON.stringify({
          exerciseId,
          language: parsed.data.language,
          passedCount: parsed.data.passedCount,
          totalCount: parsed.data.totalCount,
        }),
      },
    });

    return reply.code(201).send({ submission });
  });

  app.get('/api/exercises/:exerciseId/solutions', async (request) => {
    const { exerciseId } = request.params as { exerciseId: string };
    const solutions = await prisma.exerciseSubmission.findMany({
      where: { exerciseId, passed: true, sharedWithCommunity: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { username: true, displayName: true, level: true } } },
    });
    return { solutions };
  });

  app.get('/api/leaderboard', async () => {
    const users = await prisma.user.findMany({
      where: { isProfilePublic: true },
      orderBy: [{ xp: 'desc' }, { streakCurrent: 'desc' }],
      take: 25,
      select: {
        username: true,
        displayName: true,
        xp: true,
        level: true,
        streakCurrent: true,
      },
    });
    return { leaderboard: users };
  });

  app.get('/api/users/:username', async (request, reply) => {
    const { username } = request.params as { username: string };
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        badges: { include: { badge: true } },
        certificates: { include: { path: true } },
      },
    });
    if (!user || !user.isProfilePublic) {
      return reply.code(404).send({ error: 'PROFILE_NOT_FOUND' });
    }
    return {
      profile: {
        username: user.username,
        displayName: user.displayName,
        xp: user.xp,
        level: user.level,
        rank: calculateRank(user.xp),
        streakCurrent: user.streakCurrent,
        streakLongest: user.streakLongest,
        badges: user.badges.map((b) => b.badge),
        certificates: user.certificates.map((c) => ({
          verificationCode: c.verificationCode,
          pathSlug: c.path.slug,
          pathTitleEs: c.path.titleEs,
          issuedAt: c.issuedAt,
        })),
      },
    };
  });

  // === Flashcards SM-2, Notes, Bookmarks, Certificates ===
  app.get('/api/flashcards', async () => ({
    flashcards: getAllFlashcards(),
  }));

  app.post('/api/flashcards/:flashcardId/review', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { flashcardId } = request.params as { flashcardId: string };
    const parsed = FlashcardReviewInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }

    const prev = await prisma.flashcardReview.findUnique({
      where: { userId_flashcardId: { userId: user.id, flashcardId } },
    });

    const next = calculateSm2Review(
      prev
        ? {
            repetitions: prev.repetitions,
            intervalDays: prev.intervalDays,
            easeFactor: prev.easeFactor,
            nextReviewAt: prev.nextReviewAt.toISOString(),
            lastQuality: prev.lastQuality,
          }
        : undefined,
      parsed.data.quality,
    );

    const saved = await prisma.flashcardReview.upsert({
      where: { userId_flashcardId: { userId: user.id, flashcardId } },
      update: {
        repetitions: next.repetitions,
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
        nextReviewAt: new Date(next.nextReviewAt),
        lastQuality: next.lastQuality,
      },
      create: {
        userId: user.id,
        flashcardId,
        repetitions: next.repetitions,
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
        nextReviewAt: new Date(next.nextReviewAt),
        lastQuality: next.lastQuality,
      },
    });
    return { review: saved };
  });

  app.put('/api/notes/:lessonSlug', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { lessonSlug } = request.params as { lessonSlug: string };
    const parsed = NoteUpsertSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR' });
    const lesson = await prisma.lesson.findUnique({ where: { slug: lessonSlug } });
    if (!lesson) return reply.code(404).send({ error: 'LESSON_NOT_FOUND' });

    const note = await prisma.note.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      update: { contentMarkdown: parsed.data.contentMarkdown },
      create: { userId: user.id, lessonId: lesson.id, contentMarkdown: parsed.data.contentMarkdown },
    });
    return { note };
  });

  app.post('/api/certificates/:pathSlug', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { pathSlug } = request.params as { pathSlug: string };
    const path = await prisma.learningPath.findUnique({ where: { slug: pathSlug } });
    if (!path) return reply.code(404).send({ error: 'PATH_NOT_FOUND' });

    const cert = await prisma.certificate.upsert({
      where: { userId_pathId: { userId: user.id, pathId: path.id } },
      update: {},
      create: {
        userId: user.id,
        pathId: path.id,
        verificationCode: generateCertificateCode(`${user.id}:${path.slug}`),
      },
    });
    return reply.code(201).send({ certificate: cert });
  });

  // === Comments & Notifications (REQ-065, REQ-067) ===
  app.get('/api/lessons/:slug/comments', async (request) => {
    const { slug } = request.params as { slug: string };
    const lesson = await prisma.lesson.findUnique({ where: { slug } });
    if (!lesson) return { comments: [] };
    const comments = await prisma.comment.findMany({
      where: { lessonId: lesson.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { username: true, displayName: true, level: true } } },
    });
    return { comments };
  });

  app.post('/api/lessons/:slug/comments', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const { slug } = request.params as { slug: string };
    const parsed = CommentCreateSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR' });
    const lesson = await prisma.lesson.findUnique({ where: { slug } });
    if (!lesson) return reply.code(404).send({ error: 'LESSON_NOT_FOUND' });

    const comment = await prisma.comment.create({
      data: {
        lessonId: lesson.id,
        userId: user.id,
        content: parsed.data.content,
        parentId: parsed.data.parentId ?? null,
      },
      include: { user: { select: { username: true, displayName: true, level: true } } },
    });
    return reply.code(201).send({ comment });
  });

  app.get('/api/notifications', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    return { notifications };
  });

  // === AI Tutor Endpoints (Gemini + Graceful Fallback) (REQ-031..REQ-040) ===
  app.get('/api/ai/status', async () => aiTutor.getStatus());

  app.post('/api/ai/tutor', async (request, reply) => {
    const parsed = AiTutorRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const user = await getAuthenticatedUser(request);
    const status = aiTutor.getStatus();

    if (user && user.aiRequestsToday >= status.dailyQuota && status.available) {
      return reply.code(429).send({
        error: 'AI_QUOTA_EXCEEDED',
        message: `Alcanzaste tu cuota diaria de ${status.dailyQuota} consultas IA.`,
      });
    }

    const aiReply = await aiTutor.respond(parsed.data);

    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { aiRequestsToday: { increment: 1 } },
      });
      await prisma.aiMessage.createMany({
        data: [
          {
            userId: user.id,
            lessonSlug: parsed.data.lessonSlug,
            mode: parsed.data.mode,
            role: 'user',
            content: parsed.data.question,
            providerMode: aiReply.providerMode,
          },
          {
            userId: user.id,
            lessonSlug: parsed.data.lessonSlug,
            mode: parsed.data.mode,
            role: 'assistant',
            content: aiReply.content,
            providerMode: aiReply.providerMode,
          },
        ],
      });
    }

    return {
      ...aiReply,
      quotaRemaining: user
        ? Math.max(0, status.dailyQuota - (user.aiRequestsToday + 1))
        : status.dailyQuota,
    };
  });

  app.post('/api/ai/generate-exercise', async (request, reply) => {
    const parsed = AiGenerateExerciseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    return aiTutor.generateExtraExercise(parsed.data);
  });

  app.post('/api/ai/flashcards', async (request, reply) => {
    const schema = z.object({ lessonSlug: z.string(), locale: z.enum(['es', 'en']).default('es') });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR' });
    return aiTutor.generateFlashcards(parsed.data.lessonSlug, parsed.data.locale);
  });

  // === Compiled Language Runner Contract (REQ-026) ===
  app.post('/api/runners/compiled', async (request, reply) => {
    const schema = z.object({
      language: z.enum(['java', 'csharp', 'go', 'cpp']),
      code: z.string().min(1).max(20000),
      stdin: z.string().optional(),
    });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR' });
    return compiledRunner.execute(parsed.data);
  });

  // === Export / Import JSON (REQ-070) ===
  app.get('/api/export', async (request, reply) => {
    const user = await requireAuth(request, reply);
    if (!user) return;
    const progress = await prisma.lessonProgress.findMany({
      where: { userId: user.id },
      include: { lesson: true },
    });
    const payload = UserExportSchemaV1.parse({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences: {
        locale: user.locale === 'en' ? 'en' : 'es',
        theme: user.theme === 'light' ? 'light' : 'dark',
        dailyGoalMinutes: user.dailyGoalMinutes,
        editorFontSize: 14,
        readerFontSize: 16,
        onboardingCompleted: user.onboardingCompleted,
        displayName: user.displayName,
      },
      stats: {
        xp: user.xp,
        level: user.level,
        streakCurrent: user.streakCurrent,
        streakLongest: user.streakLongest,
        lastActiveDate: user.lastActiveDate,
        todayStudyMinutes: 0,
      },
      lessonProgress: Object.fromEntries(
        progress.map((p) => [
          p.lesson.slug,
          {
            status: p.status as 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED',
            quizScore: p.quizScore ?? undefined,
            exercisePassed: p.exercisePassed,
            timeSpentSeconds: p.timeSpentSeconds,
            completedAt: p.completedAt?.toISOString(),
          },
        ]),
      ),
      completedMiniProjects: [],
      badges: [],
      flashcardReviews: {},
      notes: {},
      bookmarks: [],
      certificates: [],
    });
    return payload;
  });

  // === Admin RBAC Endpoints (REQ-010, REQ-069) ===
  app.get('/api/admin/analytics', async (request, reply) => {
    const user = await requireRole(request, reply, ['ADMIN', 'INSTRUCTOR']);
    if (!user) return;
    const [usersCount, pathsCount, lessonsCount, submissionsCount] = await Promise.all([
      prisma.user.count(),
      prisma.learningPath.count(),
      prisma.lesson.count(),
      prisma.exerciseSubmission.count(),
    ]);
    return {
      analytics: {
        usersCount,
        pathsCount,
        lessonsCount,
        submissionsCount,
        badgesAvailable: BADGE_CATALOG.length,
      },
    };
  });

  app.post('/api/admin/paths', async (request, reply) => {
    const user = await requireRole(request, reply, ['ADMIN', 'INSTRUCTOR']);
    if (!user) return;
    const schema = z.object({
      slug: z.string().min(2),
      titleEs: z.string().min(3),
      titleEn: z.string().min(3),
      descriptionEs: z.string().min(5),
      descriptionEn: z.string().min(5),
      level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
      estimatedHours: z.number().int().positive().default(6),
    });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    }
    const created = await prisma.learningPath.create({
      data: {
        id: `path-${parsed.data.slug}`,
        ...parsed.data,
        order: 99,
        icon: 'book-open',
      },
    });
    return reply.code(201).send({ path: created });
  });

  return app;
}

function sanitizeUser(user: {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
  plan: string;
  locale: string;
  theme: string;
  dailyGoalMinutes: number;
  xp: number;
  level: number;
  streakCurrent: number;
  streakLongest: number;
  onboardingCompleted: boolean;
}) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    plan: user.plan,
    locale: user.locale,
    theme: user.theme,
    dailyGoalMinutes: user.dailyGoalMinutes,
    xp: user.xp,
    level: user.level,
    rank: calculateRank(user.xp),
    streakCurrent: user.streakCurrent,
    streakLongest: user.streakLongest,
    onboardingCompleted: user.onboardingCompleted,
  };
}
