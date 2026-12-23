import type { DesignSystem } from '@dsg/core';
import type { ExportFile, ExportTarget } from '../target';
import {
  ANALYSIS_OPTIONS,
  EXAMPLE_ANALYSIS_OPTIONS,
  examplePubspec,
  type MaterialImport,
  packageNameOf,
  pubspec,
  withMaterial,
  withPackage,
} from './project';
import { flutterReadme } from './readme';
import {
  EXAMPLE_FILES,
  THEME_FILES,
  TOKEN_TEST_FILES,
  WIDGET_FILES,
  WIDGET_TEST_FILES,
} from './sources';
import { colorThemeDart } from './theme/color-theme';
import { breakpointsDart } from './tokens/breakpoints';
import { colorsDart } from './tokens/colors';
import { componentsDart } from './tokens/components';
import { motionDart } from './tokens/motion';
import { radiusDart, shadowsDart, spacingDart } from './tokens/scales';
import { typographyDart } from './tokens/typography';

export interface FlutterTargetOptions {
  /** `components` adds the widgets, an example app and widget tests. `tokens` stops at the theme. */
  include: 'components' | 'tokens';
  /**
   * `material_ui` is where Material lives since Flutter 3.47. `flutter` keeps the old
   * `package:flutter/material.dart` import for projects that cannot use it yet.
   */
  materialImport: MaterialImport;
}

function generatedFiles(designSystem: DesignSystem): ExportFile[] {
  return [
    { path: 'lib/src/tokens/breakpoints.dart', content: breakpointsDart(designSystem) },
    { path: 'lib/src/tokens/colors.dart', content: colorsDart(designSystem) },
    { path: 'lib/src/tokens/components.dart', content: componentsDart(designSystem) },
    { path: 'lib/src/tokens/motion.dart', content: motionDart(designSystem) },
    { path: 'lib/src/tokens/radius.dart', content: radiusDart(designSystem) },
    { path: 'lib/src/tokens/shadows.dart', content: shadowsDart(designSystem) },
    { path: 'lib/src/tokens/spacing.dart', content: spacingDart(designSystem) },
    { path: 'lib/src/tokens/typography.dart', content: typographyDart(designSystem) },
    { path: 'lib/src/theme/color_theme.dart', content: colorThemeDart() },
  ];
}

function barrel(files: readonly ExportFile[]): ExportFile {
  const exports = files
    .map(({ path }) => path)
    .filter((path) => path.startsWith('lib/src/'))
    .sort()
    .map((path) => `export '${path.slice('lib/'.length)}';`);
  return {
    path: 'lib/design_system.dart',
    content: `/// The tokens, theme and widgets of this design.\nlibrary;\n\n${exports.join('\n')}\n`,
  };
}

export const flutterTarget: ExportTarget<FlutterTargetOptions> = {
  id: 'flutter',
  label: 'Flutter',
  defaultOptions: { include: 'components', materialImport: 'material_ui' },
  build(designSystem, { include, materialImport }) {
    const components = include === 'components';
    const packageName = packageNameOf(designSystem);
    const dart = (path: string, content: string): ExportFile => ({
      path,
      content: withPackage(withMaterial(content, materialImport), packageName),
    });
    const library = [
      ...generatedFiles(designSystem),
      ...THEME_FILES.map(({ path, source }) => ({ path, content: source })),
      ...(components ? WIDGET_FILES.map(({ path, source }) => ({ path, content: source })) : []),
    ].map(({ path, content }) => dart(path, content));
    const extras = [
      ...TOKEN_TEST_FILES,
      ...(components ? [...WIDGET_TEST_FILES, ...EXAMPLE_FILES] : []),
    ];
    return [
      { path: 'pubspec.yaml', content: pubspec(designSystem, materialImport) },
      { path: 'analysis_options.yaml', content: ANALYSIS_OPTIONS },
      barrel(library),
      ...library,
      ...extras.map(({ path, source }) => dart(path, source)),
      ...(components
        ? [
            { path: 'example/pubspec.yaml', content: examplePubspec(designSystem, materialImport) },
            { path: 'example/analysis_options.yaml', content: EXAMPLE_ANALYSIS_OPTIONS },
          ]
        : []),
      flutterReadme(designSystem, { packageName, material: materialImport, components }),
    ];
  },
};
