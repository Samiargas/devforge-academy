import { useEffect, useState } from 'react';
import { SandboxRunRequestSchema, type SandboxRunResponse } from '@devforge/shared';
import { runInWorkerSandbox } from './runner';

export function App() {
  const isEmbedded = new URLSearchParams(window.location.search).get('embedded') === '1';
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [code, setCode] = useState('function suma(a, b) {\n  return a + b;\n}\nconsole.log("2 + 3 =", suma(2, 3));');
  const [output, setOutput] = useState<SandboxRunResponse | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const handler = async (event: MessageEvent) => {
      const parsed = SandboxRunRequestSchema.safeParse(event.data);
      if (!parsed.success) return;
      const result = await runInWorkerSandbox(parsed.data);
      const target = event.source as Window | null;
      target?.postMessage(result, '*');
    };
    window.addEventListener('message', handler);
    window.parent?.postMessage({ type: 'SANDBOX_READY' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  if (isEmbedded) {
    return (
      <div style={{ padding: 8, fontSize: 12, color: '#94a3b8' }}>
        Program-Academy Isolated Sandbox Runtime (JS/TS + Pyodide WASM)
      </div>
    );
  }

  const handleStandaloneRun = async () => {
    setRunning(true);
    const res = await runInWorkerSandbox({
      type: 'RUN_TESTS',
      requestId: crypto.randomUUID(),
      language,
      code,
      tests: [],
      timeoutMs: 3000,
    });
    setOutput(res);
    setRunning(false);
  };

  return (
    <main style={{ maxWidth: 820, margin: '2rem auto', padding: '1rem' }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Program-Academy Isolated Sandbox (Vite + React SPA)</h1>
      <p style={{ color: '#94a3b8', marginBottom: 16 }}>
        Runtime aislado mediante Web Workers (JS/TS) y Pyodide WASM (Python) con timeout automático de 3s.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as 'javascript' | 'python')}
          style={{ padding: '6px 10px', borderRadius: 6, background: '#1e293b', color: '#f8fafc', border: '1px solid #334155' }}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python (Pyodide WASM)</option>
        </select>
        <button
          onClick={handleStandaloneRun}
          disabled={running}
          style={{ padding: '6px 14px', borderRadius: 6, background: '#6366f1', color: '#fff', border: 'none', cursor: 'pointer' }}
        >
          {running ? 'Ejecutando...' : 'Ejecutar en Sandbox'}
        </button>
      </div>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={10}
        style={{
          width: '100%',
          fontFamily: 'monospace',
          fontSize: 14,
          padding: 12,
          borderRadius: 8,
          background: '#0f172a',
          color: '#e2e8f0',
          border: '1px solid #334155',
        }}
      />
      {output && (
        <pre
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 8,
            background: '#111827',
            border: '1px solid #1f2937',
            overflow: 'auto',
          }}
        >
          {JSON.stringify(output, null, 2)}
        </pre>
      )}
    </main>
  );
}
