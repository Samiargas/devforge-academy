'use client';

import { useState } from 'react';
import { Download, Settings, Upload } from 'lucide-react';
import { useApp } from '@/lib/store';

export default function SettingsPage() {
  const { state, setLocale, setTheme, updatePreferences, exportJsonData, importJsonData } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const json = exportJsonData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `program-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importJsonData(text);
    setImportFeedback(
      res.ok
        ? isEs
          ? '✓ Progreso restaurado exitosamente.'
          : '✓ Progress restored successfully.'
        : `✗ ${res.error}`,
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Settings className="h-7 w-7 text-brand-500" />
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {isEs ? 'Ajustes y Portabilidad de Datos' : 'Settings & Data Portability'}
        </h1>
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              {isEs ? 'Idioma' : 'Language'}
            </label>
            <select
              value={state.preferences.locale}
              onChange={(e) => setLocale(e.target.value as 'es' | 'en')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            >
              <option value="es" className="bg-slate-900">Español (Principal)</option>
              <option value="en" className="bg-slate-900">English</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              {isEs ? 'Tema Visual' : 'Theme'}
            </label>
            <select
              value={state.preferences.theme}
              onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            >
              <option value="dark" className="bg-slate-900">{isEs ? 'Oscuro (Predeterminado)' : 'Dark (Default)'}</option>
              <option value="light" className="bg-slate-900">{isEs ? 'Claro' : 'Light'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              {isEs ? 'Meta diaria (min)' : 'Daily goal (min)'}
            </label>
            <input
              type="number"
              min={5}
              max={240}
              value={state.preferences.dailyGoalMinutes}
              onChange={(e) => updatePreferences({ dailyGoalMinutes: Number(e.target.value) || 30 })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              {isEs ? 'Fuente lectura (px)' : 'Reader font (px)'}
            </label>
            <input
              type="number"
              min={13}
              max={24}
              value={state.preferences.readerFontSize}
              onChange={(e) => updatePreferences({ readerFontSize: Number(e.target.value) || 16 })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              {isEs ? 'Fuente editor (px)' : 'Editor font (px)'}
            </label>
            <input
              type="number"
              min={11}
              max={24}
              value={state.preferences.editorFontSize}
              onChange={(e) => updatePreferences({ editorFontSize: Number(e.target.value) || 14 })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {isEs ? 'Exportar / Importar Progreso en JSON (REQ-070)' : 'Export / Import Progress JSON'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {isEs
              ? 'Descarga un respaldo validado con Zod o restaura tu progreso en cualquier dispositivo.'
              : 'Download a Zod-validated backup or restore your progress on any device.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              <Download className="h-4 w-4" />
              {isEs ? 'Exportar JSON' : 'Export JSON'}
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
              <Upload className="h-4 w-4" />
              {isEs ? 'Importar JSON' : 'Import JSON'}
              <input type="file" accept="application/json" onChange={(e) => void handleFileImport(e)} className="hidden" />
            </label>
          </div>
          {importFeedback && <p className="mt-3 text-xs font-semibold text-brand-500">{importFeedback}</p>}
        </div>
      </div>
    </div>
  );
}
