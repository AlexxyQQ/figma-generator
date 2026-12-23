// Shared by the export checks. Plain Node. It reads the TypeScript sources through Vite.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');

/** Markup, quotes and emoji in a name and a font, to prove that nothing in an export can run. */
export const HOSTILE_NAME = '</script><img src=x onerror=alert(1)> "Ünïcode 🎨"';
export const HOSTILE_FONT = `My "Font" 'x'; } body { display:none } /*`;

/** No websocket and no watcher, so several checks can run at once without fighting over a port. */
function startVite() {
  return createServer({
    root,
    configFile: false,
    appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    logLevel: 'error',
  });
}

function renameBodyFont(designSystem, name) {
  const copy = structuredClone(designSystem);
  const old = copy.typography.families.body.name;
  for (const family of Object.values(copy.typography.families)) {
    if (family.name === old) family.name = name;
  }
  for (const { value } of copy.typography.styles) {
    if (value.fontFamily === old) value.fontFamily = name;
  }
  return copy;
}

/** The generator, the presets and the exporters, read from their TypeScript sources. */
export async function loadSources() {
  const server = await startVite();
  const load = (path) => server.ssrLoadModule(path);
  const { findExportTarget } = await load('/packages/exporters/src/code/index.ts');
  const { generate, DOCUMENT_VERSION } = await load('/packages/core/src/index.ts');
  const { PRESETS } = await load('/packages/presets/src/index.ts');
  return { findExportTarget, generate, DOCUMENT_VERSION, PRESETS, close: () => server.close() };
}

/**
 * One design system per style and variant, and one with a hostile name and font. `build` makes an
 * export. Call `close` when done.
 */
export async function loadDesigns() {
  const { findExportTarget, generate, DOCUMENT_VERSION, PRESETS, close } = await loadSources();
  const make = (preset, variant, name) =>
    generate(preset, {
      schemaVersion: DOCUMENT_VERSION,
      name,
      presetId: preset.id,
      variantId: variant.id,
      presetVersion: preset.version,
      changes: {},
    });
  const designs = PRESETS.flatMap((preset) =>
    preset.variants.map((variant) => ({
      label: `${preset.id}-${variant.id}`,
      designSystem: make(preset, variant, `${preset.id} ${variant.id}`),
    })),
  );
  const [first] = PRESETS;
  designs.push({
    label: 'hostile',
    designSystem: renameBodyFont(make(first, first.variants[0], HOSTILE_NAME), HOSTILE_FONT),
  });

  return {
    designs,
    build: (id, designSystem, options) => findExportTarget(id).build(designSystem, options),
    close,
  };
}

export function writeFiles(directory, files) {
  for (const { path, content } of files) {
    const target = join(directory, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

export const workFolder = (name) => mkdtempSync(join(tmpdir(), `${name}-`));

/** Runs a command. When it fails, the error holds everything it printed. */
export function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')} failed in ${cwd}\n${result.stdout}${result.stderr}`,
    );
  }
  return result.stdout;
}
