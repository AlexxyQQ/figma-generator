// Builds dist/main.js (runs in Figma's sandbox) and dist/ui.html (one file, script and styles inlined).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('dist', { recursive: true });

// es2017 keeps async/await but rewrites newer syntax the Figma sandbox may not parse.
await build({
  entryPoints: ['src/main.ts'],
  outfile: 'dist/main.js',
  bundle: true,
  format: 'iife',
  target: 'es2017',
  minify: true,
  legalComments: 'none',
});

const ui = await build({
  entryPoints: ['src/ui/ui.ts'],
  write: false,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  legalComments: 'none',
});
const script = ui.outputFiles[0].text.replaceAll('</script', '<\\/script');
const styles = await readFile('src/ui/ui.css', 'utf8');
const template = await readFile('src/ui/ui.html', 'utf8');
const html = template
  .replace('<!--STYLES-->', () => `<style>\n${styles}</style>`)
  .replace('<!--SCRIPT-->', () => `<script>\n${script}</script>`);
await writeFile('dist/ui.html', html);
