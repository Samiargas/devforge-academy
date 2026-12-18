'use client';

import React from 'react';

export function MarkdownRenderer({ content, fontSize = 16 }: { content: string; fontSize?: number }) {
  const blocks = content.split(/```(\w*)\n([\s\S]*?)```/g);

  return (
    <div className="space-y-3 leading-relaxed text-slate-700 dark:text-slate-200" style={{ fontSize }}>
      {blocks.map((chunk, idx) => {
        if (idx % 3 === 1) return null;
        if (idx % 3 === 2) {
          const lang = blocks[idx - 1] || 'code';
          return (
            <div key={idx} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
              <div className="border-b border-slate-800 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {lang}
              </div>
              <pre className="overflow-x-auto p-3.5 text-sm text-emerald-300">
                <code>{chunk.trim()}</code>
              </pre>
            </div>
          );
        }

        return chunk
          .trim()
          .split('\n')
          .filter((line) => line.trim().length > 0)
          .map((line, lIdx) => {
            if (line.startsWith('# ')) {
              return (
                <h1 key={`${idx}-${lIdx}`} className="text-2xl font-bold text-slate-900 dark:text-white">
                  {line.slice(2)}
                </h1>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h2 key={`${idx}-${lIdx}`} className="pt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {line.slice(3)}
                </h2>
              );
            }
            if (line.startsWith('> ')) {
              return (
                <blockquote
                  key={`${idx}-${lIdx}`}
                  className="rounded-r-xl border-l-4 border-brand-500 bg-brand-500/10 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200"
                >
                  {renderInline(line.slice(2))}
                </blockquote>
              );
            }
            if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
              return (
                <p key={`${idx}-${lIdx}`} className="pl-4">
                  • {renderInline(line.replace(/^(-\s|\d+\.\s)/, ''))}
                </p>
              );
            }
            return <p key={`${idx}-${lIdx}`}>{renderInline(line)}</p>;
          });
      })}
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[0.9em] text-brand-700 dark:bg-slate-800 dark:text-brand-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
