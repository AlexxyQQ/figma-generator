import { chooseStyle, expect, test } from './fixtures';

// Fonts and anti-aliasing differ between macOS and Linux, so there are no image baselines to
// compare against. The tests check computed styles of the components, which are the same
// everywhere, and save a picture of each style in light and dark for people to look at. CI uploads
// the pictures from e2e/screenshots as an artifact.
const STYLES = ['Minimal', 'Material', 'Carbon', 'Cupertino'];

for (const style of STYLES) {
  test(`${style} draws its components in light and dark`, async ({ page }) => {
    await chooseStyle(page, new RegExp(`^${style}`));
    await page.getByRole('radio', { name: 'Side by side' }).check({ force: true });

    for (const mode of ['Light', 'Dark']) {
      const frame = page.getByRole('region', { name: `${mode} preview` });
      const button = frame.locator('.ds-button--primary').first();
      const input = frame.locator('.ds-input').first();
      const colors = await button.evaluate((node) => {
        const { backgroundColor, color, height, borderRadius } = getComputedStyle(node);
        return { backgroundColor, color, height, borderRadius };
      });
      expect(colors.backgroundColor, `${mode} button fill`).not.toBe('rgba(0, 0, 0, 0)');
      expect(colors.backgroundColor, `${mode} button text`).not.toBe(colors.color);
      expect(Number.parseFloat(colors.height), `${mode} button height`).toBeGreaterThan(20);
      await expect(input, `${mode} input`).toBeVisible();
      await expect(frame).toHaveCSS('background-color', /rgb/);
    }

    await page.screenshot({
      path: `screenshots/${style.toLowerCase()}.png`,
    });
  });
}
