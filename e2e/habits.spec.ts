import { expect, expectAccessible, test } from './fixtures';

test.describe('categories and habits', () => {
  test('creates a category and validates the habit form before saving', async ({ page }) => {
    await page.goto('/categories');
    await page.getByRole('button', { name: 'Nueva categoría' }).first().click();
    await page.getByLabel('Nombre', { exact: true }).fill('Lectura');
    await page.getByRole('radio', { name: 'Violeta' }).click();
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByRole('button', { name: /Lectura/ })).toBeVisible();
    await expectAccessible(page);

    await page.goto('/habits/new');
    await page.getByRole('button', { name: 'Guardar hábito' }).click();
    await expect(page.getByText('Ponle un nombre al hábito.')).toBeVisible();
    await expect(page.getByLabel('Título corto', { exact: true })).toBeFocused();
    await page.getByLabel('Título corto', { exact: true }).fill('Leer 20 páginas');
    await expect(page.getByRole('heading', { name: 'Leer 20 páginas' })).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Guardar hábito' }).click();
    await expect(page).toHaveURL(/\/today$/);
  });

  test('shows the habit detail with KPIs, heatmap and actions', async ({ page }) => {
    await page.goto('/habits/3f2e1d0c-9b8a-4765-8432-10fedcba9876');
    await expect(page.getByRole('heading', { level: 1, name: 'Drink water' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Últimos 6 meses' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Archivar' })).toBeVisible();
    await page.getByRole('button', { name: 'Eliminar' }).click();
    await expect(page.getByRole('alertdialog', { name: /Eliminar Drink water/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Archivar en su lugar' })).toBeFocused();
    await expectAccessible(page);
  });
});
