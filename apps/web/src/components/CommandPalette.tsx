'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Brain, Compass, Search, Terminal, X } from 'lucide-react';
import { SEED_LEARNING_PATHS, getAllLessons } from '@devforge/shared';
import { useApp } from '@/lib/store';

export function CommandPalette() {
  const { commandOpen, setCommandOpen, state } = useApp();
  const [query, setQuery] = useState('');
  const router = useRouter();
  const isEs = state.preferences.locale === 'es';

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCommandOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [
      ...SEED_LEARNING_PATHS.map((p) => ({
        id: `path-${p.slug}`,
        type: isEs ? 'Ruta' : 'Path',
        title: isEs ? p.titleEs : p.titleEn,
        subtitle: isEs ? p.descriptionEs : p.descriptionEn,
        href: `/paths/${p.slug}`,
        icon: Compass,
      })),
      ...getAllLessons().map((l) => ({
        id: `lesson-${l.slug}`,
        type: isEs ? 'Lección' : 'Lesson',
        title: isEs ? l.titleEs : l.titleEn,
        subtitle: isEs ? l.summaryEs : l.summaryEn,
        href: `/learn/${l.slug}`,
        icon: BookOpen,
      })),
      {
        id: 'act-placement',
        type: isEs ? 'Herramienta' : 'Tool',
        title: isEs ? 'Test de nivelación inicial' : 'Initial placement test',
        subtitle: isEs ? 'Diagnostica tu nivel en 10 preguntas' : 'Diagnose your level in 10 questions',
        href: '/placement',
        icon: Terminal,
      },
      {
        id: 'act-flashcards',
        type: isEs ? 'Herramienta' : 'Tool',
        title: isEs ? 'Repaso Espaciado SM-2' : 'SM-2 Spaced Repetition',
        subtitle: isEs ? 'Refuerza conceptos clave con tarjetas' : 'Review key concepts with flashcards',
        href: '/flashcards',
        icon: Brain,
      },
    ];

    if (!q) return all.slice(0, 10);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [query, isEs]);

  if (!commandOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paleta de comandos global"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 px-4 pt-20 backdrop-blur-md"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="glass-panel relative w-full max-w-xl overflow-hidden rounded-3xl shadow-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-violet-500 to-emerald-400" />
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-white/10">
          <Search className="h-5 w-5 text-cyan-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEs
                ? 'Buscar lecciones, rutas, Python, SQL, SDD...'
                : 'Search lessons, paths, Python, SQL, SDD...'
            }
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="Cerrar búsqueda"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              {isEs ? 'Sin resultados para tu búsqueda.' : 'No matching results.'}
            </p>
          ) : (
            items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    setQuery('');
                    router.push(item.href);
                  }}
                  className="group flex w-full items-start gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:bg-violet-500/10 dark:hover:bg-white/5"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-cyan-500 dark:text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-cyan-300">
                        {item.title}
                      </span>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {item.type}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
