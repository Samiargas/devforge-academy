import { PrismaClient } from '@prisma/client';
import { BADGE_CATALOG, SEED_LEARNING_PATHS } from '@devforge/shared';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  console.log('Seeding Program-Academy database from SDD curriculum...');

  for (const badge of BADGE_CATALOG) {
    await prisma.badge.upsert({
      where: { code: badge.code },
      update: {
        nameEs: badge.nameEs,
        nameEn: badge.nameEn,
        descriptionEs: badge.descriptionEs,
        descriptionEn: badge.descriptionEn,
        icon: badge.icon,
      },
      create: badge,
    });
  }

  for (const path of SEED_LEARNING_PATHS) {
    await prisma.learningPath.upsert({
      where: { slug: path.slug },
      update: {
        titleEs: path.titleEs,
        titleEn: path.titleEn,
        descriptionEs: path.descriptionEs,
        descriptionEn: path.descriptionEn,
        level: path.level,
        order: path.order,
        icon: path.icon,
        estimatedHours: path.estimatedHours,
        isPremium: path.isPremium,
      },
      create: {
        id: path.id,
        slug: path.slug,
        titleEs: path.titleEs,
        titleEn: path.titleEn,
        descriptionEs: path.descriptionEs,
        descriptionEn: path.descriptionEn,
        level: path.level,
        order: path.order,
        icon: path.icon,
        estimatedHours: path.estimatedHours,
        isPremium: path.isPremium,
      },
    });

    for (const mod of path.modules) {
      await prisma.module.upsert({
        where: { id: mod.id },
        update: {
          titleEs: mod.titleEs,
          titleEn: mod.titleEn,
          descriptionEs: mod.descriptionEs,
          descriptionEn: mod.descriptionEn,
          order: mod.order,
          miniProjectJson: mod.miniProject ? JSON.stringify(mod.miniProject) : null,
        },
        create: {
          id: mod.id,
          pathId: path.id,
          slug: mod.slug,
          titleEs: mod.titleEs,
          titleEn: mod.titleEn,
          descriptionEs: mod.descriptionEs,
          descriptionEn: mod.descriptionEn,
          order: mod.order,
          miniProjectJson: mod.miniProject ? JSON.stringify(mod.miniProject) : null,
        },
      });

      for (const lesson of mod.lessons) {
        await prisma.lesson.upsert({
          where: { slug: lesson.slug },
          update: {
            titleEs: lesson.titleEs,
            titleEn: lesson.titleEn,
            summaryEs: lesson.summaryEs,
            summaryEn: lesson.summaryEn,
            bodyEs: lesson.bodyEs,
            bodyEn: lesson.bodyEn,
            videoUrl: lesson.videoUrl ?? null,
            order: lesson.order,
            xpReward: lesson.xpReward,
            estimatedMinutes: lesson.estimatedMinutes,
            quizJson: JSON.stringify(lesson.quiz),
            exerciseJson: lesson.exercise ? JSON.stringify(lesson.exercise) : null,
            flashcardsJson: JSON.stringify(lesson.flashcards),
          },
          create: {
            id: lesson.id,
            moduleId: mod.id,
            slug: lesson.slug,
            titleEs: lesson.titleEs,
            titleEn: lesson.titleEn,
            summaryEs: lesson.summaryEs,
            summaryEn: lesson.summaryEn,
            bodyEs: lesson.bodyEs,
            bodyEn: lesson.bodyEn,
            videoUrl: lesson.videoUrl ?? null,
            order: lesson.order,
            xpReward: lesson.xpReward,
            estimatedMinutes: lesson.estimatedMinutes,
            quizJson: JSON.stringify(lesson.quiz),
            exerciseJson: lesson.exercise ? JSON.stringify(lesson.exercise) : null,
            flashcardsJson: JSON.stringify(lesson.flashcards),
          },
        });
      }
    }
  }

  // Demo users for leaderboard and RBAC testing
  const demoUsers = [
    {
      email: 'admin@devforge.local',
      username: 'admin',
      displayName: 'Admin Program-Academy',
      role: 'ADMIN',
      xp: 2450,
      level: 7,
      streakCurrent: 12,
      streakLongest: 18,
    },
    {
      email: 'sofia@devforge.local',
      username: 'sofia_dev',
      displayName: 'Sofía Martínez',
      role: 'STUDENT',
      xp: 1620,
      level: 5,
      streakCurrent: 8,
      streakLongest: 14,
    },
    {
      email: 'mateo@devforge.local',
      username: 'mateo_code',
      displayName: 'Mateo Rojas',
      role: 'STUDENT',
      xp: 980,
      level: 4,
      streakCurrent: 5,
      streakLongest: 9,
    },
  ];

  for (const u of demoUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        ...u,
        passwordHash: hashPassword('DevForge2026!'),
        onboardingCompleted: true,
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
