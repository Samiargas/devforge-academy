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

/**
 * Strips light TypeScript type annotations for browser worker execution.
 */
export function stripSimpleTsTypes(code: string): string {
  return code
    .replace(/:\s*(string|number|boolean|any|unknown|void|never)(\[\])?/g, '')
    .replace(/\binterface\s+\w+\s*\{[\s\S]*?\}/g, '')
    .replace(/\btype\s+\w+\s*=\s*[^;]+;/g, '');
}

function buildJsWorkerSource(): string {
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
        // Shadow network & worker globals inside user execution scope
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
        const durationMs = Math.round(performance.now() - start);
        self.postMessage({
          status: 'ERROR',
          passed: false,
          stdout,
          stderr: err && err.message ? err.message : String(err),
          durationMs,
          results: []
        });
      }
    };
  `;
}

function buildPythonWorkerSource(): string {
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
            const actualProxy = await pyodide.runPythonAsync(tc.callExpression);
            const actual = actualProxy && typeof actualProxy.toJs === 'function' ? actualProxy.toJs() : actualProxy;
            const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
            results.push({
              id: tc.id,
              nameEs: tc.nameEs,
              nameEn: tc.nameEn,
              passed,
              expected: tc.expected,
              actual
            });
          } catch (err) {
            results.push({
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
        const durationMs = Math.round(performance.now() - start);
        const passed = results.length === 0 ? true : results.every((r) => r.passed);
        self.postMessage({ status: 'OK', passed, stdout, durationMs, results });
      } catch (err) {
        const durationMs = Math.round(performance.now() - start);
        self.postMessage({
          status: 'ERROR',
          passed: false,
          stdout,
          stderr: err && err.message ? err.message : String(err),
          durationMs,
          results: []
        });
      }
    };
  `;
}

export function runInWorkerSandbox(request: SandboxRunRequest): Promise<SandboxRunResponse> {
  return new Promise((resolve) => {
    const isPython = request.language === 'python';
    const workerSrc = isPython ? buildPythonWorkerSource() : buildJsWorkerSource();
    const blob = new Blob([workerSrc], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const timeoutMs = isPython ? Math.max(request.timeoutMs, 12000) : request.timeoutMs;
    const startedAt = performance.now();

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        type: 'RUN_RESULT',
        requestId: request.requestId,
        status: 'TIMEOUT',
        passed: false,
        stdout: [],
        stderr: `Tiempo límite excedido (${timeoutMs}ms). Verifica si existe un bucle infinito.`,
        durationMs: Math.round(performance.now() - startedAt),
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
        stderr: err.message || 'Sandbox worker error',
        durationMs: Math.round(performance.now() - startedAt),
        results: [],
      });
    };

    const preparedCode =
      request.language === 'typescript' ? stripSimpleTsTypes(request.code) : request.code;
    worker.postMessage({ code: preparedCode, tests: request.tests });
  });
}
