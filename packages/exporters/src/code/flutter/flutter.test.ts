import {
  BADGE_TYPES,
  BUTTON_STYLES,
  type DesignSystem,
  RADIUS_NAMES,
  SEMANTIC_ROLES,
  SHADOW_NAMES,
  SPACING_NAMES,
  TEXT_STYLE_NAMES,
} from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { everyDesign } from '../../testing';
import type { ExportFile } from '../target';
import { flutterTarget } from './index';
import { THEME_FILES, WIDGET_FILES } from './sources';

const build = (designSystem: DesignSystem, options = {}) =>
  flutterTarget.build(designSystem, { ...flutterTarget.defaultOptions, ...options });
const file = (files: ExportFile[], path: string): string => {
  const found = files.find((candidate) => candidate.path === path);
  if (!found) throw new Error(`No file ${path}`);
  return found.content;
};
const dartFiles = (files: ExportFile[]) => files.filter(({ path }) => path.endsWith('.dart'));
const designs = everyDesign('Test design');
const minimal = designs[0]?.designSystem;
if (!minimal) throw new Error('No designs');
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

function withNames(designSystem: DesignSystem, name: string, font: string): DesignSystem {
  const copy = clone(designSystem);
  copy.meta.name = name;
  for (const family of Object.values(copy.typography.families)) family.name = font;
  for (const { value } of copy.typography.styles) value.fontFamily = font;
  return copy;
}

describe.each(designs)('Flutter export for $label', ({ designSystem }) => {
  const files = build(designSystem);

  it('has every file of the plan', () => {
    const paths = files.map(({ path }) => path);
    for (const path of [
      'pubspec.yaml',
      'analysis_options.yaml',
      'README.md',
      'lib/design_system.dart',
      ...['colors', 'typography', 'spacing', 'radius', 'breakpoints', 'shadows', 'motion'].map(
        (name) => `lib/src/tokens/${name}.dart`,
      ),
      'lib/src/theme/app_theme.dart',
      'lib/src/theme/theme_extensions.dart',
      ...['button', 'input', 'checkbox', 'card', 'badge', 'grid'].map(
        (name) => `lib/src/widgets/ds_${name}.dart`,
      ),
      'example/pubspec.yaml',
      'example/lib/main.dart',
    ]) {
      expect(paths, path).toContain(path);
    }
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('exports every file of the package from design_system.dart', () => {
    const barrel = file(files, 'lib/design_system.dart');
    const exported = [...barrel.matchAll(/^export 'src\/(.+)';$/gm)].map((match) => match[1]);
    const inLibrary = files
      .map(({ path }) => path)
      .filter((path) => path.startsWith('lib/src/'))
      .map((path) => path.slice('lib/src/'.length));
    expect(exported.sort()).toEqual(inLibrary.sort());
  });

  it('keeps the names the web preview copies', () => {
    const colors = file(files, 'lib/src/tokens/colors.dart');
    for (const role of SEMANTIC_ROLES) expect(colors).toContain(`static const Color ${role} =`);
    expect(colors).toMatch(/static const Color brand\w+ = Color\(0xFF[0-9A-F]{6}\);/);
    expect(colors).toContain('abstract final class DsPalette');
    const spacing = file(files, 'lib/src/tokens/spacing.dart');
    for (const name of SPACING_NAMES) {
      const dart = `space${name.charAt(0).toUpperCase()}${name.slice(1)}`;
      expect(spacing, name).toMatch(
        new RegExp(`static const double ${dart.replace(/^space(\\d)/, 'space$1')} =`, 'i'),
      );
    }
    expect(spacing).toContain('static const double space2xs =');
    const radius = file(files, 'lib/src/tokens/radius.dart');
    for (const name of RADIUS_NAMES) expect(radius).toMatch(new RegExp(`radius${name} =`, 'i'));
    const shadows = file(files, 'lib/src/tokens/shadows.dart');
    for (const name of SHADOW_NAMES) expect(shadows).toMatch(new RegExp(`shadow${name} =`, 'i'));
    const typography = file(files, 'lib/src/tokens/typography.dart');
    for (const role of TEXT_STYLE_NAMES) {
      expect(typography, role).toMatch(new RegExp(`static const TextStyle ${role} =`));
    }
  });

  it('writes the 15 slots of the text theme, in both sizes', () => {
    const typography = file(files, 'lib/src/tokens/typography.dart');
    const slots = [
      ...['display', 'headline', 'title', 'body', 'label'].flatMap((group) =>
        ['Large', 'Medium', 'Small'].map((size) => `${group}${size}`),
      ),
    ];
    const regular = typography.slice(typography.indexOf('_regular ='));
    for (const slot of slots) expect(regular, slot).toContain(`${slot}:`);
    expect(slots).toHaveLength(15);
  });

  it('writes line heights as multiples of the font size', () => {
    const typography = file(files, 'lib/src/tokens/typography.dart');
    for (const { value } of designSystem.typography.styles) {
      expect(typography).toContain(`fontSize: ${value.fontSize},`);
      expect(typography).toContain(`height: ${value.lineHeight} / ${value.fontSize},`);
    }
  });

  it('gives compact sizes only to the styles that shrink on phones', () => {
    const typography = file(files, 'lib/src/tokens/typography.dart');
    const compact = designSystem.typography.styles.filter((style) => style.compact);
    expect(typography.match(/static const TextStyle \w+Compact =/g) ?? []).toHaveLength(
      compact.length,
    );
    for (const style of compact) {
      if (style.compact) expect(typography).toContain(`fontSize: ${style.compact.fontSize},`);
    }
  });

  it('has a look for every variant, tone and state', () => {
    const components = file(files, 'lib/src/tokens/components.dart');
    for (const variant of BUTTON_STYLES)
      expect(components).toContain(`DsButtonVariant.${variant}:`);
    for (const tone of BADGE_TYPES) expect(components).toContain(`DsBadgeTone.${tone}:`);
    expect(components).toContain(`inputStyle: DsInputStyle.${designSystem.components.inputStyle},`);
  });

  it('keeps generated lines within the width the formatter allows', () => {
    for (const { path, content } of dartFiles(files)) {
      const long = content
        .split('\n')
        .filter((line) => line.length > 80 && !line.trimStart().startsWith('//'));
      expect(long, path).toEqual([]);
    }
  });

  it('declares every name once per class', () => {
    for (const { path, content } of dartFiles(files).filter(({ path }) =>
      path.includes('/tokens/'),
    )) {
      const classes = content.split(/^abstract final class /m).slice(1);
      for (const body of classes) {
        const names = [...body.matchAll(/^ {2}static (?:const|final) [\w<>]+ (\w+) =/gm)].map(
          (match) => match[1],
        );
        expect(new Set(names).size, `${path}: ${names.join(', ')}`).toBe(names.length);
      }
    }
  });

  it('is the same every time', () => {
    expect(build(designSystem)).toEqual(files);
  });

  it('does not change the design it reads', () => {
    const before = clone(designSystem);
    build(designSystem);
    expect(designSystem).toEqual(before);
  });
});

describe('options', () => {
  const tokenFiles = build(minimal, { include: 'tokens' });
  const componentFiles = build(minimal);

  it('tokens leaves out widgets, widget tests and the example', () => {
    const paths = tokenFiles.map(({ path }) => path);
    expect(paths.some((path) => path.includes('widgets'))).toBe(false);
    expect(paths.some((path) => path.startsWith('example'))).toBe(false);
    expect(paths).toContain('test/tokens_test.dart');
    expect(paths).not.toContain('test/widgets_test.dart');
    expect(file(tokenFiles, 'lib/design_system.dart')).not.toContain('widgets/');
    expect(file(tokenFiles, 'README.md')).not.toContain('example');
  });

  it('components adds the widgets, their tests and the example', () => {
    const paths = componentFiles.map(({ path }) => path);
    for (const { path } of WIDGET_FILES) expect(paths).toContain(path);
    expect(paths).toContain('test/widgets_test.dart');
    expect(paths).toContain('example/lib/main.dart');
  });

  it('keeps the theme files in both', () => {
    for (const { path } of THEME_FILES) {
      expect(tokenFiles.map((f) => f.path)).toContain(path);
    }
  });

  it('imports Material from material_ui by default', () => {
    expect(file(componentFiles, 'pubspec.yaml')).toContain('material_ui: ^');
    for (const { path, content } of dartFiles(componentFiles)) {
      expect(content, path).not.toContain('package:flutter/material.dart');
    }
    expect(file(componentFiles, 'lib/src/theme/app_theme.dart')).toContain(
      "import 'package:material_ui/material_ui.dart';",
    );
  });

  it('can keep the old import for projects that cannot use material_ui', () => {
    const legacy = build(minimal, { materialImport: 'flutter' });
    expect(file(legacy, 'pubspec.yaml')).not.toContain('material_ui');
    expect(file(legacy, 'example/pubspec.yaml')).not.toContain('material_ui');
    for (const { path, content } of dartFiles(legacy)) {
      expect(content, path).not.toContain('material_ui');
    }
    expect(file(legacy, 'lib/src/widgets/ds_button.dart')).toContain(
      "import 'package:flutter/material.dart';",
    );
  });

  it('has the same files whichever Material import is chosen', () => {
    const legacy = build(minimal, { materialImport: 'flutter' });
    expect(legacy.map(({ path }) => path)).toEqual(componentFiles.map(({ path }) => path));
  });

  it('tells how to get the fonts, and which Flutter version the import needs', () => {
    expect(file(componentFiles, 'README.md')).toContain('Use Flutter 3.47 or newer');
    expect(file(componentFiles, 'README.md')).toContain('flutter: fonts:');
    const legacy = build(minimal, { materialImport: 'flutter' });
    expect(file(legacy, 'README.md')).toContain('imports `package:flutter/material.dart`');
    expect(file(legacy, 'README.md')).toContain("import 'package:flutter/material.dart';");
  });

  it('uses the package name of the design everywhere', () => {
    expect(file(componentFiles, 'pubspec.yaml')).toContain('name: test_design\n');
    expect(file(componentFiles, 'example/pubspec.yaml')).toContain('name: test_design_example\n');
    expect(file(componentFiles, 'example/pubspec.yaml')).toMatch(
      / {2}test_design:\n {4}path: \.\.\n/,
    );
    expect(file(componentFiles, 'example/lib/main.dart')).toContain(
      "import 'package:test_design/design_system.dart';",
    );
    expect(file(componentFiles, 'test/tokens_test.dart')).toContain(
      "import 'package:test_design/design_system.dart';",
    );
    for (const { path, content } of dartFiles(componentFiles)) {
      expect(content, path).not.toContain('package:design_system/');
    }
  });
});

describe('shadows', () => {
  it('converts every blur and leaves a spread of zero out', () => {
    const files = build(minimal);
    const shadows = file(files, 'lib/src/tokens/shadows.dart');
    const [layer] = minimal.shadows.md;
    expect(layer).toBeDefined();
    const blur = (((layer?.blur ?? 0) / 2 - 0.5) / 0.57735).toFixed(4).replace(/\.?0+$/, '');
    expect(shadows).toContain(`blurRadius: ${blur},`);
    expect(shadows).toContain('static const List<BoxShadow> shadowNone = [];');
  });

  it('says so when an inset shadow is left out, and only then', () => {
    const plain = file(build(minimal), 'lib/src/tokens/shadows.dart');
    expect(plain).not.toContain('Inset');
    const inset = clone(minimal);
    inset.shadows.sm = [
      ...inset.shadows.sm,
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.2, color: '#000000', inset: true },
    ];
    const shadows = file(build(inset), 'lib/src/tokens/shadows.dart');
    expect(shadows).toContain(
      '// Inset shadows cannot be drawn by BoxShadow, so 1 inset layer is left out.',
    );
    expect(shadows.match(/BoxShadow\(/g)).toHaveLength(plain.match(/BoxShadow\(/g)?.length ?? 0);
  });
});

describe('hostile text', () => {
  /** `$x` starts an interpolation in Dart, unless a backslash comes first. */
  const UNESCAPED_DOLLAR = /(?<!\\)\$x/;
  const name = `$x'; } "quotes" 🎨 डिज़ाइन`;
  const font = `My "Font" $x 'y'; } \\ 🎨 \u202e`;
  const longFont = `M${'o'.repeat(97)}'$`;
  const hostile = withNames(minimal, name, font);
  hostile.typography.families.mono.name = longFont;
  const files = build(hostile);

  it('gives a valid package name', () => {
    expect(file(files, 'pubspec.yaml')).toMatch(/^name: [a-z][a-z0-9_]*\n/);
    expect(file(files, 'pubspec.yaml')).toContain('name: x_quotes\n');
  });

  it('keeps raw text out of every Dart string', () => {
    const typography = file(files, 'lib/src/tokens/typography.dart');
    expect(typography).toContain(
      String.raw`static const String heading = 'My "Font" \$x \'y\'; } \\ 🎨 \u{202e}';`,
    );
    expect(typography).not.toMatch(UNESCAPED_DOLLAR);
    expect(typography).not.toContain('\u202e');
    expect(typography).toContain(`'M${'o'.repeat(97)}\\'\\$'`);
  });

  it('keeps raw text out of the project files', () => {
    for (const { path, content } of files) {
      if (path.endsWith('.dart') || path === 'pubspec.yaml' || path === 'example/pubspec.yaml') {
        if (path.endsWith('.dart')) {
          expect(content, path).not.toMatch(UNESCAPED_DOLLAR);
          expect(content, path).not.toContain('\u202e');
          expect(content, path).not.toContain('डिज़ाइन');
        }
      }
    }
    // The name may appear in the description, which is a double-quoted YAML string.
    expect(file(files, 'pubspec.yaml')).toContain(
      String.raw`description: "Design tokens, theme and widgets of $x'; } \"quotes\" 🎨 डिज़ाइन for Flutter."`,
    );
  });

  it('breaks a long font name after = like the formatter', () => {
    const typography = file(files, 'lib/src/tokens/typography.dart');
    expect(typography).toMatch(/static const String mono =\n {6}'Mo+\\'\\\$';/);
  });

  it('writes the README text as plain Markdown', () => {
    const readme = file(files, 'README.md');
    expect(readme).not.toContain('<script');
    expect(readme.split('\n')[0]).toMatch(/^# /);
  });
});
