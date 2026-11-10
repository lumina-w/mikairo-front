import { expect, expectAccessible, test } from './fixtures';

test.describe('weekly report', () => {
  test('opens from the Today banner and shows every section', async ({ page }) => {
    await page.goto('/today');
    await page.getByRole('button', { name: /Tu reporte de la semana \d+ está listo/ }).click();
    await expect(page).toHaveURL(/\/report\/\d{4}-\d{2}-\d{2}$/);
    await expect(page.getByRole('heading', { level: 1, name: /Tu semana \d+/ })).toBeAttached();
    await expect(page.getByText('1 de 2 hábitos cumplieron su mínimo semanal')).toBeVisible();
    await expect(page.getByText(/Cumpliste el mínimo en el 86\s%/)).toBeVisible();
    await expect(page.getByText('Mejor racha')).toBeVisible();
    await expect(page.getByText('12 d', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hábito por hábito' })).toBeVisible();
    await expect(page.getByText('5/7')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Horas planeadas vs. enfoque' })).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: /Empezar la semana \d+/ }).click();
    await expect(page).toHaveURL(/\/today$/);
  });

  test('says when a report does not exist yet', async ({ page }) => {
    await page.goto('/report/2099-01-05');
    await expect(page.getByText('Este reporte todavía no existe.')).toBeVisible();
    await expectAccessible(page);
  });
});

test.describe('archive', () => {
  test('lists the consolidated habit and reactivates it', async ({ page }) => {
    await page.goto('/archive');
    await expect(page.getByRole('heading', { level: 1, name: 'Archivo' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Reading/ })).toBeVisible();
    await expect(page.getByText('31 días')).toBeVisible();
    const keepLogging = page.getByRole('switch', { name: 'Seguir registrando: Reading' });
    await expect(keepLogging).toHaveAttribute('aria-checked', 'true');
    await keepLogging.click();
    await expect(keepLogging).toHaveAttribute('aria-checked', 'false');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Reactivar: Reading' }).click();
    await expect(page.getByText('El archivo está vacío')).toBeVisible();
    await expectAccessible(page);
  });
});
