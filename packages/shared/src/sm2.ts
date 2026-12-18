import type { FlashcardState } from './schemas.js';

/**
 * SuperMemo SM-2 Spaced Repetition Algorithm (REQ-047)
 * quality: 0 (total blackout) to 5 (perfect recall)
 */
export function calculateSm2Review(
  previous: FlashcardState | undefined,
  quality: number,
  now: Date = new Date(),
): FlashcardState {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let repetitions = previous?.repetitions ?? 0;
  let intervalDays = previous?.intervalDays ?? 0;
  let easeFactor = previous?.easeFactor ?? 2.5;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt: nextDate.toISOString(),
    lastQuality: q,
  };
}

export function isFlashcardDue(state: FlashcardState | undefined, now: Date = new Date()): boolean {
  if (!state) return true;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
