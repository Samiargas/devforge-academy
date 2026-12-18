import type { SandboxRunRequest, SandboxRunResponse } from '@devforge/shared';

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const aKeys = Object.keys(a as Record<string, unknown>);
    const bKeys = Object.keys(b as Record<string, unknown>);
    if (aKeys.length !== bKeys.length) return false;
    return aKeys.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
    );
  }
  return false;
}

function stripSimpleTsTypes(code: string): string {
  return code
    .replace(/:\s*(string|number|boolean|any|unknown|void|never)(\[\])?/g, '')
    .replace(/\binterface\s+\w+\s*\{[\s\S]*?\}/g, '')
    .replace(/\btype\s+\w+\s*=\s*[^;]+;/g, '');
}

function createLocalWorkerSource(language: 'javascript' | 'typescript' | 'python'): string {
  if (language === 'python') {
    return `
      let pyodideReady = null;
      async function ensurePyodide() {
        if (!pyodideReady) {
          importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
          pyodideReady = loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' });
        }
        return pyodideReady;
      }
      self.onmessage = async function(event) {
        const { code, tests } = event.data;
        const start = performance.now();
        const stdout = [];
        try {
          const pyodide = await ensurePyodide();
          pyodide.setStdout({ batched: (msg) => stdout.push(msg) });
          await pyodide.runPythonAsync(code);
          const results = [];
          for (const tc of tests) {
            try {
              const proxy = await pyodide.runPythonAsync(tc.callExpression);
              const actual = proxy && typeof proxy.toJs === 'function' ? proxy.toJs() : proxy;
              const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
              results.push({ id: tc.id, nameEs: tc.nameEs, nameEn: tc.nameEn, passed, expected: tc.expected, actual });
            } catch (err) {
              results.push({ id: tc.id, nameEs: tc.nameEs, nameEn: tc.nameEn, passed: false, expected: tc.expected, actual: undefined, error: err?.message || String(err) });
            }
          }
          const durationMs = Math.round(performance.now() - start);
          self.postMessage({ status: 'OK', passed: results.length === 0 ? true : results.every(r => r.passed), stdout, durationMs, results });
        } catch (err) {
          self.postMessage({ status: 'ERROR', passed: false, stdout, stderr: err?.message || String(err), durationMs: Math.round(performance.now() - start), results: [] });
        }
      };
    `;
  }

  return `
    const deepEqual = ${deepEqual.toString()};
    self.onmessage = function(event) {
      const { code, tests } = event.data;
      const stdout = [];
      const fakeConsole = {
        log: (...args) => stdout.push(args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        error: (...args) => stdout.push('[stderr] ' + args.map(String).join(' ')),
        warn: (...args) => stdout.push('[warn] ' + args.map(String).join(' ')),
      };
      const start = performance.now();
      try {
        const runner = new Function(
          'console',
          'fetch',
          'XMLHttpRequest',
          'importScripts',
          'WebSocket',
          '__tests__',
          '__deepEqual__',
          \`"use strict";
          \${code}
          const __results__ = [];
          for (const tc of __tests__) {
            try {
              const actual = eval(tc.callExpression);
              const passed = __deepEqual__(actual, tc.expected);
              __results__.push({
                id: tc.id,
                nameEs: tc.nameEs,
                nameEn: tc.nameEn,
                passed,
                expected: tc.expected,
                actual
              });
            } catch (err) {
              __results__.push({
                id: tc.id,
                nameEs: tc.nameEs,
                nameEn: tc.nameEn,
                passed: false,
                expected: tc.expected,
                actual: undefined,
                error: err && err.message ? err.message : String(err)
              });
            }
          }
          return __results__;\`
        );
        const results = runner(fakeConsole, undefined, undefined, undefined, undefined, tests, deepEqual);
        const durationMs = Math.round(performance.now() - start);
        const passed = results.length === 0 ? true : results.every((r) => r.passed);
        self.postMessage({ status: 'OK', passed, stdout, durationMs, results });
      } catch (err) {
        self.postMessage({
          status: 'ERROR',
          passed: false,
          stdout,
          stderr: err && err.message ? err.message : String(err),
          durationMs: Math.round(performance.now() - start),
          results: []
        });
      }
    };
  `;
}

/**
 * Runs student code in an isolated Web Worker sandbox with strict timeout termination (REQ-084).
 * Works both when apps/sandbox iframe is connected and in standalone/offline PWA mode.
 */
export function executeInSandbox(
  request: Omit<SandboxRunRequest, 'type' | 'requestId'>,
  iframeEl?: HTMLIFrameElement | null,
  sandboxReady?: boolean,
): Promise<SandboxRunResponse> {
  const fullRequest: SandboxRunRequest = {
    type: 'RUN_TESTS',
    requestId: crypto.randomUUID(),
    ...request,
  };

  if (iframeEl?.contentWindow && sandboxReady) {
    return new Promise((resolve) => {
      const timeoutMs =
        fullRequest.language === 'python'
          ? Math.max(fullRequest.timeoutMs, 15000)
          : fullRequest.timeoutMs + 1000;
      const timer = window.setTimeout(() => {
        window.removeEventListener('message', onMsg);
        resolve(runViaLocalWorker(fullRequest));
      }, timeoutMs);

      const onMsg = (ev: MessageEvent) => {
        if (ev.data?.type === 'RUN_RESULT' && ev.data?.requestId === fullRequest.requestId) {
          window.clearTimeout(timer);
          window.removeEventListener('message', onMsg);
          resolve(ev.data as SandboxRunResponse);
        }
      };

      window.addEventListener('message', onMsg);
      iframeEl.contentWindow?.postMessage(fullRequest, '*');
    });
  }

  return runViaLocalWorker(fullRequest);
}

function runViaLocalWorker(request: SandboxRunRequest): Promise<SandboxRunResponse> {
  return new Promise((resolve) => {
    const src = createLocalWorkerSource(request.language);
    const blob = new Blob([src], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const timeoutMs = request.language === 'python' ? Math.max(request.timeoutMs, 14000) : request.timeoutMs;
    const start = performance.now();

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        type: 'RUN_RESULT',
        requestId: request.requestId,
        status: 'TIMEOUT',
        passed: false,
        stdout: [],
        stderr: `Tiempo límite excedido (${timeoutMs}ms). Posible bucle infinito detenido de forma segura.`,
        durationMs: Math.round(performance.now() - start),
        results: [],
      });
    }, timeoutMs);

    worker.onmessage = (ev: MessageEvent) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        type: 'RUN_RESULT',
        requestId: request.requestId,
        ...ev.data,
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        type: 'RUN_RESULT',
        requestId: request.requestId,
        status: 'ERROR',
        passed: false,
        stdout: [],
        stderr: err.message || 'Sandbox error',
        durationMs: Math.round(performance.now() - start),
        results: [],
      });
    };

    const code = request.language === 'typescript' ? stripSimpleTsTypes(request.code) : request.code;
    worker.postMessage({ code, tests: request.tests });
  });
}
