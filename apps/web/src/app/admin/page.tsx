'use client';

import { useEffect, useState } from 'react';
import { PlusCircle, Shield } from 'lucide-react';
import { SEED_LEARNING_PATHS, getAllLessons } from '@devforge/shared';
import { useApp } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';

export default function AdminPage() {
  const { state, user } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [slug, setSlug] = useState('');
  const [titleEs, setTitleEs] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descEs, setDescEs] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<{
    usersCount: number;
    pathsCount: number;
    lessonsCount: number;
    submissionsCount: number;
  } | null>(null);

  useEffect(() => {
    void apiFetch<{ analytics: typeof analytics }>('/api/admin/analytics').then((res) => {
      if (res.ok && res.data?.analytics) setAnalytics(res.data.analytics);
    });
  }, [user]);

  const handleCreatePath = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/paths', {
      method: 'POST',
      body: JSON.stringify({
        slug,
        titleEs,
        titleEn: titleEn || titleEs,
        descriptionEs: descEs,
        descriptionEn: descEs,
        level: 'BEGINNER',
        estimatedHours: 8,
      }),
    });
    if (res.ok) {
      setStatusMsg('✓ Ruta creada en la base de datos.');
      setSlug('');
      setTitleEs('');
      setTitleEn('');
      setDescEs('');
    } else {
      setStatusMsg(`HTTP ${res.status}: ${res.error || 'Requiere iniciar sesión como ADMIN o INSTRUCTOR.'}`);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Shield className="h-8 w-8 text-brand-500" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Panel de Administración (RBAC)' : 'Admin Course Studio (RBAC)'}
          </h1>
          <p className="text-xs text-slate-500">
            {isEs
              ? 'Protegido por roles ADMIN/INSTRUCTOR en apps/api (usuario demo: admin@devforge.local / DevForge2026!).'
              : 'Protected by ADMIN/INSTRUCTOR roles in apps/api.'}
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{isEs ? 'Rutas' : 'Paths'}</p>
          <p className="mt-1 text-2xl font-extrabold">{analytics?.pathsCount ?? SEED_LEARNING_PATHS.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{isEs ? 'Lecciones' : 'Lessons'}</p>
          <p className="mt-1 text-2xl font-extrabold">{analytics?.lessonsCount ?? getAllLessons().length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{isEs ? 'Usuarios' : 'Users'}</p>
          <p className="mt-1 text-2xl font-extrabold">{analytics?.usersCount ?? '—'}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{isEs ? 'Envíos de código' : 'Submissions'}</p>
          <p className="mt-1 text-2xl font-extrabold">{analytics?.submissionsCount ?? '—'}</p>
        </div>
      </div>

      <form
        onSubmit={(e) => void handleCreatePath(e)}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="flex items-center gap-2 text-base font-bold">
          <PlusCircle className="h-4 w-4 text-brand-500" />
          {isEs ? 'Crear nueva ruta de aprendizaje' : 'Create new learning path'}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="slug (ej. devops)"
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            required
            value={titleEs}
            onChange={(e) => setTitleEs(e.target.value)}
            placeholder="Título (ES)"
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Title (EN)"
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
        </div>
        <textarea
          required
          rows={2}
          value={descEs}
          onChange={(e) => setDescEs(e.target.value)}
          placeholder="Descripción de la ruta..."
          className="w-full rounded-xl border border-slate-300 bg-transparent p-3 text-sm dark:border-slate-700"
        />
        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          {isEs ? 'Guardar ruta' : 'Save path'}
        </button>
        {statusMsg && <p className="text-xs font-semibold text-brand-500">{statusMsg}</p>}
      </form>
    </div>
  );
}
