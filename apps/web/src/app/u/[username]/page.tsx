'use client';

import { useParams } from 'next/navigation';
import { Award, Flame, User, Zap } from 'lucide-react';
import { BADGE_CATALOG, calculateRank } from '@devforge/shared';
import { useApp } from '@/lib/store';

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const { state } = useApp();
  const isEs = state.preferences.locale === 'es';
  const isSelf = params.username === 'tu' || params.username === state.preferences.displayName;
  const xp = isSelf ? state.stats.xp : 1620;
  const rank = calculateRank(xp);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <User className="h-8 w-8" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              @{params.username}
            </h1>
            <p className="text-sm text-brand-500">
              Nv.{rank.level} · {isEs ? rank.titleEs : rank.titleEn}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Zap className="mx-auto h-5 w-5 text-amber-500" />
            <p className="mt-1 text-xl font-extrabold">{xp}</p>
            <p className="text-xs text-slate-500">XP</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Flame className="mx-auto h-5 w-5 text-orange-500" />
            <p className="mt-1 text-xl font-extrabold">{isSelf ? state.stats.streakCurrent : 8}</p>
            <p className="text-xs text-slate-500">{isEs ? 'Racha' : 'Streak'}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <Award className="mx-auto h-5 w-5 text-emerald-500" />
            <p className="mt-1 text-xl font-extrabold">{isSelf ? state.certificates.length : 1}</p>
            <p className="text-xs text-slate-500">{isEs ? 'Certificados' : 'Certificates'}</p>
          </div>
        </div>

        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">
          {isEs ? 'Insignias' : 'Badges'}
        </h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {BADGE_CATALOG.slice(0, 4).map((b) => (
            <span
              key={b.code}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold dark:border-slate-700"
            >
              ★ {isEs ? b.nameEs : b.nameEn}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
