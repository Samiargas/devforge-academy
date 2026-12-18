'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import {
  PLACEMENT_QUESTIONS,
  evaluatePlacementTest,
  type PlacementEvaluation,
} from '@devforge/shared';
import { useApp } from '@/lib/store';

export default function PlacementPage() {
  const { state, dict, updatePreferences } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PlacementEvaluation | null>(null);

  const handleSubmit = () => {
    const formatted = Object.entries(answers).map(([questionId, answer]) => ({
      questionId,
      answer,
    }));
    const evaluation = evaluatePlacementTest(formatted);
    setResult(evaluation);
    updatePreferences({
      onboardingCompleted: true,
      recommendedPathSlug: evaluation.recommendedPathSlug,
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600/15 text-brand-500">
          <Compass className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Test de Nivelación Inicial' : 'Initial Placement Test'}
          </h1>
          <p className="text-sm text-slate-500">
            {isEs
              ? '10 preguntas rápidas para recomendarte el mejor punto de partida.'
              : '10 quick questions to recommend your optimal starting point.'}
          </p>
        </div>
      </div>

      {result ? (
        <div className="rounded-3xl border border-emerald-500/40 bg-white p-8 text-center dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            {isEs ? 'Nivel recomendado:' : 'Recommended level:'} {dict.levels[result.level]}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isEs
              ? `Acertaste ${result.score} de ${result.total} preguntas. Todas las rutas siguen abiertas para ti.`
              : `You scored ${result.score} out of ${result.total}. All paths remain freely accessible.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/learn/${result.recommendedLessonSlug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              {isEs ? 'Empezar lección recomendada' : 'Start recommended lesson'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/paths"
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold dark:border-slate-700"
            >
              {isEs ? 'Explorar todas las rutas' : 'Browse all paths'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {PLACEMENT_QUESTIONS.map((q, idx) => {
            const opts = isEs ? q.optionsEs : q.optionsEn;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {isEs ? q.promptEs : q.promptEn}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {opts.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        answers[q.id] === opt
                          ? 'border-brand-500 bg-brand-600/15 font-bold text-brand-500'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-2xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700"
          >
            {isEs ? 'Calcular mi nivel y ruta recomendada' : 'Calculate my level & recommended path'}
          </button>
        </div>
      )}
    </div>
  );
}
