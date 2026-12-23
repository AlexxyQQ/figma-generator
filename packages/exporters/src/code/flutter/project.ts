import type { DesignSystem } from '@dsg/core';
import { dartPackageName } from '../safe-names';
import { oneLine, yamlString } from '../safe-text';

/** Which Material import the Dart files use. */
export type MaterialImport = 'material_ui' | 'flutter';

/** Flutter 3.47 deprecated `package:flutter/material.dart`, which moved to the `material_ui` package. */
const MATERIAL_UI_IMPORT = 'package:material_ui/material_ui.dart';
const FLUTTER_IMPORT = 'package:flutter/material.dart';

/** What the static Dart files call the package until the real name is known. */
const SOURCE_PACKAGE = 'design_system';

interface Versions {
  sdk: string;
  flutter: string;
}

const VERSIONS: Record<MaterialImport, Versions> = {
  material_ui: { sdk: '^3.13.0', flutter: '>=3.47.0' },
  flutter: { sdk: '^3.8.0', flutter: '>=3.32.0' },
};

const MATERIAL_UI_VERSION = '^1.14.0';
const LINTS_VERSION = '^6.0.0';

export const packageNameOf = ({ meta }: DesignSystem): string => dartPackageName(meta.name);

/** Dart files are written for `material_ui`. The old import is a plain swap. */
export function withMaterial(source: string, material: MaterialImport): string {
  return material === 'flutter' ? source.replaceAll(MATERIAL_UI_IMPORT, FLUTTER_IMPORT) : source;
}

export function withPackage(source: string, packageName: string): string {
  return source.replaceAll(`package:${SOURCE_PACKAGE}/`, `package:${packageName}/`);
}

function environment(material: MaterialImport): string {
  const { sdk, flutter } = VERSIONS[material];
  return ['environment:', `  sdk: ${sdk}`, `  flutter: "${flutter}"`].join('\n');
}

function dependencies(material: MaterialImport, extra: readonly string[] = []): string {
  return [
    'dependencies:',
    '  flutter:',
    '    sdk: flutter',
    ...(material === 'material_ui' ? [`  material_ui: ${MATERIAL_UI_VERSION}`] : []),
    ...extra,
  ].join('\n');
}

function devDependencies(withTests: boolean): string {
  return [
    'dev_dependencies:',
    `  flutter_lints: ${LINTS_VERSION}`,
    ...(withTests ? ['  flutter_test:', '    sdk: flutter'] : []),
  ].join('\n');
}

export function pubspec(designSystem: DesignSystem, material: MaterialImport): string {
  const description = `Design tokens, theme and widgets of ${oneLine(designSystem.meta.name)} for Flutter.`;
  return `${[
    [
      `name: ${packageNameOf(designSystem)}`,
      `description: ${yamlString(description)}`,
      'version: 0.1.0',
      'publish_to: none',
    ].join('\n'),
    environment(material),
    dependencies(material),
    devDependencies(true),
  ].join('\n\n')}\n`;
}

export function examplePubspec(designSystem: DesignSystem, material: MaterialImport): string {
  const name = packageNameOf(designSystem);
  return `${[
    [
      `name: ${name}_example`,
      `description: ${yamlString('A small app that shows every token and widget.')}`,
      'publish_to: none',
    ].join('\n'),
    environment(material),
    dependencies(material, [`  ${name}:`, '    path: ..']),
    devDependencies(false),
    ['flutter:', '  uses-material-design: true'].join('\n'),
  ].join('\n\n')}\n`;
}

/**
 * The formatter keeps the trailing commas of the generated code, so formatting the files again
 * changes nothing.
 */
export const ANALYSIS_OPTIONS = `include: package:flutter_lints/flutter.yaml

formatter:
  trailing_commas: preserve
`;

export const EXAMPLE_ANALYSIS_OPTIONS = 'include: ../analysis_options.yaml\n';
