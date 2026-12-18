import { describe, expect, it } from 'vitest';
import {
  SEED_LEARNING_PATHS,
  UserExportSchemaV1,
  calculateRank,
  calculateSm2Review,
  evaluatePlacementTest,
  evaluateUnlockedBadges,
  getAllLessons,
  getDictionary,
  updateStreak,
} from '../../packages/shared/src/index.js';

describe('SDD Shared Domain Engines (@devforge/shared)', () => {
  it('REQ-011..REQ-018: seeds all 7 learning paths with playable lessons', () => {
    expect(SEED_LEARNING_PATHS).toHaveLength(7);
    const lessons = getAllLessons();
    expect(lessons.length).toBeGreaterThanOrEqual(10);
    const pythonLesson = lessons.find((l) => l.exercise?.language === 'python');
    expect(pythonLesson).toBeDefined();
  });

  it('REQ-041..REQ-042: calculates developer level and rank deterministically from XP', () => {
    const r0 = calculateRank(0);
    expect(r0.level).toBe(1);
    expect(r0.titleEs).toBe('Aprendiz');

    const rHigh = calculateRank(1800);
    expect(rHigh.level).toBeGreaterThanOrEqual(6);
    expect(rHigh.progressPercent).toBeGreaterThanOrEqual(0);
    expect(rHigh.progressPercent).toBeLessThanOrEqual(100);
  });

  it('REQ-043: increments streak on consecutive day and resets after gap', () => {
    const day1 = updateStreak(0, 0, null, '2026-12-10');
    expect(day1.streakCurrent).toBe(1);

    const day2 = updateStreak(day1.streakCurrent, day1.streakLongest, day1.lastActiveDate, '2026-12-11');
    expect(day2.streakCurrent).toBe(2);
    expect(day2.streakLongest).toBe(2);

    const afterGap = updateStreak(day2.streakCurrent, day2.streakLongest, day2.lastActiveDate, '2026-12-15');
    expect(afterGap.streakCurrent).toBe(1);
    expect(afterGap.streakLongest).toBe(2);
  });

  it('REQ-044: unlocks badges when milestones are reached', () => {
    const unlocked = evaluateUnlockedBadges({
      existingBadges: [],
      completedLessonsCount: 2,
      passedExercisesCount: 3,
      usedLanguages: ['javascript', 'python'],
      streakCurrent: 3,
      flashcardsReviewedCount: 5,
      completedPathsCount: 1,
    });
    expect(unlocked).toContain('FIRST_LESSON');
    expect(unlocked).toContain('BUG_CRUSHER');
    expect(unlocked).toContain('POLYGLOT_JS_PY');
    expect(unlocked).toContain('STREAK_3');
    expect(unlocked).toContain('MEMORY_MASTER');
    expect(unlocked).toContain('PATH_GRADUATE');
  });

  it('REQ-047: computes SuperMemo SM-2 spaced repetition intervals', () => {
    const baseDate = new Date('2026-12-17T00:00:00Z');
    const r1 = calculateSm2Review(undefined, 4, baseDate);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = calculateSm2Review(r1, 5, baseDate);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const rFail = calculateSm2Review(r2, 1, baseDate);
    expect(rFail.repetitions).toBe(0);
    expect(rFail.intervalDays).toBe(1);
  });

  it('REQ-020: evaluates placement test and recommends path by score', () => {
    const beginner = evaluatePlacementTest([]);
    expect(beginner.level).toBe('BEGINNER');
    expect(beginner.recommendedPathSlug).toBe('fundamentals');

    const advanced = evaluatePlacementTest([
      { questionId: 'pt-1', answer: '8' },
      { questionId: 'pt-2', answer: 'while' },
      { questionId: 'pt-3', answer: 'undefined' },
      { questionId: 'pt-4', answer: '201 Created' },
      { questionId: 'pt-5', answer: 'git switch -c nueva' },
      { questionId: 'pt-6', answer: 'WHERE' },
      { questionId: 'pt-7', answer: 'Sincronizar efectos secundarios con sistemas externos' },
      { questionId: 'pt-8', answer: 'O(1)' },
      { questionId: 'pt-9', answer: 'Depender de abstracciones, no de implementaciones concretas' },
      { questionId: 'pt-10', answer: 'La especificación formal y criterios de aceptación verificables' },
    ]);
    expect(advanced.level).toBe('ADVANCED');
    expect(advanced.recommendedPathSlug).toBe('clean-architecture');
  });

  it('REQ-004, REQ-005, REQ-070: validates JSON export schema and bilingual dictionaries', () => {
    expect(getDictionary('es').nav.paths).toBe('Rutas');
    expect(getDictionary('en').nav.paths).toBe('Paths');

    const parsed = UserExportSchemaV1.safeParse({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences: { locale: 'es', theme: 'dark', dailyGoalMinutes: 30 },
      stats: { xp: 120, level: 2, streakCurrent: 1, streakLongest: 1, lastActiveDate: null },
    });
    expect(parsed.success).toBe(true);
  });
});
