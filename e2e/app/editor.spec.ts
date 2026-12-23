import { chooseStyle, expect, primaryButton, setBrandColor, test } from './fixtures';

test('a style opens and its changes show in the preview', async ({ page }) => {
  await chooseStyle(page);
  const button = primaryButton(page);
  const before = {
    color: await button.evaluate((node) => getComputedStyle(node).backgroundColor),
    height: await button.evaluate((node) => getComputedStyle(node).height),
    size: await button.evaluate((node) => getComputedStyle(node).fontSize),
  };

  await setBrandColor(page, '#ff0000');
  await expect(button).not.toHaveCSS('background-color', before.color);

  await page.getByRole('button', { name: /^Typography/ }).click();
  await page.getByRole('slider', { name: 'Base size' }).fill('20');
  await expect(button).not.toHaveCSS('font-size', before.size);

  await page.getByRole('button', { name: /^Spacing/ }).click();
  await page.getByRole('radio', { name: 'Roomy' }).check({ force: true });
  await expect(button).not.toHaveCSS('height', before.height);
});

test('a layout change reaches the grid drawn over the preview', async ({ page }) => {
  await chooseStyle(page);
  await page.getByRole('checkbox', { name: 'Show grid' }).check({ force: true });
  const label = page.locator('[aria-hidden="true"] > span:last-child', { hasText: ' columns · ' });
  await expect(label).toBeVisible();
  const [, breakpoint] = /^(.+?) · \d+ columns/.exec((await label.textContent()) ?? '') ?? [];

  await page.getByRole('button', { name: /^Layout/ }).click();
  await page.getByRole('button', { name: new RegExp(`^${breakpoint}\\b`) }).click();
  await page.getByRole('textbox', { name: 'Columns' }).fill('5');
  await expect(label).toContainText(`${breakpoint} · 5 columns`);
});

test('undo and redo walk through the changes, by button and by keyboard', async ({ page }) => {
  await chooseStyle(page);
  const button = primaryButton(page);
  const original = await button.evaluate((node) => getComputedStyle(node).backgroundColor);
  await setBrandColor(page, '#ff0000');
  await expect(button).not.toHaveCSS('background-color', original);
  const changed = await button.evaluate((node) => getComputedStyle(node).backgroundColor);

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(button).toHaveCSS('background-color', original);
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(button).toHaveCSS('background-color', changed);

  await page.getByRole('tab', { name: 'Foundations' }).focus();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(button).toHaveCSS('background-color', original);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(button).toHaveCSS('background-color', changed);
});

test('a reload keeps the work', async ({ page }) => {
  await chooseStyle(page);
  await page.getByLabel('Design name').fill('Reload test');
  await setBrandColor(page, '#ff0000');
  const color = await primaryButton(page).evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );

  await page.reload();
  await expect(page.getByText('Last design:')).toContainText('Reload test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(primaryButton(page)).toHaveCSS('background-color', color);
});

test('dark mode and the site theme switch', async ({ page }) => {
  await chooseStyle(page);
  const light = page.getByRole('region', { name: 'Light preview' });
  const lightBackground = await light.evaluate((node) => getComputedStyle(node).backgroundColor);

  await page.getByRole('radio', { name: 'Dark', exact: true }).check({ force: true });
  const dark = page.getByRole('region', { name: 'Dark preview' });
  await expect(dark).toBeVisible();
  await expect(dark).not.toHaveCSS('background-color', lightBackground);
  await page.getByRole('radio', { name: 'Side by side' }).check({ force: true });
  await expect(light).toBeVisible();
  await expect(dark).toBeVisible();

  const pageVariables = () =>
    page.evaluate(() =>
      Array.from(document.documentElement.style).filter((n) => n.startsWith('--')),
    );
  await expect.poll(pageVariables).not.toHaveLength(0);
  await page.getByRole('radio', { name: 'Neutral' }).check({ force: true });
  await expect.poll(pageVariables).toHaveLength(0);
  await page.getByRole('radio', { name: 'Match my design' }).check({ force: true });
  await expect.poll(pageVariables).not.toHaveLength(0);
});
