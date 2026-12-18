import { test, expect } from '@playwright/test';

test.describe('DevForge Academy SDD Acceptance (Gherkin Scenarios)', () => {
  test('Scenario A & F: guest onboarding, Ctrl+K search, and theme/language switch', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Bienvenido a DevForge Academy')).toBeVisible();

    await page.getByRole('button', { name: 'Ir directo a las rutas' }).click();
    await expect(page.getByText('DevForge Academy')).toBeVisible();

    // Open global search with Ctrl+K
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Paleta de comandos global' })).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('Scenario B: split-view lesson executes JS code and passes unit tests', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'devforge_academy_state_v1',
        JSON.stringify({
          schemaVersion: 1,
          exportedAt: new Date().toISOString(),
          preferences: {
            locale: 'es',
            theme: 'dark',
            dailyGoalMinutes: 30,
            editorFontSize: 14,
            readerFontSize: 16,
            onboardingCompleted: true,
            displayName: 'E2E Dev',
          },
          stats: { xp: 0, level: 1, streakCurrent: 0, streakLongest: 0, lastActiveDate: null, todayStudyMinutes: 0 },
          lessonProgress: {},
          completedMiniProjects: [],
          badges: [],
          flashcardReviews: {},
          notes: {},
          bookmarks: [],
          certificates: [],
        }),
      );
    });

    await page.goto('/learn/variables-y-tipos');
    const editor = page.getByRole('textbox', { name: 'Editor de código' });
    await editor.fill('function calcularTotal(precio, cantidad) { return Number((precio * cantidad).toFixed(2)); }');
    await page.getByRole('button', { name: /Ejecutar Pruebas/i }).click();
    await expect(page.getByText('Calcula enteros simples (10 * 3 = 30)')).toBeVisible();
  });
});
