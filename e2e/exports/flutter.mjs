// Checks that every Flutter export is formatted, analyzes with no issues and passes its own tests.
// It writes each export to a temporary folder and runs `flutter pub get`, `dart format`,
// `flutter analyze` and `flutter test` in it, so it needs Flutter and network access for pub.
//
//   pnpm exports:flutter [folder] [--only <text>] [--build-web]
//
// Pass a folder to keep the files. `--only` runs the cases whose name has that text. `--build-web`
// also builds the example app for the web, which takes a while.
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { loadSources, workFolder, writeFiles } from './lib.mjs';

const root = resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const option = (name) => args.includes(name);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const folderArg = args.find((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--only');

/** Quotes, `$`, markup and emoji in the name and the fonts, and a font name of the longest size. */
const HOSTILE_NAME = `$x'; } "quotes" 🎨 डिज़ाइन`;
const HOSTILE_FONTS = [
  String.raw`My "Font" $x 'y'; } \ 🎨 </script> ${'$'}{danger}`,
  `M${'o'.repeat(97)}'$`,
];

function run(command, commandArgs, cwd) {
  const result = spawnSync(command, commandArgs, { cwd, encoding: 'utf8' });
  return { ok: result.status === 0, output: `${result.stdout}${result.stderr}` };
}

function hasFlutter() {
  return run('flutter', ['--version'], root).ok;
}

/** Gives every font of the design a new name. Styles that shared a font keep sharing it. */
function withFonts(designSystem, names) {
  const copy = structuredClone(designSystem);
  const renamed = new Map();
  for (const family of Object.values(copy.typography.families)) {
    if (!renamed.has(family.name)) renamed.set(family.name, names[renamed.size % names.length]);
  }
  for (const family of Object.values(copy.typography.families))
    family.name = renamed.get(family.name);
  for (const { value } of copy.typography.styles) value.fontFamily = renamed.get(value.fontFamily);
  return copy;
}

async function loadCases() {
  const { findExportTarget, generate, DOCUMENT_VERSION, PRESETS, close } = await loadSources();
  const make = (preset, name) =>
    generate(preset, {
      schemaVersion: DOCUMENT_VERSION,
      name,
      presetId: preset.id,
      variantId: preset.variants[0].id,
      presetVersion: preset.version,
      changes: {},
    });
  const target = findExportTarget('flutter');
  const cases = PRESETS.map((preset) => ({
    name: preset.id,
    files: target.build(make(preset, `${preset.name} design`), {}),
  }));
  const [first] = PRESETS;
  const hostile = withFonts(make(first, HOSTILE_NAME), HOSTILE_FONTS);
  cases.push(
    { name: 'hostile', files: target.build(hostile, {}) },
    { name: 'tokens-only', files: target.build(make(first, 'Tokens'), { include: 'tokens' }) },
    {
      name: 'old-material-import',
      files: target.build(make(first, 'Old import'), { materialImport: 'flutter' }),
      // Flutter 3.47 and newer report the old import as deprecated, which is the point of the option.
      allowOnly: 'deprecated_member_use',
    },
  );
  return { cases, close };
}

function steps({ allowOnly }, hasExample) {
  const analyze = ['analyze', ...(allowOnly ? ['--no-fatal-infos'] : [])];
  return [
    ['flutter', ['pub', 'get'], '.'],
    ...(hasExample ? [['flutter', ['pub', 'get'], 'example']] : []),
    ['dart', ['format', '--output=none', '--set-exit-if-changed', '.'], '.'],
    ['flutter', analyze, '.'],
    ['flutter', ['test'], '.'],
  ];
}

/** Every issue of `analyze` must be of the allowed kind. */
function onlyAllowedIssues(output, allowed) {
  const issues = output.split('\n').filter((line) => /^\s+(info|warning|error) •/.test(line));
  return issues.every((line) => line.includes(allowed));
}

function check(folder, testCase) {
  const hasExample = testCase.files.some(({ path }) => path === 'example/pubspec.yaml');
  for (const [command, commandArgs, where] of steps(testCase, hasExample)) {
    const result = run(command, commandArgs, join(folder, where));
    const analysis = commandArgs[0] === 'analyze' && testCase.allowOnly;
    if (analysis ? !onlyAllowedIssues(result.output, testCase.allowOnly) : !result.ok) {
      throw new Error(`${command} ${commandArgs.join(' ')} failed in ${where}\n${result.output}`);
    }
  }
  if (option('--build-web') && hasExample) buildWeb(join(folder, 'example'));
}

function buildWeb(folder) {
  for (const [command, commandArgs] of [
    ['flutter', ['create', '.', '--platforms=web', '--suppress-analytics']],
    ['flutter', ['build', 'web']],
  ]) {
    const result = run(command, commandArgs, folder);
    if (!result.ok) throw new Error(`${command} ${commandArgs.join(' ')} failed\n${result.output}`);
  }
}

if (!hasFlutter()) {
  console.log('Skipped: Flutter is not installed, so the Flutter exports were not checked.');
  process.exit(0);
}

const work = folderArg ?? workFolder('dsg-flutter');
const { cases, close } = await loadCases();
await close();
const failures = [];
for (const testCase of cases.filter(({ name }) => name.includes(only))) {
  const folder = join(work, testCase.name);
  writeFiles(folder, testCase.files);
  try {
    check(folder, testCase);
    console.log(`ok   ${testCase.name}`);
  } catch (error) {
    failures.push(testCase.name);
    console.log(`FAIL ${testCase.name}\n${error.message}`);
  }
}
console.log(`Files are in ${work}`);
process.exit(failures.length > 0 ? 1 : 0);
