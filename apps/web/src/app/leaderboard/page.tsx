'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, Trophy, Zap } from 'lucide-react';
import { useApp } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';

interface Entry {
  username: string;
  displayName: string;
  xp: number;
  level: number;
  streakCurrent: number;
}

const FALLBACK_BOARD: Entry[] = [
  { username: 'admin', displayName: 'Admin Program-Academy', xp: 2450, level: 7, streakCurrent: 12 },
  { username: 'sofia_dev', displayName: 'Sofía Martínez', xp: 1620, level: 5, streakCurrent: 8 },
  { username: 'mateo_code', displayName: 'Mateo Rojas', xp: 980, level: 4, streakCurrent: 5 },
];

export default function LeaderboardPage() {
  const { state } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [entries, setEntries] = useState<Entry[]>(FALLBACK_BOARD);

  useEffect(() => {
    void apiFetch<{ leaderboard: Entry[] }>('/api/leaderboard').then((res) => {
      if (res.ok && res.data?.leaderboard?.length) {
        setEntries(res.data.leaderboard);
      }
    });
  }, []);

  const combined = [
    ...entries,
    {
      username: 'tu',
      displayName: `${state.preferences.displayName} (${isEs ? 'Tú' : 'You'})`,
      xp: state.stats.xp,
      level: state.stats.level,
      streakCurrent: state.stats.streakCurrent,
    },
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Trophy className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Tabla de Clasificación' : 'Community Leaderboard'}
          </h1>
          <p className="text-xs text-slate-500">
            {isEs ? 'Compite sanamente acumulando XP y manteniendo tu racha diaria.' : 'Earn XP and keep your daily streak alive.'}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {combined.map((row, idx) => (
          <div
            key={`${row.username}-${idx}`}
            className="flex items-center justify-between border-b border-slate-200 px-5 py-4 last:border-b-0 dark:border-slate-800"
          >
            <div className="flex items-center gap-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold dark:bg-slate-800">
                #{idx + 1}
              </span>
              <div>
                <Link
                  href={`/u/${row.username}`}
                  className="font-bold text-slate-900 hover:text-brand-500 dark:text-white"
                >
                  {row.displayName}
                </Link>
                <p className="text-xs text-slate-500">
                  @{row.username} · Nv.{row.level}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm font-bold">
              <span className="flex items-center gap-1 text-orange-500">
                <Flame className="h-4 w-4" />
                {row.streakCurrent}
              </span>
              <span className="flex items-center gap-1 text-amber-500">
                <Zap className="h-4 w-4" />
                {row.xp} XP
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
