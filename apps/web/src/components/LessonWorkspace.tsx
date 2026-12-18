'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { LessonDefinition, ModuleDefinition, SandboxRunResponse } from '@devforge/shared';
import { useApp } from '@/lib/store';
import { executeInSandbox } from '@/lib/sandbox-client';
import { apiFetch } from '@/lib/api-client';
import { MarkdownRenderer } from './MarkdownRenderer';

interface Props {
  lesson: LessonDefinition;
  module: ModuleDefinition;
  prevLessonSlug?: string;
  nextLessonSlug?: string;
}

type LeftTab = 'theory' | 'quiz' | 'project' | 'notes' | 'community';

export function LessonWorkspace({ lesson, module, prevLessonSlug, nextLessonSlug }: Props) {
  const {
    state,
    dict,
    completeLesson,
    toggleBookmark,
    saveNote,
    toggleMiniProjectStep,
    pushNotification,
  } = useApp();

  const isEs = state.preferences.locale === 'es';
  const [leftTab, setLeftTab] = useState<LeftTab>('theory');
  const [code, setCode] = useState(lesson.exercise?.starterCode ?? '');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<SandboxRunResponse | null>(null);
  const [hintIndex, setHintIndex] = useState(-1);
  const [showSolution, setShowSolution] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [noteDraft, setNoteDraft] = useState(state.notes[lesson.slug] ?? '');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMode, setAiMode] = useState<'gemini' | 'local-fallback'>('local-fallback');
  const [aiMessages, setAiMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [comments, setComments] = useState<Array<{ id: string; author: string; content: string; createdAt: string }>>([
    {
      id: 'seed-c1',
      author: 'sofia_dev',
      content: 'Tip: leer primero los casos de prueba ayuda mucho a pensar los casos borde antes de programar.',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [commentInput, setCommentInput] = useState('');
  const [sandboxReady, setSandboxReady] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const isCompleted = state.lessonProgress[lesson.slug]?.status === 'COMPLETED';
  const isBookmarked = state.bookmarks.includes(lesson.slug);
  const sandboxUrl = process.env.NEXT_PUBLIC_SANDBOX_URL || 'http://localhost:4173';

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === 'SANDBOX_READY') setSandboxReady(true);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(() => {
    setCode(lesson.exercise?.starterCode ?? '');
    setRunResult(null);
    setHintIndex(-1);
    setShowSolution(false);
    setNoteDraft(state.notes[lesson.slug] ?? '');
  }, [lesson.slug, lesson.exercise?.starterCode]);

  const handleRun = async (withTests: boolean) => {
    if (!lesson.exercise) return;
    setRunning(true);
    const lang =
      lesson.exercise.language === 'python'
        ? 'python'
        : lesson.exercise.language === 'typescript'
          ? 'typescript'
          : 'javascript';

    const res = await executeInSandbox(
      {
        language: lang,
        code,
        functionName: lesson.exercise.functionName,
        tests: withTests ? lesson.exercise.tests : [],
        timeoutMs: 3000,
      },
      iframeRef.current,
      sandboxReady,
    );
    setRunResult(res);
    setRunning(false);

    if (withTests && res.passed && res.results.length > 0) {
      completeLesson(lesson.slug, lesson.exercise.xpReward, {
        exercisePassed: true,
        language: lesson.exercise.language,
      });
      pushNotification(
        isEs ? '¡Pruebas aprobadas!' : 'All tests passed!',
        `+${lesson.exercise.xpReward} XP (${res.durationMs}ms)`,
      );
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleRun(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleAskAi = async (customQuestion?: string, mode: 'TUTOR' | 'ERROR_EXPLAIN' = 'TUTOR') => {
    const question = (customQuestion ?? aiInput).trim();
    if (!question) return;
    setAiOpen(true);
    setAiLoading(true);
    setAiMessages((prev) => [...prev, { role: 'user', content: question }]);
    if (!customQuestion) setAiInput('');

    const errorOutput =
      runResult?.stderr ||
      runResult?.results
        .filter((r) => !r.passed)
        .map((r) => `${r.nameEs}: esperado ${JSON.stringify(r.expected)}, obtenido ${JSON.stringify(r.actual)} ${r.error ?? ''}`)
        .join('\n');

    const res = await apiFetch<{ content: string; providerMode: 'gemini' | 'local-fallback' }>(
      '/api/ai/tutor',
      {
        method: 'POST',
        body: JSON.stringify({
          lessonSlug: lesson.slug,
          lessonTitle: isEs ? lesson.titleEs : lesson.titleEn,
          question,
          code,
          errorOutput: errorOutput || undefined,
          locale: state.preferences.locale,
          mode,
          history: aiMessages.slice(-6),
        }),
      },
    );

    if (res.ok && res.data) {
      setAiMode(res.data.providerMode);
      setAiMessages((prev) => [...prev, { role: 'assistant', content: res.data!.content }]);
    } else {
      const hint = lesson.exercise
        ? isEs
          ? lesson.exercise.hintsEs[0]
          : lesson.exercise.hintsEn[0]
        : '';
      const fallbackText = isEs
        ? `[Modo Local Offline] Revisa paso a paso los casos de prueba.${hint ? ` Pista: ${hint}` : ''} (Inicia apps/api con GEMINI_API_KEY para tutoría generativa con Gemini).`
        : `[Local Offline Mode] Inspect each unit test case carefully.${hint ? ` Hint: ${hint}` : ''}`;
      setAiMode('local-fallback');
      setAiMessages((prev) => [...prev, { role: 'assistant', content: fallbackText }]);
    }
    setAiLoading(false);
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const total = lesson.quiz.length;
    if (!total) return;
    const correct = lesson.quiz.filter(
      (q) => (quizAnswers[q.id] ?? '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase(),
    ).length;
    const score = Math.round((correct / total) * 100);
    if (score >= 70) {
      completeLesson(lesson.slug, lesson.xpReward, { quizScore: score });
    }
  };

  const handleAddComment = () => {
    const text = commentInput.trim();
    if (!text) return;
    setComments((prev) => [
      {
        id: crypto.randomUUID(),
        author: state.preferences.displayName || 'Invitado',
        content: text,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setCommentInput('');
  };

  const hints = lesson.exercise ? (isEs ? lesson.exercise.hintsEs : lesson.exercise.hintsEn) : [];
  const fileExt = lesson.exercise?.language === 'python' ? 'py' : 'js';

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4">
      <iframe
        ref={iframeRef}
        src={`${sandboxUrl}/?embedded=1`}
        sandbox="allow-scripts"
        title="Program-Academy Isolated Sandbox"
        className="hidden"
      />

      {/* Glass Lesson Header */}
      <div className="glass-panel mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-cyan-300/80">
            <Link href={`/paths/${lesson.pathSlug}`} className="hover:underline">
              {lesson.pathSlug}
            </Link>
            <span>/</span>
            <span>{isEs ? module.titleEs : module.titleEn}</span>
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
            {isEs ? lesson.titleEs : lesson.titleEn}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleBookmark(lesson.slug)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              isBookmarked
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-400'
                : 'border-slate-200/80 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {dict.lesson.bookmark}
          </button>

          <button
            type="button"
            onClick={() => completeLesson(lesson.slug, lesson.xpReward)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              isCompleted
                ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-400'
                : 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-sm hover:brightness-110'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isCompleted ? dict.lesson.completed : dict.lesson.markCompleted}
          </button>

          {prevLessonSlug && (
            <Link
              href={`/learn/${prevLessonSlug}`}
              className="rounded-xl border border-slate-200/80 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              aria-label={dict.lesson.prevLesson}
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
          {nextLessonSlug && (
            <Link
              href={`/learn/${nextLessonSlug}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-cyan-400/50 dark:border-white/10 dark:text-slate-200"
            >
              {dict.lesson.nextLesson}
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT PANE: Frosted Knowledge Reader */}
        <section className="glass-panel flex flex-col overflow-hidden rounded-3xl lg:col-span-5">
          <div className="flex flex-wrap gap-1 border-b border-slate-200/80 bg-slate-100/50 p-2 dark:border-white/10 dark:bg-white/[0.03]">
            {(
              [
                ['theory', dict.lesson.theory],
                ['quiz', `${dict.lesson.quiz} (${lesson.quiz.length})`],
                ...(module.miniProject ? [['project', dict.lesson.miniProject]] : []),
                ['notes', dict.lesson.notes],
                ['community', dict.lesson.community],
              ] as Array<[LeftTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLeftTab(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  leftTab === key
                    ? 'bg-gradient-to-r from-violet-600/20 to-cyan-500/20 text-violet-700 ring-1 ring-violet-500/30 dark:text-cyan-300 dark:ring-cyan-400/30'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-h-[72vh] overflow-y-auto p-5">
            {leftTab === 'theory' && (
              <div className="space-y-5">
                <MarkdownRenderer
                  content={isEs ? lesson.bodyEs : lesson.bodyEn}
                  fontSize={state.preferences.readerFontSize}
                />
                {lesson.videoUrl && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10">
                    <p className="bg-slate-100/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:bg-white/5 dark:text-cyan-300">
                      {isEs ? 'Video complementario' : 'Supplemental Video'}
                    </p>
                    <iframe
                      src={lesson.videoUrl}
                      title="Video de lección"
                      className="aspect-video w-full"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            )}

            {leftTab === 'quiz' && (
              <div className="space-y-4">
                {lesson.quiz.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {isEs ? 'Esta lección no tiene cuestionario adicional.' : 'No quiz for this lesson.'}
                  </p>
                ) : (
                  <>
                    {lesson.quiz.map((q) => {
                      const opts = isEs ? q.optionsEs : q.optionsEn;
                      const ans = quizAnswers[q.id] ?? '';
                      const isCorrect =
                        ans.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {isEs ? q.promptEs : q.promptEn}
                          </p>
                          {q.codeSnippet && (
                            <pre className="mt-2 rounded-xl bg-slate-950 p-2.5 font-mono text-xs text-cyan-300">
                              {q.codeSnippet}
                            </pre>
                          )}
                          {q.type === 'fill_code' ? (
                            <input
                              type="text"
                              value={ans}
                              onChange={(e) =>
                                setQuizAnswers((p) => ({ ...p, [q.id]: e.target.value }))
                              }
                              placeholder="Escribe el operador o código..."
                              className="mt-3 w-full rounded-xl border border-slate-300/80 bg-transparent px-3 py-2 font-mono text-sm dark:border-white/10"
                            />
                          ) : (
                            <div className="mt-3 space-y-2">
                              {(opts ?? []).map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setQuizAnswers((p) => ({ ...p, [q.id]: opt }))
                                  }
                                  className={`block w-full rounded-xl border px-3 py-2 text-left text-sm transition ${
                                    ans === opt
                                      ? 'border-cyan-400/60 bg-cyan-500/15 font-bold text-cyan-700 dark:text-cyan-300'
                                      : 'border-slate-200/80 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                          {quizSubmitted && (
                            <p
                              className={`mt-3 text-xs font-semibold ${
                                isCorrect ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {isCorrect ? '✓ ' : '✗ '}
                              {isEs ? q.explanationEs : q.explanationEn}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <button type="button" onClick={handleSubmitQuiz} className="btn-aurora w-full">
                      {isEs ? 'Evaluar cuestionario' : 'Grade quiz'}
                    </button>
                  </>
                )}
              </div>
            )}

            {leftTab === 'project' && module.miniProject && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEs ? module.miniProject.titleEs : module.miniProject.titleEn}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {isEs ? module.miniProject.summaryEs : module.miniProject.summaryEn}
                </p>
                <div className="space-y-2.5">
                  {module.miniProject.steps.map((step, i) => (
                    <div
                      key={step.id}
                      className="rounded-2xl border border-slate-200/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {i + 1}. {isEs ? step.titleEs : step.titleEn}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {isEs ? step.descriptionEs : step.descriptionEn}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toggleMiniProjectStep(module.miniProject!.id, module.miniProject!.xpReward)
                  }
                  className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 py-3 text-sm font-bold text-white shadow-glow-emerald hover:brightness-110"
                >
                  {state.completedMiniProjects.includes(module.miniProject.id)
                    ? isEs
                      ? '✓ Mini-proyecto completado'
                      : '✓ Mini-project completed'
                    : isEs
                      ? `Completar mini-proyecto (+${module.miniProject.xpReward} XP)`
                      : `Complete mini-project (+${module.miniProject.xpReward} XP)`}
                </button>
              </div>
            )}

            {leftTab === 'notes' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  {isEs
                    ? 'Tus notas personales en Markdown se guardan automáticamente.'
                    : 'Your personal Markdown notes save automatically.'}
                </p>
                <textarea
                  rows={14}
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    saveNote(lesson.slug, e.target.value);
                  }}
                  placeholder={isEs ? '# Mis apuntes clave...' : '# My key takeaways...'}
                  className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100"
                />
              </div>
            )}

            {leftTab === 'community' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={
                      isEs ? 'Comparte una duda o consejo sobre esta lección...' : 'Share a question or tip...'
                    }
                    className="flex-1 rounded-xl border border-slate-200/80 bg-transparent px-3 py-2 text-sm dark:border-white/10"
                  />
                  <button
                    type="button"
                    onClick={handleAddComment}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-2.5">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-slate-200/80 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold text-cyan-500">@{c.author}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{c.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANE: Futuristic Cloud IDE */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          {lesson.exercise && (
            <div className="ide-shell">
              {/* macOS / Cloud IDE Window Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-900/95 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                  <span className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-300">
                    <Terminal className="h-3 w-3" />
                    {lesson.exercise.functionName}.{fileExt}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    SANDBOX 3s
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCode(lesson.exercise!.starterCode)}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setHintIndex((i) => Math.min(hints.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {dict.lesson.hints} ({Math.max(0, hintIndex + 1)}/{hints.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!showSolution) {
                        setShowSolution(true);
                        setCode(lesson.exercise!.solutionCode);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {dict.lesson.showSolution}
                  </button>
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void handleRun(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-glow-emerald transition hover:brightness-110 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {running ? '...' : `${dict.lesson.runTests} (Ctrl+Enter)`}
                  </button>
                </div>
              </div>

              {/* Challenge Prompt Banner */}
              <div className="border-b border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs text-slate-300">
                {isEs ? lesson.exercise.promptEs : lesson.exercise.promptEn}
              </div>

              {hintIndex >= 0 && (
                <div className="border-b border-amber-400/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
                  <strong>
                    {dict.lesson.hints} {hintIndex + 1}:
                  </strong>{' '}
                  {hints[hintIndex]}
                </div>
              )}

              <textarea
                aria-label="Editor de código"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={13}
                style={{ fontSize: state.preferences.editorFontSize }}
                className="w-full resize-y bg-[#070b17] p-4 font-mono leading-relaxed text-cyan-50 outline-none"
              />

              {/* Terminal & Unit Test Output */}
              <div className="border-t border-white/10 bg-[#0b1020] p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? '▸ Consola y Pruebas Unitarias' : '▸ Console & Unit Tests'}
                  </span>
                  <div className="flex items-center gap-2">
                    {runResult && !runResult.passed && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleAskAi(
                            isEs
                              ? 'Explícame por qué está fallando mi código y qué debo revisar.'
                              : 'Explain why my code is failing and what to check next.',
                            'ERROR_EXPLAIN',
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {dict.lesson.explainError}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAiOpen((o) => !o)}
                      className="inline-flex items-center gap-1 rounded-xl border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-xs font-bold text-violet-300 hover:bg-violet-500/25"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      {dict.lesson.aiTutor}
                    </button>
                  </div>
                </div>

                {!runResult ? (
                  <p className="font-mono text-xs text-slate-500">
                    {isEs
                      ? '$ Presiona "Ejecutar Pruebas" o Ctrl+Enter para validar tu solución...'
                      : '$ Press "Run Tests" or Ctrl+Enter to validate your solution...'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {runResult.stderr && (
                      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">
                        {runResult.stderr}
                      </div>
                    )}
                    {runResult.stdout.length > 0 && (
                      <pre className="rounded-xl bg-black/40 p-3 font-mono text-xs text-slate-300">
                        {runResult.stdout.join('\n')}
                      </pre>
                    )}
                    <div className="space-y-1.5">
                      {runResult.results.map((tc) => (
                        <div
                          key={tc.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                            tc.passed
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 font-semibold">
                            {tc.passed ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0" />
                            )}
                            {isEs ? tc.nameEs : tc.nameEn}
                          </span>
                          <span className="font-mono text-[11px]">
                            {isEs ? 'Esperado:' : 'Expected:'} {JSON.stringify(tc.expected)} ·{' '}
                            {isEs ? 'Obtenido:' : 'Actual:'} {JSON.stringify(tc.actual)}
                            {tc.error ? ` (${tc.error})` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Glowing Gemini AI Tutor Drawer */}
          {aiOpen && (
            <div className="glass-panel relative overflow-hidden rounded-3xl border-violet-400/40 p-4 shadow-glow">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {dict.lesson.aiTutor} · Gemini
                  </h2>
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-600 dark:text-cyan-300">
                    {aiMode === 'gemini' ? 'Gemini Live' : 'Local Fallback'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAiOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Ocultar
                </button>
              </div>

              <div className="mb-3 max-h-52 space-y-2 overflow-y-auto">
                {aiMessages.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEs
                      ? 'Hazme cualquier pregunta sobre esta lección o sobre tu código para recibir pistas socráticas.'
                      : 'Ask any question about this lesson or your code for Socratic hints.'}
                  </p>
                ) : (
                  aiMessages.map((m, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl p-3 text-xs whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'ml-8 bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                          : 'mr-8 border border-slate-200/70 bg-slate-100/80 text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                      }`}
                    >
                      {m.content}
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleAskAi();
                  }}
                  placeholder={
                    isEs ? '¿Por qué falla el caso 2? ¿Cómo mejoro mi lógica?' : 'Ask your AI tutor...'
                  }
                  className="flex-1 rounded-xl border border-slate-200/80 bg-transparent px-3 py-2 text-xs outline-none focus:border-cyan-400 dark:border-white/10"
                />
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleAskAi()}
                  className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
