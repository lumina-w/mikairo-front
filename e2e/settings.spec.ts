import { expect, expectAccessible, test } from './fixtures';

test.describe('settings', () => {
  test('changes preferences and opens every section', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeVisible();
    await expectAccessible(page);
    for (const path of [
      'calendar',
      'notifications',
      'focus',
      'import',
      'privacy',
      'sessions',
      'sync',
    ]) {
      await page.goto(`/settings/${path}`);
      await expect(page.locator('main')).toBeVisible();
      await expectAccessible(page);
    }
    await page.goto('/settings');
    await page.getByRole('radio', { name: 'Oscuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('saves the device alerts on the account', async ({ page }) => {
    await page.goto('/settings/notifications');
    await expect(page.getByText('Lunes, 9:00')).toBeVisible();
    const report = page.getByRole('switch', { name: 'Reporte semanal' });
    await expect(report).toHaveAttribute('aria-checked', 'true');
    await report.click();
    // The server copy of PATCH /me (the mock echoes it) keeps the switch off.
    await expect(report).toHaveAttribute('aria-checked', 'false');
    await expect(
      page.getByRole('switch', { name: 'Fin de enfoque y de descanso' }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  test('asks before signing out', async ({ page }) => {
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('alertdialog', { name: '¿Cerrar sesión?' })).toBeVisible();
  });
});
