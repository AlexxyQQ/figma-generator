import { chooseStyle, expect, test } from './fixtures';

test.use({ viewport: { width: 375, height: 800 } });

const scrollsSideways = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

test('nothing scrolls sideways at 375px', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Start with a style' })).toBeVisible();
  expect(await scrollsSideways(page), 'gallery').toBe(false);

  await chooseStyle(page);
  expect(await scrollsSideways(page), 'editor, preview').toBe(false);
  await page.getByRole('radio', { name: 'Controls' }).check({ force: true });
  expect(await scrollsSideways(page), 'editor, controls').toBe(false);

  await page.getByRole('button', { name: 'Export' }).click();
  const picker = page.getByLabel('Export to');
  for (const target of ['Figma', 'HTML and CSS', 'React', 'Flutter', 'Tailwind CSS']) {
    await picker.selectOption({ label: target });
    expect(await scrollsSideways(page), `export window, ${target}`).toBe(false);
    const dialog = await page.getByRole('dialog').boundingBox();
    expect(dialog?.x).toBeGreaterThanOrEqual(0);
    expect((dialog?.x ?? 0) + (dialog?.width ?? 0)).toBeLessThanOrEqual(375);
  }
});
