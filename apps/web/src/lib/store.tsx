'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_LEARNING_PATHS,
  UserExportSchemaV1,
  calculateRank,
  calculateSm2Review,
  evaluateUnlockedBadges,
  generateCertificateCode,
  getDictionary,
  updateStreak,
  type Dictionary,
  type Locale,
  type Theme,
  type UserExportData,
} from '@devforge/shared';
import { apiFetch } from './api-client';

const STORAGE_KEY = 'devforge_academy_state_v1';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  plan: 'FREE' | 'PRO';
}

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

function createDefaultState(): UserExportData {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    preferences: {
      locale: 'es',
      theme: 'dark',
      dailyGoalMinutes: 30,
      editorFontSize: 14,
      readerFontSize: 16,
      onboardingCompleted: false,
      displayName: 'Invitado',
    },
    stats: {
      xp: 0,
      level: 1,
      streakCurrent: 0,
      streakLongest: 0,
      lastActiveDate: null,
      todayStudyMinutes: 0,
    },
    lessonProgress: {},
    completedMiniProjects: [],
    badges: [],
    flashcardReviews: {},
    notes: {},
    bookmarks: [],
    certificates: [],
  };
}

interface AppContextValue {
  state: UserExportData;
  hydrated: boolean;
  user: AuthUser | null;
  dict: Dictionary;
  notifications: InAppNotification[];
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  updatePreferences: (patch: Partial<UserExportData['preferences']>) => void;
  completeLesson: (lessonSlug: string, xpReward: number, opts?: { quizScore?: number; exercisePassed?: boolean; language?: string }) => void;
  toggleBookmark: (lessonSlug: string) => void;
  saveNote: (lessonSlug: string, markdown: string) => void;
  reviewFlashcard: (flashcardId: string, quality: number) => void;
  toggleMiniProjectStep: (projectId: string, xpReward: number) => void;
  issueCertificate: (pathSlug: string) => void;
  importJsonData: (rawJson: string) => { ok: boolean; error?: string };
  exportJsonData: () => string;
  markNotificationsRead: () => void;
  refreshAuthUser: () => Promise<void>;
  logout: () => Promise<void>;
  pushNotification: (title: string, body: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserExportData>(createDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notifications, setNotifications] = useState<InAppNotification[]>([
    {
      id: 'welcome-1',
      title: '¡Bienvenido a Program-Academy!',
      body: 'Usa Ctrl+K en cualquier momento para buscar lecciones, rutas o herramientas.',
      read: false,
      createdAt: new Date().toISOString(),
    },
  ]);

  const pushNotification = (title: string, body: string) => {
    setNotifications((prev) => [
      { id: crypto.randomUUID(), title, body, read: false, createdAt: new Date().toISOString() },
      ...prev.slice(0, 19),
    ]);
  };

  // Load persisted state from localStorage (REQ-061, REQ-081)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = UserExportSchemaV1.safeParse(JSON.parse(raw));
        if (parsed.success) {
          setState(parsed.data);
        }
      }
    } catch {
      // Ignore malformed local data
    }
    setHydrated(true);

    // Register PWA Service Worker (REQ-007, REQ-008)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    // Check active API session if backend is running
    void refreshAuthUser();
  }, []);

  // Persist state on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota ignored
    }
  }, [state, hydrated]);

  // Apply theme class to document root (REQ-051, REQ-052)
  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.preferences.locale;
  }, [state.preferences.theme, state.preferences.locale]);

  // Global Ctrl+K shortcut (REQ-056)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const refreshAuthUser = async () => {
    const res = await apiFetch<{ user: AuthUser | null }>('/api/auth/me');
    if (res.ok && res.data) {
      setUser(res.data.user);
      if (res.data.user) {
        setState((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, displayName: res.data!.user!.displayName },
        }));
      }
    }
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    pushNotification('Sesión cerrada', 'Sigues en modo invitado con progreso guardado localmente.');
  };

  const setLocale = (locale: Locale) => {
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, locale } }));
  };

  const setTheme = (theme: Theme) => {
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, theme } }));
  };

  const updatePreferences = (patch: Partial<UserExportData['preferences']>) => {
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));
  };

  const completeLesson = (
    lessonSlug: string,
    xpReward: number,
    opts?: { quizScore?: number; exercisePassed?: boolean; language?: string },
  ) => {
    setState((prev) => {
      const existing = prev.lessonProgress[lessonSlug];
      const alreadyCompleted = existing?.status === 'COMPLETED';
      const gainedXp = alreadyCompleted ? (opts?.exercisePassed && !existing?.exercisePassed ? xpReward : 0) : xpReward;
      const nextXp = prev.stats.xp + gainedXp;
      const rank = calculateRank(nextXp);
      const today = new Date().toISOString().slice(0, 10);
      const streak = updateStreak(prev.stats.streakCurrent, prev.stats.streakLongest, prev.stats.lastActiveDate, today);

      const nextProgress = {
        ...prev.lessonProgress,
        [lessonSlug]: {
          status: 'COMPLETED' as const,
          quizScore: opts?.quizScore ?? existing?.quizScore,
          exercisePassed: Boolean(opts?.exercisePassed || existing?.exercisePassed),
          timeSpentSeconds: (existing?.timeSpentSeconds ?? 0) + 300,
          completedAt: existing?.completedAt ?? new Date().toISOString(),
        },
      };

      const completedLessonsCount = Object.values(nextProgress).filter((p) => p.status === 'COMPLETED').length;
      const passedExercisesCount = Object.values(nextProgress).filter((p) => p.exercisePassed).length;
      const usedLanguages = new Set<string>();
      if (opts?.language) usedLanguages.add(opts.language);
      if (nextProgress['ciclos-y-funciones-python']?.exercisePassed) usedLanguages.add('python');
      if (
        nextProgress['variables-y-tipos']?.exercisePassed ||
        nextProgress['condicionales-y-logica']?.exercisePassed
      ) {
        usedLanguages.add('javascript');
      }

      const completedPathsCount = SEED_LEARNING_PATHS.filter((path) => {
        const slugs = path.modules.flatMap((m) => m.lessons.map((l) => l.slug));
        return slugs.length > 0 && slugs.every((s) => nextProgress[s]?.status === 'COMPLETED');
      }).length;

      const nextBadges = evaluateUnlockedBadges({
        existingBadges: prev.badges,
        completedLessonsCount,
        passedExercisesCount,
        usedLanguages: Array.from(usedLanguages),
        streakCurrent: streak.streakCurrent,
        flashcardsReviewedCount: Object.keys(prev.flashcardReviews).length,
        completedPathsCount,
      });

      if (nextBadges.length > prev.badges.length) {
        pushNotification('¡Nueva insignia desbloqueada!', `Has ganado un nuevo logro (+${gainedXp} XP).`);
      }

      return {
        ...prev,
        stats: {
          ...prev.stats,
          xp: nextXp,
          level: rank.level,
          ...streak,
          todayStudyMinutes: prev.stats.todayStudyMinutes + 5,
        },
        lessonProgress: nextProgress,
        badges: nextBadges,
      };
    });

    if (user) {
      void apiFetch(`/api/progress/lessons/${lessonSlug}`, {
        method: 'POST',
        body: JSON.stringify({
          status: 'COMPLETED',
          quizScore: opts?.quizScore,
          timeSpentSeconds: 300,
        }),
      });
    }
  };

  const toggleBookmark = (lessonSlug: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(lessonSlug);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((b) => b !== lessonSlug)
          : [...prev.bookmarks, lessonSlug],
      };
    });
  };

  const saveNote = (lessonSlug: string, markdown: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [lessonSlug]: markdown },
    }));
    if (user) {
      void apiFetch(`/api/notes/${lessonSlug}`, {
        method: 'PUT',
        body: JSON.stringify({ contentMarkdown: markdown }),
      });
    }
  };

  const reviewFlashcard = (flashcardId: string, quality: number) => {
    setState((prev) => {
      const nextReview = calculateSm2Review(prev.flashcardReviews[flashcardId], quality);
      const nextReviews = { ...prev.flashcardReviews, [flashcardId]: nextReview };
      const nextXp = prev.stats.xp + 15;
      const rank = calculateRank(nextXp);
      const today = new Date().toISOString().slice(0, 10);
      const streak = updateStreak(prev.stats.streakCurrent, prev.stats.streakLongest, prev.stats.lastActiveDate, today);

      const nextBadges = evaluateUnlockedBadges({
        existingBadges: prev.badges,
        completedLessonsCount: Object.values(prev.lessonProgress).filter((p) => p.status === 'COMPLETED').length,
        passedExercisesCount: Object.values(prev.lessonProgress).filter((p) => p.exercisePassed).length,
        usedLanguages: [],
        streakCurrent: streak.streakCurrent,
        flashcardsReviewedCount: Object.keys(nextReviews).length,
        completedPathsCount: prev.certificates.length,
      });

      return {
        ...prev,
        stats: {
          ...prev.stats,
          xp: nextXp,
          level: rank.level,
          ...streak,
          todayStudyMinutes: prev.stats.todayStudyMinutes + 2,
        },
        flashcardReviews: nextReviews,
        badges: nextBadges,
      };
    });

    if (user) {
      void apiFetch(`/api/flashcards/${flashcardId}/review`, {
        method: 'POST',
        body: JSON.stringify({ quality }),
      });
    }
  };

  const toggleMiniProjectStep = (projectId: string, xpReward: number) => {
    setState((prev) => {
      if (prev.completedMiniProjects.includes(projectId)) return prev;
      const nextXp = prev.stats.xp + xpReward;
      const rank = calculateRank(nextXp);
      pushNotification('¡Mini-proyecto completado!', `Ganaste +${xpReward} XP.`);
      return {
        ...prev,
        stats: { ...prev.stats, xp: nextXp, level: rank.level },
        completedMiniProjects: [...prev.completedMiniProjects, projectId],
      };
    });
  };

  const issueCertificate = (pathSlug: string) => {
    const path = SEED_LEARNING_PATHS.find((p) => p.slug === pathSlug);
    if (!path) return;
    setState((prev) => {
      if (prev.certificates.some((c) => c.pathSlug === pathSlug)) return prev;
      const cert = {
        id: crypto.randomUUID(),
        verificationCode: generateCertificateCode(`${prev.preferences.displayName}:${pathSlug}`),
        pathSlug,
        pathTitle: prev.preferences.locale === 'es' ? path.titleEs : path.titleEn,
        recipientName: user?.displayName || prev.preferences.displayName || 'Estudiante Program-Academy',
        issuedAt: new Date().toISOString(),
      };
      pushNotification('¡Certificado emitido!', `${cert.pathTitle} — Código ${cert.verificationCode}`);
      return {
        ...prev,
        badges: Array.from(new Set([...prev.badges, 'PATH_GRADUATE'])),
        certificates: [...prev.certificates, cert],
      };
    });
    if (user) {
      void apiFetch(`/api/certificates/${pathSlug}`, { method: 'POST', body: '{}' });
    }
  };

  const exportJsonData = () => {
    const payload: UserExportData = {
      ...state,
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(payload, null, 2);
  };

  const importJsonData = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = UserExportSchemaV1.safeParse(JSON.parse(rawJson));
      if (!parsed.success) {
        return { ok: false, error: 'El archivo JSON no cumple el esquema SDD v1.' };
      }
      setState(parsed.data);
      pushNotification('Progreso importado', 'Tu respaldo JSON se restauró correctamente.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'JSON inválido.' };
    }
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dict = useMemo(() => getDictionary(state.preferences.locale), [state.preferences.locale]);

  return (
    <AppContext.Provider
      value={{
        state,
        hydrated,
        user,
        dict,
        notifications,
        commandOpen,
        setCommandOpen,
        setLocale,
        setTheme,
        updatePreferences,
        completeLesson,
        toggleBookmark,
        saveNote,
        reviewFlashcard,
        toggleMiniProjectStep,
        issueCertificate,
        importJsonData,
        exportJsonData,
        markNotificationsRead,
        refreshAuthUser,
        logout,
        pushNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
