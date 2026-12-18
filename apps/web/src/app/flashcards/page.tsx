'use client';

import { useState } from 'react';
import { Brain, CheckCircle2, RotateCw } from 'lucide-react';
import { getAllFlashcards, isFlashcardDue } from '@devforge/shared';
import { useApp } from '@/lib/store';

export default function FlashcardsPage() {
  const { state, reviewFlashcard } = useApp();
  const isEs = state.preferences.locale === 'es';
  const allCards = getAllFlashcards();
  const dueCards = allCards.filter((c) => isFlashcardDue(state.flashcardReviews[c.id]));
  const [flipped, setFlipped] = useState(false);

  const current = dueCards[0];

  const handleGrade = (quality: number) => {
    if (!current) return;
    reviewFlashcard(current.id, quality);
    setFlipped(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Brain className="h-7 w-7 text-brand-500" />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {isEs ? 'Repaso Espaciado (SM-2)' : 'Spaced Repetition (SM-2)'}
            </h1>
            <p className="text-xs text-slate-500">
              {isEs
                ? `Pendientes hoy: ${dueCards.length} de ${allCards.length} tarjetas`
                : `Due today: ${dueCards.length} of ${allCards.length} cards`}
            </p>
          </div>
        </div>
      </div>

      {!current ? (
        <div className="rounded-3xl border border-emerald-500/30 bg-white p-10 text-center dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-xl font-bold">
            {isEs ? '¡Al día con tu repaso SM-2!' : 'All caught up with SM-2!'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isEs
              ? 'Tus próximas tarjetas aparecerán automáticamente en su intervalo óptimo.'
              : 'Your next cards will surface automatically at their optimal interval.'}
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="rounded-full bg-brand-600/15 px-3 py-1 text-xs font-bold text-brand-500">
            {current.lessonSlug}
          </span>
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            {isEs ? current.frontEs : current.frontEn}
          </h2>

          {flipped ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-slate-800 dark:text-slate-100">
                {isEs ? current.backEs : current.backEn}
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  {isEs ? '¿Qué tan bien lo recordaste? (Algoritmo SM-2)' : 'How well did you recall it? (SM-2)'}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { q: 1, label: isEs ? 'Olvidé' : 'Forgot', cls: 'bg-rose-600' },
                    { q: 3, label: isEs ? 'Difícil' : 'Hard', cls: 'bg-amber-600' },
                    { q: 4, label: isEs ? 'Bien' : 'Good', cls: 'bg-brand-600' },
                    { q: 5, label: isEs ? 'Fácil' : 'Easy', cls: 'bg-emerald-600' },
                  ].map((btn) => (
                    <button
                      key={btn.q}
                      type="button"
                      onClick={() => handleGrade(btn.q)}
                      className={`rounded-xl py-2.5 text-xs font-bold text-white transition hover:opacity-90 ${btn.cls}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              <RotateCw className="h-4 w-4" />
              {isEs ? 'Mostrar respuesta' : 'Reveal answer'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
