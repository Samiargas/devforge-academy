'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Bell,
  BookOpen,
  Brain,
  Code2,
  Flame,
  LayoutDashboard,
  Menu,
  MessageSquareCode,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { calculateRank } from '@devforge/shared';
import { useApp } from '@/lib/store';

export function Navbar() {
  const pathname = usePathname();
  const {
    state,
    user,
    dict,
    notifications,
    setCommandOpen,
    setLocale,
    setTheme,
    markNotificationsRead,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const rank = calculateRank(state.stats.xp);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navLinks = [
    { href: '/paths', label: dict.nav.paths, icon: BookOpen },
    { href: '/dashboard', label: dict.nav.dashboard, icon: LayoutDashboard },
    { href: '/flashcards', label: dict.nav.flashcards, icon: Brain },
    { href: '/interview', label: dict.nav.interview, icon: MessageSquareCode },
    { href: '/leaderboard', label: dict.nav.leaderboard, icon: Trophy },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="glass-panel mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 rounded-2xl px-3 sm:px-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-glow transition group-hover:scale-105">
              <Code2 className="h-4 w-4" />
            </span>
            <span className="hidden text-sm sm:inline">
              Program-<span className="text-gradient-aurora">Academy</span>
            </span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-500/20 text-violet-700 ring-1 ring-violet-500/30 dark:text-cyan-300 dark:ring-cyan-400/30'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Abrir búsqueda global"
            className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-100/70 px-3 py-1.5 text-xs text-slate-500 transition hover:border-cyan-400/60 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white md:flex"
          >
            <Search className="h-3.5 w-3.5 text-cyan-400" />
            <span className="max-w-[140px] truncate">{dict.nav.searchPlaceholder}</span>
            <kbd className="rounded-md border border-slate-300/70 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300">
              Ctrl+K
            </kbd>
          </button>

          {/* HUD Telemetry Capsule */}
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-100/60 px-2.5 py-1 text-xs font-bold dark:border-white/10 dark:bg-white/5 sm:flex">
            <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400" title="XP">
              <Zap className="h-3.5 w-3.5" />
              {state.stats.xp}
            </span>
            <span className="h-3 w-px bg-slate-300 dark:bg-white/10" />
            <span className="flex items-center gap-1 text-orange-500 dark:text-orange-400" title="Racha">
              <Flame className="h-3.5 w-3.5" />
              {state.stats.streakCurrent}
            </span>
            <span className="h-3 w-px bg-slate-300 dark:bg-white/10" />
            <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
              Nv.{rank.level}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLocale(state.preferences.locale === 'es' ? 'en' : 'es')}
            aria-label="Cambiar idioma"
            className="rounded-xl border border-slate-200/80 px-2 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-700 transition hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200"
          >
            {state.preferences.locale}
          </button>

          <button
            type="button"
            onClick={() => setTheme(state.preferences.theme === 'dark' ? 'light' : 'dark')}
            aria-label="Cambiar tema claro u oscuro"
            className="rounded-xl border border-slate-200/80 p-1.5 text-slate-700 transition hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200"
          >
            {state.preferences.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-violet-600" />
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                markNotificationsRead();
              }}
              aria-label="Notificaciones"
              className="relative rounded-xl border border-slate-200/80 p-1.5 text-slate-700 transition hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 text-[10px] font-bold text-white shadow">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="glass-panel absolute right-0 mt-3 w-80 rounded-2xl p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                    Notificaciones
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cerrar
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-slate-200/60 bg-slate-50/80 p-2.5 text-xs dark:border-white/5 dark:bg-white/5"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/settings"
            aria-label={dict.nav.settings}
            className="hidden rounded-xl border border-slate-200/80 p-1.5 text-slate-700 transition hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200 sm:inline-flex"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <Link
            href="/admin"
            aria-label={dict.nav.admin}
            className="hidden rounded-xl border border-slate-200/80 p-1.5 text-slate-700 transition hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200 md:inline-flex"
          >
            <Shield className="h-4 w-4" />
          </Link>

          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <User className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{user ? user.username : dict.nav.login}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menú móvil"
            className="rounded-xl p-1.5 text-slate-700 dark:text-slate-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="glass-panel mx-auto mt-2 max-w-7xl rounded-2xl p-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5"
            >
              {dict.nav.settings}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
