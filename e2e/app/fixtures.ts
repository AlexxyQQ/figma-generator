import { test as base, expect } from '@playwright/test';

/** Every test starts offline: fonts and other outside requests are refused, so runs are stable. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    await use(context);
  },
});

export { expect };

type Page = import('@playwright/test').Page;

export async function chooseStyle(page: Page, style: string | RegExp = /^Minimal,/) {
  await page.goto('/');
  await page.getByRole('button', { name: style }).first().click();
  await expect(page.getByRole('banner').getByLabel('Design name')).toBeVisible();
}

/** The first primary button in the light preview, which shows most of a design at once. */
export const primaryButton = (page: Page) =>
  page.getByRole('region', { name: 'Light preview' }).locator('.ds-button--primary').first();

export async function setBrandColor(page: Page, hex: string) {
  await page.getByRole('textbox', { name: 'Brand color', exact: true }).fill(hex);
}
