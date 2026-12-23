// Checks that every React export installs, type-checks in strict mode and builds, and that a small
// Vite app can use every component from it.
//
//   pnpm exports:react [folder]
//
// It needs network access for `npm install`, and Chromium (`pnpm exec playwright install chromium`
// in e2e/). Pass a folder to keep the files and look at them.
import { mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from '@playwright/test';
import { loadDesigns, run, workFolder, writeFiles } from './lib.mjs';

const work = process.argv[2] ?? workFolder('dsg-react');
mkdirSync(work, { recursive: true });

const packageName = (folder) => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).name;

const APP_PACKAGE = {
  name: 'consumer-app',
  private: true,
  type: 'module',
  devDependencies: {
    '@types/react': '^19.3.4',
    '@types/react-dom': '^19.3.0',
    react: '^19.3.1',
    'react-dom': '^19.3.1',
    typescript: '^7.1.2',
    vite: '^8.4.5',
  },
};

const APP_TSCONFIG = {
  compilerOptions: {
    target: 'ES2022',
    lib: ['ES2023', 'DOM', 'DOM.Iterable'],
    module: 'ESNext',
    moduleResolution: 'Bundler',
    jsx: 'react-jsx',
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: ['vite/client'],
  },
  include: ['src'],
};

/** An app that uses everything the package exports. */
const appSource = (name, withComponents) => `import { createRoot } from 'react-dom/client';
import { ${withComponents ? 'Badge, Button, Card, CardBody, CardTitle, Checkbox, Input, ' : ''}breakpoints, colors, radius, shadows, spacing, typography, useBreakpoint } from '${name}';
import '${name}/style.css';

function App() {
  const breakpoint = useBreakpoint();
  return (
    <main style={{ padding: spacing.lg, display: 'grid', gap: spacing.md, maxWidth: 640 }}>
      <h1 id="breakpoint">{breakpoint}</h1>
      <p id="facts">{colors.light.primary} {colors.dark.primary} {radius.md} {Object.keys(shadows).length} {typography.bodyMd.fontSize} {breakpoints.length}</p>
      ${
        withComponents
          ? `<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button disabled>Disabled</Button>
      </div>
      <Input label="Email" hint="We send receipts here" placeholder="name@example.com" />
      <Input label="Email, error" defaultValue="name@" error="Enter a full email" />
      <Input label="Locked" defaultValue="Locked" disabled />
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Checkbox label="Off" />
        <Checkbox label="On" defaultChecked />
        <Checkbox label="Mixed" indeterminate />
        <Checkbox label="Disabled" disabled />
      </div>
      <Card>
        <CardTitle>Card title</CardTitle>
        <CardBody>A short description on a raised surface.</CardBody>
      </Card>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Badge>neutral</Badge>
        <Badge tone="brand">brand</Badge>
        <Badge tone="success">success</Badge>
        <Badge tone="warning">warning</Badge>
        <Badge tone="danger">danger</Badge>
        <Badge tone="info">info</Badge>
      </div>`
          : ''
      }
    </main>
  );
}

createRoot(document.body.appendChild(document.createElement('div'))).render(<App />);
`;

const { designs, build, close } = await loadDesigns();
const cases = [
  ...designs.map((design) => ({ ...design, options: {} })),
  { ...designs[0], label: 'tokens-only', options: { include: 'tokens', fontUnit: 'px' } },
];
await close();

const projects = cases.map(({ label, designSystem, options }) => {
  const folder = join(work, 'packages', label);
  writeFiles(folder, build('react', designSystem, options));
  return { label, folder, name: packageName(folder), withComponents: options.include !== 'tokens' };
});

const [firstProject, ...otherProjects] = projects;
console.log(`Installing in ${firstProject.folder}`);
run('npm', ['install', '--no-audit', '--no-fund'], firstProject.folder);
for (const { folder } of otherProjects) {
  symlinkSync(join(firstProject.folder, 'node_modules'), join(folder, 'node_modules'), 'dir');
}

const app = join(work, 'app');
writeFiles(app, [
  { path: 'package.json', content: JSON.stringify(APP_PACKAGE, null, 2) },
  { path: 'tsconfig.json', content: JSON.stringify(APP_TSCONFIG, null, 2) },
  {
    path: 'index.html',
    content:
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>App</title></head><body><script type="module" src="/src/main.tsx"></script></body></html>',
  },
]);
run('npm', ['install', '--no-audit', '--no-fund'], app);

for (const { label, folder, name, withComponents } of projects) {
  run('npx', ['tsc', '--noEmit'], folder);
  run('npm', ['run', 'build'], folder);
  // A packed file is installed like a package from a registry. A linked folder would bring its
  // own copy of React, and the app would then load React twice.
  const [{ filename }] = JSON.parse(
    run('npm', ['pack', '--json', '--pack-destination', work], folder),
  );
  run('npm', ['install', '--no-save', '--no-audit', '--no-fund', join(work, filename)], app);
  writeFiles(app, [{ path: 'src/main.tsx', content: appSource(name, withComponents) }]);
  run('npx', ['tsc', '--noEmit'], app);
  run(
    'npx',
    ['vite', 'build', '--base', './', '--outDir', join(work, 'dist', label), '--emptyOutDir'],
    app,
  );
  console.log(`ok  ${label}`);
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

/** Opens each built app in Chromium: it must render without errors, once with each color mode. */
async function checkInBrowser() {
  const server = createServer((request, response) => {
    const path = join(work, 'dist', request.url === '/' ? '/index.html' : request.url);
    try {
      response.setHeader('content-type', MIME[extname(path)] ?? 'text/plain');
      response.end(readFileSync(path));
    } catch {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address();
  const browser = await chromium.launch();
  for (const { label, withComponents } of projects) {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('dialog', (dialog) => problems.push(`dialog: ${dialog.message()}`));
      await page.emulateMedia({ colorScheme });
      await page.goto(`http://127.0.0.1:${port}/${label}/index.html`);
      await page
        .waitForSelector('#breakpoint', { timeout: 5000 })
        .catch(() => problems.push('nothing rendered'));
      const buttons = await page.locator('.ds-button').count();
      if (withComponents && buttons !== 6) problems.push(`${buttons} buttons`);
      if (problems.length > 0) throw new Error(`${label} (${colorScheme}): ${problems.join('; ')}`);
      await page.close();
    }
  }
  await browser.close();
  server.close();
}

await checkInBrowser();
console.log('Opened every app in Chromium, in light and dark.');
console.log(`All ${projects.length} React exports built. Files are in ${work}`);
