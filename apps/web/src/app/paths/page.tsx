'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { SEED_LEARNING_PATHS, type DifficultyLevel } from '@devforge/shared';
import { useApp } from '@/lib/store';

export default function PathsPage() {
  const { state, dict } = useApp();
  const [filter, setFilter] = useState<'ALL' | DifficultyLevel>('ALL');
  const isEs = state.preferences.locale === 'es';

  const visible = SEED_LEARNING_PATHS.filter((p) => filter === 'ALL' || p.level === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
            {isEs ? 'Catálogo SDD' : 'SDD Catalog'}
          </p>
          <h1 className="mt-1 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            {isEs ? 'Rutas de ' : 'Learning '}
            <span className="text-gradient-aurora">{isEs ? 'Aprendizaje' : 'Paths'}</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {isEs
              ? 'Acceso libre a todos los módulos: practica en orden o salta directo a lo que necesitas.'
              : 'Open access to every module: follow the sequence or jump straight to what you need.'}
          </p>
        </div>

        <div className="glass-panel flex flex-wrap gap-1.5 rounded-2xl p-1.5">
          {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setFilter(lvl)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                filter === lvl
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/5'
              }`}
            >
              {lvl === 'ALL' ? (isEs ? 'Todas' : 'All') : dict.levels[lvl]}
            </button>
          ))}
        </div>
      </div>

      {state.preferences.recommendedPathSlug && (
        <div className="glass-panel mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-cyan-400/40 p-4 text-sm">
          <span className="flex items-center gap-2 font-semibold text-cyan-700 dark:text-cyan-300">
            <Sparkles className="h-4 w-4" />
            {isEs
              ? `Ruta recomendada según tu test de nivelación: ${state.preferences.recommendedPathSlug}`
              : `Recommended path from your placement test: ${state.preferences.recommendedPathSlug}`}
          </span>
          <Link href={`/paths/${state.preferences.recommendedPathSlug}`} className="btn-aurora py-2 text-xs">
            {isEs ? 'Abrir ruta' : 'Open path'}
          </Link>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {visible.map((path) => {
          const slugs = path.modules.flatMap((m) => m.lessons.map((l) => l.slug));
          const done = slugs.filter((s) => state.lessonProgress[s]?.status === 'COMPLETED').length;
          const pct = slugs.length ? Math.round((done / slugs.length) * 100) : 0;

          return (
            <Link key={path.slug} href={`/paths/${path.slug}`} className="bento-card group p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-violet-600 dark:text-cyan-300">
                  {dict.levels[path.level]}
                </span>
                <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {path.estimatedHours}h
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {slugs.length}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-400" />
                </div>
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-cyan-300">
                {isEs ? path.titleEs : path.titleEn}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {isEs ? path.descriptionEs : path.descriptionEn}
              </p>

              <div className="mt-6">
                <div className="mb-1.5 flex justify-between font-mono text-xs text-slate-500">
                  <span>
                    {done}/{slugs.length} {isEs ? 'completadas' : 'completed'}
                  </span>
                  <span className="font-bold text-cyan-500">{pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
