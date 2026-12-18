'use client';

import { useState } from 'react';
import { LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';

export default function AuthPage() {
  const { state, user, refreshAuthUser, logout, pushNotification } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const body =
      mode === 'register'
        ? { email, username, displayName, password }
        : { email, password };

    const res = await apiFetch<{ user: unknown }>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      setFeedback(res.error || 'Error de autenticación (verifica que apps/api esté encendido).');
      return;
    }

    // Sync guest progress seamlessly into newly authenticated account
    await apiFetch('/api/auth/sync-guest', {
      method: 'POST',
      body: JSON.stringify(state),
    });
    await refreshAuthUser();
    pushNotification('Cuenta sincronizada', 'Tu progreso local quedó respaldado en tu cuenta.');
    setFeedback(isEs ? '¡Sesión iniciada y progreso sincronizado!' : 'Signed in and synced!');
  };

  const handleOAuth = async (provider: 'google' | 'github') => {
    const res = await apiFetch<{ authUrl?: string; message?: string }>(
      `/api/auth/oauth/${provider}`,
    );
    if (res.ok && res.data?.authUrl) {
      window.location.href = res.data.authUrl;
    } else {
      setFeedback(
        res.data?.message ||
          res.error ||
          `Configura ${provider.toUpperCase()}_CLIENT_ID en .env para activar OAuth.`,
      );
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {user ? (
          <div className="space-y-4 text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-emerald-500" />
            <h1 className="text-xl font-bold">{user.displayName}</h1>
            <p className="text-xs text-slate-500">
              {user.email} · @{user.username} · Rol: <strong>{user.role}</strong>
            </p>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 py-2.5 text-sm font-semibold text-rose-500 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              {isEs ? 'Cerrar sesión' : 'Sign out'}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                  mode === 'register' ? 'bg-brand-600 text-white' : 'text-slate-500'
                }`}
              >
                {isEs ? 'Crear cuenta' : 'Sign up'}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                  mode === 'login' ? 'bg-brand-600 text-white' : 'text-slate-500'
                }`}
              >
                {isEs ? 'Iniciar sesión' : 'Sign in'}
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              {mode === 'register' && (
                <>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="usuario_dev"
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
                  />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isEs ? 'Nombre visible' : 'Display name'}
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
                  />
                </>
              )}
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isEs ? 'Contraseña (mín. 8 caracteres)' : 'Password (min 8 chars)'}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700"
              >
                <UserPlus className="h-4 w-4" />
                {mode === 'register'
                  ? isEs
                    ? 'Registrar y sincronizar progreso'
                    : 'Register & sync progress'
                  : isEs
                    ? 'Entrar'
                    : 'Sign in'}
              </button>
            </form>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleOAuth('google')}
                className="rounded-xl border border-slate-300 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Google OAuth
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth('github')}
                className="rounded-xl border border-slate-300 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                GitHub OAuth
              </button>
            </div>

            {feedback && (
              <p className="mt-4 rounded-xl bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {feedback}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
