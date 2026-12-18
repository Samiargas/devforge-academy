'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Layout,
  Play,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { SEED_LEARNING_PATHS } from '@devforge/shared';
import { useApp } from '@/lib/store';

const PATH_STYLES: Record<string, { icon: React.ComponentType<{ className?: string }>; accent: string; bar: string }> = {
  fundamentals: { icon: Terminal, accent: 'from-cyan-500/20 to-blue-500/20 text-cyan-400', bar: 'from-cyan-400 to-blue-500' },
  frontend: { icon: Layout, accent: 'from-violet-500/20 to-fuchsia-500/20 text-violet-400', bar: 'from-violet-400 to-fuchsia-500' },
  backend: { icon: Server, accent: 'from-emerald-500/20 to-teal-500/20 text-emerald-400', bar: 'from-emerald-400 to-teal-500' },
  algorithms: { icon: Cpu, accent: 'from-amber-500/20 to-orange-500/20 text-amber-400', bar: 'from-amber-400 to-orange-500' },
  git: { icon: GitBranch, accent: 'from-rose-500/20 to-pink-500/20 text-rose-400', bar: 'from-rose-400 to-pink-500' },
  databases: { icon: Database, accent: 'from-sky-500/20 to-indigo-500/20 text-sky-400', bar: 'from-sky-400 to-indigo-500' },
  'clean-architecture': { icon: ShieldCheck, accent: 'from-indigo-500/20 to-cyan-500/20 text-indigo-400', bar: 'from-indigo-400 to-cyan-400' },
};

export default function HomePage() {
  const { state, dict } = useApp();
  const isEs = state.preferences.locale === 'es';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      {/* HERO: Editorial Typography + Live IDE Showcase */}
      <section className="glass-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-to-br from-cyan-500/25 via-violet-500/25 to-transparent blur-3xl"
        />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {dict.hero.badge}
            </div>

            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              {isEs ? (
                <>
                  Domina el software{' '}
                  <span className="text-gradient-aurora">escribiendo código real</span>
                </>
              ) : (
                <>
                  Master software{' '}
                  <span className="text-gradient-aurora">by shipping real code</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/learn/variables-y-tipos" className="btn-aurora">
                <Play className="h-4 w-4 fill-current" />
                {dict.hero.startFree}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/placement"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/80 bg-white/70 px-5 py-3 text-sm font-bold text-slate-800 backdrop-blur transition hover:border-cyan-400/60 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-cyan-400" />
                {dict.hero.takePlacement}
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {dict.hero.guestNote}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-600 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                JS · TS · Python WASM · Gemini AI
              </span>
            </div>
          </div>

          {/* Interactive-Look IDE Preview Card */}
          <div className="lg:col-span-5">
            <div className="ide-shell animate-float-slow relative">
              <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                  <span className="ml-2 rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                    two-sum.ts
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  SANDBOX 3ms
                </span>
              </div>

              <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                <code>
                  <span className="text-violet-400">function</span>{' '}
                  <span className="text-cyan-300">twoSum</span>(nums, target) {'{\n'}
                  {'  '}
                  <span className="text-violet-400">const</span> seen ={' '}
                  <span className="text-violet-400">new</span>{' '}
                  <span className="text-amber-300">Map</span>();{'\n'}
                  {'  '}
                  <span className="text-violet-400">for</span> (
                  <span className="text-violet-400">let</span> i = 0; i &lt; nums.length; i++) {'{\n'}
                  {'    '}
                  <span className="text-violet-400">const</span> diff = target - nums[i];{'\n'}
                  {'    '}
                  <span className="text-violet-400">if</span> (seen.has(diff)){' '}
                  <span className="text-violet-400">return</span> [seen.get(diff), i];{'\n'}
                  {'    '}seen.set(nums[i], i);{'\n'}
                  {'  }'}{'\n'}
                  {'}'}
                </code>
              </pre>

              <div className="border-t border-white/10 bg-slate-950/90 px-4 py-3 font-mono text-[11px]">
                <div className="flex items-center justify-between text-emerald-400">
                  <span>✓ Test 1: [2,7,11,15], 9 → [0, 1]</span>
                  <span className="text-slate-500">1ms</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-emerald-400">
                  <span>✓ Test 2: [3,2,4], 6 → [1, 2]</span>
                  <span className="text-slate-500">1ms</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-3 py-1.5 text-emerald-300">
                  <span className="flex items-center gap-1.5 font-sans font-bold">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    +150 XP · O(n) Verified
                  </span>
                  <span className="text-[10px] text-cyan-300">SDD PASS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC BENTO GRID: Core Capabilities */}
      <section className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="bento-card p-6 md:col-span-7">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400">
              <Terminal className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[10px] font-bold text-cyan-500 dark:text-cyan-300">
              WEB WORKERS + PYODIDE WASM
            </span>
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Sandbox Seguro en el Navegador' : 'Isolated Browser Sandbox'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isEs
              ? 'Escribe JavaScript, TypeScript y Python real con pruebas unitarias instantáneas y corte automático a los 3 segundos ante bucles infinitos.'
              : 'Run real JavaScript, TypeScript, and Python with instant unit tests and automatic 3s infinite-loop termination.'}
          </p>
        </div>

        <div className="bento-card p-6 md:col-span-5">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-400">
              <Bot className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 font-mono text-[10px] font-bold text-violet-500 dark:text-violet-300">
              GEMINI + FALLBACK
            </span>
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Tutor IA Socrático' : 'Socratic AI Tutor'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isEs
              ? 'Explica errores, ofrece pistas progresivas y simula entrevistas técnicas con degradación elegante si no hay API key.'
              : 'Explains errors, offers guided hints, and runs mock technical interviews with graceful offline fallback.'}
          </p>
        </div>

        <div className="bento-card p-6 md:col-span-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400">
            <Brain className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Repaso Espaciado SM-2' : 'SM-2 Spaced Repetition'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isEs
              ? 'Flashcards científicas que reaparecen justo antes de olvidar cada concepto, sumando XP y racha diaria.'
              : 'Science-backed flashcards scheduled right before forgetting, powering your daily streak and XP.'}
          </p>
        </div>

        <div className="bento-card p-6 md:col-span-7">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-bold text-emerald-500 dark:text-emerald-300">
              100% SDD TRACED
            </span>
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'De Cero a Arquitectura Profesional' : 'From Zero to Production Architecture'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isEs
              ? '7 rutas de acceso libre, certificados verificables descargables, modo offline PWA y portabilidad completa de tu progreso en JSON.'
              : '7 open-access paths, verifiable downloadable certificates, offline PWA support, and full JSON portability.'}
          </p>
        </div>
      </section>

      {/* 7 LEARNING PATHS */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              {isEs ? 'Currículo Interactivo' : 'Interactive Curriculum'}
            </p>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {isEs ? '7 Rutas de Acceso Libre' : '7 Open-Access Paths'}
            </h2>
          </div>
          <Link
            href="/paths"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-cyan-400/60 dark:border-white/10 dark:text-slate-200"
          >
            {isEs ? 'Ver catálogo completo' : 'Full catalog'}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SEED_LEARNING_PATHS.map((path) => {
            const lessonSlugs = path.modules.flatMap((m) => m.lessons.map((l) => l.slug));
            const doneCount = lessonSlugs.filter(
              (s) => state.lessonProgress[s]?.status === 'COMPLETED',
            ).length;
            const pct = lessonSlugs.length ? Math.round((doneCount / lessonSlugs.length) * 100) : 0;
            const style = PATH_STYLES[path.slug] ?? PATH_STYLES.fundamentals!;
            const Icon = style.icon;

            return (
              <Link key={path.slug} href={`/paths/${path.slug}`} className="bento-card group flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${style.accent}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-slate-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:border-white/10 dark:text-slate-300">
                        {dict.levels[path.level]}
                      </span>
                      <span className="font-mono text-xs text-slate-500">{path.estimatedHours}h</span>
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900 transition group-hover:text-violet-600 dark:text-white dark:group-hover:text-cyan-300">
                    {isEs ? path.titleEs : path.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {isEs ? path.descriptionEs : path.descriptionEn}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
                    <span>
                      {doneCount}/{lessonSlugs.length} {isEs ? 'lecciones' : 'lessons'}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-white">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${style.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BOTTOM BANNER */}
      <section className="glass-panel mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 text-amber-400">
            <Award className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {isEs ? 'Certificados verificables al completar cada ruta' : 'Verifiable certificates for every completed path'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEs
                ? 'Sigue tu progreso en tiempo real, desbloquea insignias y comparte tu perfil público.'
                : 'Track live telemetry, unlock badges, and share your public developer profile.'}
            </p>
          </div>
        </div>
        <Link href="/dashboard" className="btn-aurora">
          <BookOpen className="h-4 w-4" />
          {dict.nav.dashboard}
        </Link>
      </section>
    </div>
  );
}
