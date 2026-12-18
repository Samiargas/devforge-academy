'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { useApp } from '@/lib/store';

export function OnboardingModal() {
  const { state, hydrated, updatePreferences } = useApp();
  const [goal, setGoal] = useState(state.preferences.dailyGoalMinutes);
  const [name, setName] = useState(
    state.preferences.displayName === 'Invitado' ? '' : state.preferences.displayName,
  );
  const router = useRouter();

  if (!hydrated || state.preferences.onboardingCompleted) return null;

  const isEs = state.preferences.locale === 'es';

  const finish = (goToPlacement: boolean) => {
    updatePreferences({
      onboardingCompleted: true,
      dailyGoalMinutes: goal,
      displayName: name.trim() || (isEs ? 'Estudiante' : 'Learner'),
    });
    if (goToPlacement) {
      router.push('/placement');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida a DevForge Academy"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="glass-panel relative w-full max-w-lg overflow-hidden rounded-3xl shadow-glow">
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-violet-500 to-emerald-400" />
        <div className="p-6 sm:p-7">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isEs ? 'Inicio guiado · Modo Invitado Activo' : 'Guided setup · Guest Mode Active'}
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isEs ? 'Bienvenido a ' : 'Welcome to '}
            <span className="text-gradient-aurora">DevForge Academy</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {isEs
              ? 'Personaliza tu meta diaria y tu nombre para los certificados. Tu progreso se guarda automáticamente.'
              : 'Set your daily goal and certificate name. Your progress saves automatically.'}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="onboarding-name"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {isEs ? '¿Cómo te gustaría aparecer en tus certificados?' : 'Name for certificates'}
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEs ? 'Ej. Alex Desarrollador' : 'e.g. Alex Developer'}
                className="mt-1.5 w-full rounded-2xl border border-slate-300/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-950/70 dark:text-white"
              />
            </div>

            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isEs ? 'Meta diaria de estudio' : 'Daily study goal'}
              </span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setGoal(mins)}
                    className={`rounded-2xl border py-2.5 text-xs font-bold transition ${
                      goal === mins
                        ? 'border-cyan-400/60 bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-glow'
                        : 'border-slate-200/80 text-slate-700 hover:border-cyan-400/40 dark:border-white/10 dark:text-slate-200'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => finish(true)}
              className="btn-aurora flex-1"
            >
              <Compass className="h-4 w-4" />
              {isEs ? 'Hacer test de nivelación' : 'Take placement test'}
            </button>
            <button
              type="button"
              onClick={() => finish(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-300/80 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {isEs ? 'Ir directo a las rutas' : 'Go straight to paths'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
