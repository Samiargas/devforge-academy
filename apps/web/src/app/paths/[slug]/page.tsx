'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Award, CheckCircle2, Circle, Code2, Play } from 'lucide-react';
import { getPathBySlug } from '@devforge/shared';
import { useApp } from '@/lib/store';

export default function PathDetailPage() {
  const params = useParams<{ slug: string }>();
  const path = getPathBySlug(params.slug);
  const { state, dict, issueCertificate } = useApp();
  const isEs = state.preferences.locale === 'es';

  if (!path) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">{isEs ? 'Ruta no encontrada' : 'Path not found'}</h1>
        <Link href="/paths" className="mt-4 inline-block text-sm text-brand-500 hover:underline">
          {isEs ? 'Volver a rutas' : 'Back to paths'}
        </Link>
      </div>
    );
  }

  const allLessonSlugs = path.modules.flatMap((m) => m.lessons.map((l) => l.slug));
  const completedCount = allLessonSlugs.filter(
    (s) => state.lessonProgress[s]?.status === 'COMPLETED',
  ).length;
  const pathFinished = allLessonSlugs.length > 0 && completedCount === allLessonSlugs.length;
  const existingCert = state.certificates.find((c) => c.pathSlug === path.slug);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
        <span className="rounded-full bg-brand-600/15 px-3 py-1 text-xs font-bold text-brand-500">
          {dict.levels[path.level]} · {path.estimatedHours}h
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
          {isEs ? path.titleEs : path.titleEn}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {isEs ? path.descriptionEs : path.descriptionEn}
        </p>

        {pathFinished && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-500">
              <Award className="h-5 w-5" />
              {existingCert
                ? `${isEs ? 'Certificado emitido:' : 'Certificate issued:'} ${existingCert.verificationCode}`
                : isEs
                  ? '¡Completaste el 100% de esta ruta! Ya puedes emitir tu certificado.'
                  : 'You completed 100% of this path! Claim your certificate now.'}
            </div>
            {existingCert ? (
              <Link
                href="/dashboard"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                {dict.gamification.downloadCertificate}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => issueCertificate(path.slug)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {isEs ? 'Emitir Certificado' : 'Issue Certificate'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 space-y-6">
        {path.modules.map((mod) => (
          <section
            key={mod.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {mod.order}. {isEs ? mod.titleEs : mod.titleEn}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {isEs ? mod.descriptionEs : mod.descriptionEn}
            </p>

            <div className="mt-4 space-y-2.5">
              {mod.lessons.map((lesson) => {
                const done = state.lessonProgress[lesson.slug]?.status === 'COMPLETED';
                return (
                  <Link
                    key={lesson.id}
                    href={`/learn/${lesson.slug}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-500 dark:border-slate-800"
                  >
                    <div className="flex items-start gap-3">
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 text-slate-400" />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {isEs ? lesson.titleEs : lesson.titleEn}
                        </p>
                        <p className="text-xs text-slate-500">
                          {isEs ? lesson.summaryEs : lesson.summaryEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      {lesson.exercise && (
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          <Code2 className="h-3 w-3" />
                          {lesson.exercise.language}
                        </span>
                      )}
                      <span className="font-semibold text-amber-500">+{lesson.xpReward} XP</span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1 font-semibold text-white">
                        <Play className="h-3 w-3" />
                        {isEs ? 'Abrir' : 'Open'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
