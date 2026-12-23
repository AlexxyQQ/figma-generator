import { unzipSync } from 'fflate';
import { chooseStyle, expect, test } from './fixtures';

const CODE_TARGETS = [
  'HTML and CSS',
  'React',
  'Flutter',
  'CSS',
  'Tailwind CSS',
  'Design tokens (DTCG)',
];

test.beforeEach(async ({ page }) => {
  await chooseStyle(page);
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(page.getByRole('dialog', { name: 'Export' })).toBeVisible();
});

/** The files named in the list, with their folders: what the person sees before downloading. */
async function listedFiles(page: import('@playwright/test').Page): Promise<string[]> {
  return page.getByRole('navigation', { name: 'Files' }).evaluate((nav) =>
    Array.from(nav.querySelectorAll('ul')).flatMap((list) => {
      const folder =
        list.getAttribute('aria-label') === 'Top folder' ? '' : list.getAttribute('aria-label');
      return Array.from(list.querySelectorAll('button')).map((b) => `${folder}${b.textContent}`);
    }),
  );
}

test('every export target opens and lists its files', async ({ page }) => {
  const picker = page.getByLabel('Export to');
  await expect(picker.locator('option')).toHaveText(['Figma', ...CODE_TARGETS]);
  for (const target of CODE_TARGETS) {
    await picker.selectOption({ label: target });
    await expect(page.getByRole('navigation', { name: 'Files' })).toBeVisible();
    expect((await listedFiles(page)).length).toBeGreaterThan(0);
    await expect(page.getByRole('region', { name: /^Contents of / })).not.toBeEmpty();
  }
});

test('the zip holds the files the list shows', async ({ page }) => {
  await page.getByLabel('Export to').selectOption({ label: 'React' });
  const shown = await listedFiles(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download .zip' }).click();
  const file = await download;

  const entries = unzipSync(new Uint8Array(await readAll(await file.createReadStream())));
  const inZip = Object.keys(entries)
    .filter((name) => !name.endsWith('/'))
    .map((name) => name.slice(name.indexOf('/') + 1));
  expect(inZip.sort()).toEqual(shown.sort());
  await expect(page.getByRole('status').filter({ hasText: 'Downloaded' })).toContainText(
    `${shown.length} files`,
  );
});

async function readAll(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

test('Copy for Figma puts valid JSON on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy for Figma' }).click();
  await expect(page.getByText('Copied to the clipboard.')).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const payload = JSON.parse(text);
  expect(payload).toBeInstanceOf(Object);
  expect(Object.keys(payload).length).toBeGreaterThan(0);
});

test('the whole export path works with the keyboard only', async ({ page }) => {
  const picker = page.getByLabel('Export to');
  await picker.focus();
  await page.keyboard.type('React');
  await expect(picker).toHaveValue('react');

  const zip = page.getByRole('button', { name: 'Download .zip' });
  for (
    let presses = 0;
    presses < 60 && !(await zip.evaluate((n) => n === document.activeElement));
    presses++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(zip).toBeFocused();
  const download = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  expect((await download).suggestedFilename()).toMatch(/\.zip$/);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Export' })).toBeFocused();
});
