export interface DeveloperRank {
  level: number;
  titleEs: string;
  titleEn: string;
  minXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface BadgeDefinition {
  code: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  icon: string;
}

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    code: 'FIRST_LESSON',
    nameEs: 'Primer Código',
    nameEn: 'First Code',
    descriptionEs: 'Completa tu primera lección en DevForge Academy.',
    descriptionEn: 'Complete your first lesson in DevForge Academy.',
    icon: 'rocket',
  },
  {
    code: 'BUG_CRUSHER',
    nameEs: 'Cazador de Bugs',
    nameEn: 'Bug Crusher',
    descriptionEs: 'Aprueba 3 ejercicios de código con pruebas unitarias.',
    descriptionEn: 'Pass 3 coding exercises with automated unit tests.',
    icon: 'bug',
  },
  {
    code: 'POLYGLOT_JS_PY',
    nameEs: 'Políglota JS + Python',
    nameEn: 'JS + Python Polyglot',
    descriptionEs: 'Completa retos tanto en JavaScript como en Python.',
    descriptionEn: 'Complete coding challenges in both JavaScript and Python.',
    icon: 'languages',
  },
  {
    code: 'STREAK_3',
    nameEs: 'Racha de 3 Días',
    nameEn: '3-Day Streak',
    descriptionEs: 'Estudia 3 días consecutivos.',
    descriptionEn: 'Study for 3 consecutive days.',
    icon: 'flame',
  },
  {
    code: 'MEMORY_MASTER',
    nameEs: 'Maestro SM-2',
    nameEn: 'SM-2 Master',
    descriptionEs: 'Repasa al menos 5 flashcards de estudio.',
    descriptionEn: 'Review at least 5 study flashcards.',
    icon: 'brain',
  },
  {
    code: 'PATH_GRADUATE',
    nameEs: 'Graduado de Ruta',
    nameEn: 'Path Graduate',
    descriptionEs: 'Completa al 100% una ruta de aprendizaje y obtén tu certificado.',
    descriptionEn: 'Complete 100% of a learning path and earn your certificate.',
    icon: 'award',
  },
];

const RANK_TIERS = [
  { minLevel: 1, titleEs: 'Aprendiz', titleEn: 'Apprentice' },
  { minLevel: 3, titleEs: 'Desarrollador Junior', titleEn: 'Junior Developer' },
  { minLevel: 6, titleEs: 'Desarrollador Mid', titleEn: 'Mid-Level Developer' },
  { minLevel: 10, titleEs: 'Desarrollador Senior', titleEn: 'Senior Developer' },
  { minLevel: 15, titleEs: 'Staff Engineer', titleEn: 'Staff Engineer' },
  { minLevel: 20, titleEs: 'Arquitecto de Software', titleEn: 'Software Architect' },
];

export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.floor(150 * Math.pow(level - 1, 1.45));
}

export function calculateRank(xp: number): DeveloperRank {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;
  while (xpForLevel(level + 1) <= safeXp && level < 50) {
    level += 1;
  }
  const currentMin = xpForLevel(level);
  const nextMin = xpForLevel(level + 1);
  const span = Math.max(1, nextMin - currentMin);
  const progressPercent = Math.min(100, Math.round(((safeXp - currentMin) / span) * 100));

  let tier = RANK_TIERS[0]!;
  for (const candidate of RANK_TIERS) {
    if (level >= candidate.minLevel) {
      tier = candidate;
    }
  }

  return {
    level,
    titleEs: tier.titleEs,
    titleEn: tier.titleEn,
    minXp: currentMin,
    nextLevelXp: nextMin,
    progressPercent,
  };
}

export function updateStreak(
  currentStreak: number,
  longestStreak: number,
  lastActiveDate: string | null,
  todayIsoDate: string,
): { streakCurrent: number; streakLongest: number; lastActiveDate: string } {
  if (!lastActiveDate) {
    return {
      streakCurrent: 1,
      streakLongest: Math.max(longestStreak, 1),
      lastActiveDate: todayIsoDate,
    };
  }
  if (lastActiveDate === todayIsoDate) {
    return {
      streakCurrent: Math.max(1, currentStreak),
      streakLongest: Math.max(longestStreak, currentStreak, 1),
      lastActiveDate: todayIsoDate,
    };
  }

  const prev = new Date(`${lastActiveDate}T00:00:00Z`).getTime();
  const curr = new Date(`${todayIsoDate}T00:00:00Z`).getTime();
  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    const next = currentStreak + 1;
    return {
      streakCurrent: next,
      streakLongest: Math.max(longestStreak, next),
      lastActiveDate: todayIsoDate,
    };
  }

  return {
    streakCurrent: 1,
    streakLongest: Math.max(longestStreak, 1),
    lastActiveDate: todayIsoDate,
  };
}

export function evaluateUnlockedBadges(input: {
  existingBadges: string[];
  completedLessonsCount: number;
  passedExercisesCount: number;
  usedLanguages: string[];
  streakCurrent: number;
  flashcardsReviewedCount: number;
  completedPathsCount: number;
}): string[] {
  const badges = new Set(input.existingBadges);
  if (input.completedLessonsCount >= 1) badges.add('FIRST_LESSON');
  if (input.passedExercisesCount >= 3) badges.add('BUG_CRUSHER');
  if (input.usedLanguages.includes('javascript') && input.usedLanguages.includes('python')) {
    badges.add('POLYGLOT_JS_PY');
  }
  if (input.streakCurrent >= 3) badges.add('STREAK_3');
  if (input.flashcardsReviewedCount >= 5) badges.add('MEMORY_MASTER');
  if (input.completedPathsCount >= 1) badges.add('PATH_GRADUATE');
  return Array.from(badges);
}

export function generateCertificateCode(seed?: string): string {
  const year = new Date().getUTCFullYear();
  const raw = seed ?? `${Date.now()}-${Math.random()}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  const suffix = hash.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `DF-${year}-${suffix}`;
}
