// Checks every HTML export: the files are there, the page loads nothing but its own files (and
// fonts), nothing in it can run except docs.js, and every CSS variable it uses is defined.
// It also opens each page in Chromium at 1280px and 375px, so Chromium must be installed
// (`pnpm exec playwright install chromium` in e2e/).
//
//   pnpm exports:html [folder]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { loadDesigns, workFolder, writeFiles } from './lib.mjs';

const work = process.argv[2] ?? workFolder('dsg-html');

const defined = (css) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name));
const used = (text) => [...text.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name);

function checkFiles(label, folder, withComponents) {
  const read = (name) => readFileSync(join(folder, name), 'utf8');
  const html = read('index.html');
  const css = [read('tokens.css'), read('docs.css'), withComponents ? read('components.css') : ''];
  const problems = [];

  const scripts = html.match(/<script\b[^>]*>/g) ?? [];
  if (scripts.length !== 1 || !scripts[0].includes('src="docs.js"')) {
    problems.push(`expected one script, docs.js: ${scripts.join(' ')}`);
  }
  if (/<[^>]+\son\w+\s*=/i.test(html)) problems.push('an event handler attribute');
  if (html.includes('</script><img')) problems.push('unescaped name');
  if (/<style/i.test(html)) problems.push('an inline <style>');
  for (const [, address] of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
    const own = !/^[a-z]+:|^\/\//i.test(address);
    if (!own && !address.startsWith('https://fonts.googleapis.com/css2?')) {
      problems.push(`outside address ${address}`);
    }
  }
  const known = defined(css.join('\n'));
  for (const name of new Set([...used(css.join('\n')), ...used(html)])) {
    if (!known.has(name)) problems.push(`undefined variable ${name}`);
  }
  const classes = new Set(
    [...html.matchAll(/class="(ds-[^"]*)"/g)].flatMap(([, names]) => names.split(' ')),
  );
  for (const name of classes) {
    if (!css.some((sheet) => sheet.includes(`.${name}`))) problems.push(`no style for .${name}`);
  }
  if (problems.length > 0) throw new Error(`${label}: ${[...new Set(problems)].join('; ')}`);
}

async function checkInBrowser(folders) {
  const browser = await chromium.launch();
  for (const { label, folder, theme } of folders) {
    for (const width of [1280, 375]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('dialog', (dialog) => problems.push(`dialog: ${dialog.message()}`));
      page.on('console', (message) => {
        // The font request is refused below, as it would be offline.
        const refused = message.text().startsWith('Failed to load resource');
        if (message.type() === 'error' && !refused) problems.push(message.text());
      });
      await page.route(/^https?:/, (route) => {
        if (!route.request().url().startsWith('https://fonts.googleapis.com/')) {
          problems.push(`request to ${route.request().url()}`);
        }
        return route.abort();
      });
      await page.goto(pathToFileURL(join(folder, 'index.html')).href);
      await page.emulateMedia({ colorScheme: theme });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 0) problems.push(`scrolls sideways by ${overflow}px`);
      if (problems.length > 0) throw new Error(`${label} at ${width}px: ${problems.join('; ')}`);
      await page.close();
    }
  }
  await browser.close();
}

const { designs, build, close } = await loadDesigns();
await close();
const cases = [
  ...designs.map((design) => ({ ...design, options: {} })),
  { ...designs[0], label: 'tokens-only', options: { include: 'tokens', fontUnit: 'px' } },
  { ...designs[0], label: 'no-fonts', options: { googleFonts: false } },
];
const folders = [];
for (const { label, designSystem, options } of cases) {
  const folder = join(work, label);
  writeFiles(folder, build('html', designSystem, options));
  checkFiles(label, folder, options.include !== 'tokens');
  folders.push({ label, folder, theme: folders.length % 2 === 0 ? 'light' : 'dark' });
  console.log(`ok  ${label}`);
}

await checkInBrowser(folders);
console.log(`Opened ${folders.length} pages in Chromium at 1280px and 375px.`);
console.log(`Files are in ${work}`);
