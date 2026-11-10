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

  test('asks before signing out', async ({ page }) => {
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('alertdialog', { name: '¿Cerrar sesión?' })).toBeVisible();
  });
});
