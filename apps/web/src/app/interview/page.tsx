'use client';

import { useState } from 'react';
import { MessageSquareCode, Send, Sparkles } from 'lucide-react';
import { useApp } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';

const TOPICS = [
  { id: 'js-closures', labelEs: 'JavaScript: Closures y Event Loop', labelEn: 'JavaScript: Closures & Event Loop' },
  { id: 'api-security', labelEs: 'Backend: Auth HttpOnly, RBAC y Rate Limit', labelEn: 'Backend: HttpOnly Auth, RBAC & Rate Limit' },
  { id: 'algo-bigo', labelEs: 'Algoritmos: Hash Maps y Big-O', labelEn: 'Algorithms: Hash Maps & Big-O' },
  { id: 'sdd-solid', labelEs: 'Arquitectura: SOLID y Spec-Driven Development', labelEn: 'Architecture: SOLID & Spec-Driven Development' },
];

export default function InterviewPage() {
  const { state } = useApp();
  const isEs = state.preferences.locale === 'es';
  const [topic, setTopic] = useState(TOPICS[0]!);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content:
        'Hola, soy tu entrevistador técnico. Elige un tema y explica tu enfoque incluyendo complejidad temporal, casos borde y estrategia de pruebas.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendAnswer = async () => {
    const text = input.trim();
    if (!text) return;
    setLoading(true);
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');

    const res = await apiFetch<{ content: string }>('/api/ai/tutor', {
      method: 'POST',
      body: JSON.stringify({
        lessonSlug: topic.id,
        lessonTitle: isEs ? topic.labelEs : topic.labelEn,
        question: text,
        locale: state.preferences.locale,
        mode: 'INTERVIEW',
        history: messages.slice(-6),
      }),
    });

    const reply =
      res.ok && res.data
        ? res.data.content
        : isEs
          ? '[Entrevistador Local] Buena explicación inicial. Para mejorar tu rúbrica: 1) indica Big-O en tiempo y espacio, 2) detalla 2 casos borde críticos, 3) explica qué pruebas unitarias escribirías.'
          : '[Local Interviewer] Good start. Strengthen your answer by adding Big-O, 2 critical edge cases, and unit-test coverage.';

    setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <MessageSquareCode className="h-8 w-8 text-brand-500" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isEs ? 'Simulador de Entrevista Técnica con IA' : 'AI Technical Interview Simulator'}
          </h1>
          <p className="text-xs text-slate-500">
            {isEs
              ? 'Practica entrevistas de software con evaluación por rúbrica (Gemini API + modo offline).'
              : 'Practice technical interviews with rubric feedback (Gemini API + offline fallback).'}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTopic(t)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
              topic.id === t.id
                ? 'bg-brand-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {isEs ? t.labelEs : t.labelEn}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 max-h-96 space-y-3 overflow-y-auto">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl p-3.5 text-sm whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-10 bg-brand-600 text-white'
                  : 'mr-10 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m.role === 'assistant' && <Sparkles className="mb-1 h-4 w-4 text-brand-500" />}
              {m.content}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isEs ? 'Escribe tu respuesta técnica aquí...' : 'Type your technical answer here...'}
            className="flex-1 rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void sendAnswer()}
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
