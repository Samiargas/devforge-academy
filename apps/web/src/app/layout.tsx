import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { CommandPalette } from '@/components/CommandPalette';
import { OnboardingModal } from '@/components/OnboardingModal';

export const metadata: Metadata = {
  title: 'DevForge Academy — Aprendizaje Interactivo de Desarrollo de Software (SDD)',
  description:
    'Plataforma web/PWA bilingüe de desarrollo de software con rutas desde cero hasta arquitectura limpia, sandbox seguro JS/Python, SM-2 y Tutor IA Gemini.',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#05070f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {/* Ambient Aurora Backdrop + Engineering Dot Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-engineering-grid"
        >
          <div className="animate-aurora-shift absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full bg-violet-600/20 blur-[120px] dark:bg-violet-600/25" />
          <div className="animate-aurora-shift absolute -right-24 top-1/4 h-[30rem] w-[30rem] rounded-full bg-cyan-500/15 blur-[120px] dark:bg-cyan-500/20" />
          <div className="animate-aurora-shift absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-emerald-500/10 blur-[120px] dark:bg-emerald-500/15" />
        </div>

        <AppProvider>
          <Navbar />
          <CommandPalette />
          <OnboardingModal />
          <main className="pb-16 pt-2">{children}</main>
        </AppProvider>
      </body>
    </html>
  );
}
