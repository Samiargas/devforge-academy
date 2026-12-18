import { describe, expect, it, afterAll } from 'vitest';
import { buildApp } from '../../apps/api/src/app.js';

describe('SDD API Integration Tests (@devforge/api)', async () => {
  const app = await buildApp();

  afterAll(async () => {
    await app.close();
  });

  it('REQ-075, REQ-078: exposes /api/health and OpenAPI JSON spec', async () => {
    const health = await app.inject({ method: 'GET', url: '/api/health' });
    expect(health.statusCode).toBe(200);
    expect(health.json().status).toBe('ok');

    const docs = await app.inject({ method: 'GET', url: '/api/docs/json' });
    expect(docs.statusCode).toBe(200);
    expect(docs.json().openapi).toBe('3.1.0');
  });

  it('REQ-011, REQ-020: serves 7 paths and grades placement test', async () => {
    const pathsRes = await app.inject({ method: 'GET', url: '/api/paths' });
    expect(pathsRes.statusCode).toBe(200);
    expect(pathsRes.json().paths).toHaveLength(7);

    const pt = await app.inject({
      method: 'POST',
      url: '/api/placement-test',
      payload: { answers: [{ questionId: 'pt-1', answer: '8' }] },
    });
    expect(pt.statusCode).toBe(200);
    expect(pt.json().level).toBe('BEGINNER');
  });

  it('REQ-036: degrades gracefully on /api/ai/tutor without GEMINI_API_KEY', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/ai/tutor',
      payload: {
        lessonSlug: 'variables-y-tipos',
        lessonTitle: 'Variables, Constantes y Tipos de Datos',
        question: '¿Por qué me sale TypeError?',
        errorOutput: 'TypeError: Cannot read properties of undefined',
        locale: 'es',
        mode: 'ERROR_EXPLAIN',
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.content).toContain('TypeError');
    expect(['gemini', 'local-fallback']).toContain(body.providerMode);
  });

  it('REQ-069, REQ-087: blocks unauthenticated access to /api/admin/analytics with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/admin/analytics' });
    expect(res.statusCode).toBe(401);
  });
});
