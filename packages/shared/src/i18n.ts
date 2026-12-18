import type { Locale } from './schemas.js';

export interface Dictionary {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    paths: string;
    dashboard: string;
    flashcards: string;
    interview: string;
    leaderboard: string;
    admin: string;
    settings: string;
    login: string;
    searchPlaceholder: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    startFree: string;
    takePlacement: string;
    guestNote: string;
  };
  lesson: {
    theory: string;
    quiz: string;
    miniProject: string;
    notes: string;
    community: string;
    runCode: string;
    runTests: string;
    hints: string;
    showSolution: string;
    aiTutor: string;
    explainError: string;
    bookmark: string;
    completed: string;
    markCompleted: string;
    nextLesson: string;
    prevLesson: string;
  };
  gamification: {
    xp: string;
    level: string;
    streak: string;
    days: string;
    dailyGoal: string;
    badges: string;
    certificates: string;
    downloadCertificate: string;
  };
  levels: {
    BEGINNER: string;
    INTERMEDIATE: string;
    ADVANCED: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  es: {
    appName: 'DevForge Academy',
    tagline: 'Aprende desarrollo de software desde cero hasta arquitectura profesional con práctica real.',
    nav: {
      home: 'Inicio',
      paths: 'Rutas',
      dashboard: 'Mi Progreso',
      flashcards: 'Repaso SM-2',
      interview: 'Entrevista IA',
      leaderboard: 'Ranking',
      admin: 'Admin',
      settings: 'Ajustes',
      login: 'Cuenta',
      searchPlaceholder: 'Buscar rutas, lecciones o temas... (Ctrl+K)',
    },
    hero: {
      badge: 'Construido con Spec-Driven Development (SDD)',
      title: 'Domina el desarrollo de software escribiendo código real',
      subtitle:
        '7 rutas completas desde fundamentos hasta arquitectura limpia, editor interactivo con pruebas unitarias en sandbox seguro, repaso espaciado SM-2 y tutor IA con Gemini.',
      startFree: 'Explorar rutas gratis',
      takePlacement: 'Hacer test de nivelación',
      guestNote: 'Sin registro obligatorio: tu progreso se guarda automáticamente en tu navegador.',
    },
    lesson: {
      theory: 'Teoría',
      quiz: 'Cuestionario',
      miniProject: 'Mini-Proyecto',
      notes: 'Mis Notas',
      community: 'Comunidad',
      runCode: 'Ejecutar',
      runTests: 'Ejecutar Pruebas',
      hints: 'Pista',
      showSolution: 'Ver Solución',
      aiTutor: 'Tutor IA',
      explainError: 'Explicar Error',
      bookmark: 'Guardar Marcador',
      completed: 'Completada',
      markCompleted: 'Marcar como completada',
      nextLesson: 'Siguiente lección',
      prevLesson: 'Lección anterior',
    },
    gamification: {
      xp: 'XP',
      level: 'Nivel',
      streak: 'Racha',
      days: 'días',
      dailyGoal: 'Meta diaria',
      badges: 'Insignias',
      certificates: 'Certificados',
      downloadCertificate: 'Descargar Certificado',
    },
    levels: {
      BEGINNER: 'Principiante',
      INTERMEDIATE: 'Intermedio',
      ADVANCED: 'Avanzado',
    },
  },
  en: {
    appName: 'DevForge Academy',
    tagline: 'Learn software development from zero to production architecture with hands-on practice.',
    nav: {
      home: 'Home',
      paths: 'Paths',
      dashboard: 'Dashboard',
      flashcards: 'SM-2 Review',
      interview: 'AI Interview',
      leaderboard: 'Leaderboard',
      admin: 'Admin',
      settings: 'Settings',
      login: 'Account',
      searchPlaceholder: 'Search paths, lessons or topics... (Ctrl+K)',
    },
    hero: {
      badge: 'Built with Spec-Driven Development (SDD)',
      title: 'Master software engineering by writing real code',
      subtitle:
        '7 structured paths from fundamentals to clean architecture, sandboxed code editor with automated unit tests, SM-2 spaced repetition, and Gemini AI tutoring.',
      startFree: 'Explore paths free',
      takePlacement: 'Take placement test',
      guestNote: 'No signup required: your progress saves automatically in your browser.',
    },
    lesson: {
      theory: 'Theory',
      quiz: 'Quiz',
      miniProject: 'Mini-Project',
      notes: 'My Notes',
      community: 'Community',
      runCode: 'Run',
      runTests: 'Run Tests',
      hints: 'Hint',
      showSolution: 'Show Solution',
      aiTutor: 'AI Tutor',
      explainError: 'Explain Error',
      bookmark: 'Bookmark',
      completed: 'Completed',
      markCompleted: 'Mark completed',
      nextLesson: 'Next lesson',
      prevLesson: 'Previous lesson',
    },
    gamification: {
      xp: 'XP',
      level: 'Level',
      streak: 'Streak',
      days: 'days',
      dailyGoal: 'Daily Goal',
      badges: 'Badges',
      certificates: 'Certificates',
      downloadCertificate: 'Download Certificate',
    },
    levels: {
      BEGINNER: 'Beginner',
      INTERMEDIATE: 'Intermediate',
      ADVANCED: 'Advanced',
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.es;
}
