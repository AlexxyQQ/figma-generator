import { readFileSync } from 'node:fs';
import { chooseStyle, expect, primaryButton, setBrandColor, test } from './fixtures';

const v1Links: { name: string; text: string }[] = JSON.parse(
  readFileSync(
    new URL('../../packages/core/src/transfer/fixtures/v1-links.json', import.meta.url),
    'utf8',
  ),
);

test('a share link opens the same design in a fresh browser', async ({ page, browser }) => {
  await chooseStyle(page, /^Carbon/);
  await page.getByLabel('Design name').fill('Shared design');
  await setBrandColor(page, '#ff0000');
  const color = await primaryButton(page).evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );
  await page.getByRole('button', { name: 'Share' }).click();
  const link = await page.getByRole('textbox', { name: 'Link' }).inputValue();

  const stranger = await browser.newContext();
  await stranger.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  const other = await stranger.newPage();
  await other.goto(link);
  await expect(other.getByLabel('Design name')).toHaveValue('Shared design');
  await expect(primaryButton(other)).toHaveCSS('background-color', color);
  await expect(other).not.toHaveURL(/#design=/);
  await stranger.close();
});

test('a link from version 1 still opens', async ({ page }) => {
  const link = v1Links.find(({ name }) => name === 'minimal/default/changed');
  if (!link) throw new Error('The fixture has no changed Minimal link.');
  await page.goto(`/#design=${link.text}`);
  await expect(page.getByLabel('Design name')).toHaveValue('Minimal Default');
  // The link set the heading font, so the editor must have read the old document.
  await page.getByRole('button', { name: /^Typography/ }).click();
  await expect(page.getByRole('combobox', { name: 'Heading font' })).toHaveValue('Lora');
});

test('a damaged link says so and leaves the gallery usable', async ({ page }) => {
  await page.goto('/#design=not-a-design');
  await expect(page.getByText('damaged or incomplete')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start with a style' })).toBeVisible();
});
