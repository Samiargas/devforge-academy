'use client';

import Link from 'next/link';
import { Award, Bookmark, Download, Flame, Target, Trophy, Zap } from 'lucide-react';
import {
  BADGE_CATALOG,
  SEED_LEARNING_PATHS,
  calculateRank,
  getLessonBySlug,
  type LocalCertificate,
} from '@devforge/shared';
import { useApp } from '@/lib/store';

function downloadCertificateSvg(cert: LocalCertificate) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="680" viewBox="0 0 1000 680">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#05070f"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="50%" stop-color="#a855f7"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="680" fill="url(#bg)"/>
  <rect x="28" y="28" width="944" height="624" rx="24" fill="none" stroke="url(#accent)" stroke-width="4"/>
  <text x="500" y="130" fill="#67e8f9" font-family="system-ui,sans-serif" font-size="22" font-weight="700" text-anchor="middle">DEVFORGE ACADEMY · CERTIFICADO VERIFICABLE</text>
  <text x="500" y="235" fill="#ffffff" font-family="system-ui,sans-serif" font-size="46" font-weight="800" text-anchor="middle">${cert.recipientName}</text>
  <text x="500" y="310" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="22" text-anchor="middle">Ha completado satisfactoriamente la ruta de aprendizaje</text>
  <text x="500" y="385" fill="#34d399" font-family="system-ui,sans-serif" font-size="34" font-weight="700" text-anchor="middle">${cert.pathTitle}</text>
  <text x="500" y="510" fill="#94a3b8" font-family="monospace" font-size="18" text-anchor="middle">Código de verificación: ${cert.verificationCode}</text>
  <text x="500" y="555" fill="#64748b" font-family="system-ui,sans-serif" font-size="16" text-anchor="middle">Emitido el ${new Date(cert.issuedAt).toLocaleDateString()}</text>
</svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `certificado-${cert.pathSlug}-${cert.verificationCode}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const { state, dict, issueCertificate } = useApp();
  const isEs = state.preferences.locale === 'es';
  const rank = calculateRank(state.stats.xp);
  const goalPct = Math.min(
    100,
    Math.round((state.stats.todayStudyMinutes / Math.max(1, state.preferences.dailyGoalMinutes)) * 100),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
        {isEs ? 'Telemetría Personal' : 'Personal Telemetry'}
      </p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
        {dict.nav.dashboard} · <span className="text-gradient-aurora">{state.preferences.displayName}</span>
      </h1>

      {/* Bento KPI Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{dict.gamification.level}</span>
            <Zap className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            Nv.{rank.level} · {isEs ? rank.titleEs : rank.titleEn}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
              style={{ width: `${rank.progressPercent}%` }}
            />
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-slate-500">
            {state.stats.xp} / {rank.nextLevelXp} XP
          </p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{dict.gamification.streak}</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {state.stats.streakCurrent} {dict.gamification.days}
          </p>
          <p className="mt-1.5 font-mono text-[11px] text-slate-500">
            {isEs ? 'Mejor racha:' : 'Best streak:'} {state.stats.streakLongest}
          </p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{dict.gamification.dailyGoal}</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {state.stats.todayStudyMinutes} / {state.preferences.dailyGoalMinutes} min
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{dict.gamification.badges}</span>
            <Trophy className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {state.badges.length} / {BADGE_CATALOG.length}
          </p>
          <p className="mt-1.5 font-mono text-[11px] text-slate-500">
            {Object.values(state.lessonProgress).filter((p) => p.status === 'COMPLETED').length}{' '}
            {isEs ? 'lecciones completadas' : 'lessons completed'}
          </p>
        </div>
      </div>

      {/* Mastery + Holographic Badges/Certificates */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Dominio por Ruta' : 'Mastery by Path'}
          </h2>
          <div className="mt-4 space-y-4">
            {SEED_LEARNING_PATHS.map((p) => {
              const slugs = p.modules.flatMap((m) => m.lessons.map((l) => l.slug));
              const done = slugs.filter((s) => state.lessonProgress[s]?.status === 'COMPLETED').length;
              const pct = slugs.length ? Math.round((done / slugs.length) * 100) : 0;
              return (
                <div key={p.slug}>
                  <div className="flex items-center justify-between text-xs">
                    <Link href={`/paths/${p.slug}`} className="font-bold hover:text-cyan-400">
                      {isEs ? p.titleEs : p.titleEn}
                    </Link>
                    <span className="font-mono text-slate-500">
                      {done}/{slugs.length} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {pct === 100 && !state.certificates.some((c) => c.pathSlug === p.slug) && (
                    <button
                      type="button"
                      onClick={() => issueCertificate(p.slug)}
                      className="mt-1.5 text-xs font-bold text-emerald-400 hover:underline"
                    >
                      {isEs ? '→ Emitir certificado de esta ruta' : '→ Claim certificate'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-panel rounded-3xl p-6">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {dict.gamification.badges} & {dict.gamification.certificates}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {BADGE_CATALOG.map((b) => {
              const unlocked = state.badges.includes(b.code);
              return (
                <div
                  key={b.code}
                  className={`rounded-2xl border p-3.5 text-xs transition ${
                    unlocked
                      ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/15 to-violet-500/10'
                      : 'border-slate-200/70 opacity-50 dark:border-white/10'
                  }`}
                >
                  <p className="font-bold text-slate-900 dark:text-white">
                    {unlocked ? '✦ ' : '○ '}
                    {isEs ? b.nameEs : b.nameEn}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {isEs ? b.descriptionEs : b.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/10">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
              <Award className="h-4 w-4 text-emerald-400" />
              {dict.gamification.certificates}
            </h3>
            {state.certificates.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                {isEs
                  ? 'Completa una ruta al 100% para desbloquear tu certificado descargable.'
                  : 'Complete any path 100% to unlock a downloadable certificate.'}
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {state.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-violet-500/15 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-emerald-400">{cert.pathTitle}</p>
                      <p className="font-mono text-[11px] text-slate-400">{cert.verificationCode}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadCertificateSvg(cert)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 hover:brightness-110"
                    >
                      <Download className="h-3.5 w-3.5" />
                      SVG
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {state.bookmarks.length > 0 && (
        <section className="glass-panel mt-6 rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Bookmark className="h-5 w-5 text-amber-400" />
            {isEs ? 'Marcadores Guardados' : 'Saved Bookmarks'}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {state.bookmarks.map((slug) => {
              const l = getLessonBySlug(slug);
              return (
                <Link
                  key={slug}
                  href={`/learn/${slug}`}
                  className="rounded-xl border border-slate-200/80 px-3.5 py-2 text-xs font-bold transition hover:border-cyan-400/60 dark:border-white/10"
                >
                  {l ? (isEs ? l.titleEs : l.titleEn) : slug}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
