import { type DesignSystem, resolveColor, SEMANTIC_ROLES, type SemanticRole } from '@dsg/core';
import { assignment, dartColor, dartFile, dartName, distinct, docComment } from '../dart';
import { GENERATED } from '../header';

/** Where each color of a palette is named, so roles can point at it instead of repeating a hex. */
type PaletteNames = Map<string, string>;

function paletteNames({ palettes }: DesignSystem): PaletteNames {
  const entries = Object.entries(palettes).flatMap(([palette, steps]) =>
    Object.keys(steps).map((step) => ({
      key: `${palette}/${step}`,
      name: dartName(palette, step),
    })),
  );
  const names = distinct(entries.map((entry) => entry.name));
  return new Map(entries.map((entry, index) => [entry.key, names[index] ?? entry.name]));
}

function palette(designSystem: DesignSystem, names: PaletteNames): string {
  const members = Object.entries(designSystem.palettes).flatMap(([name, steps]) =>
    Object.entries(steps).map(([step, hex]) =>
      assignment(`static const Color ${names.get(`${name}/${step}`)}`, dartColor(hex)),
    ),
  );
  return [
    docComment('Every shade of every palette. UI code usually reads the roles in `DsColors`.'),
    'abstract final class DsPalette {',
    ...members,
    '}',
  ].join('\n');
}

function roleValue(designSystem: DesignSystem, names: PaletteNames, mode: 'light' | 'dark') {
  return (role: SemanticRole): string => {
    const ref = designSystem.semantic[mode][role];
    const name = ref && names.get(`${ref.palette}/${ref.step}`);
    if (name) return `DsPalette.${name}`;
    return dartColor(resolveColor(designSystem.palettes, ref));
  };
}

function roles(
  className: string,
  summary: string,
  designSystem: DesignSystem,
  names: PaletteNames,
  mode: 'light' | 'dark',
): string {
  const value = roleValue(designSystem, names, mode);
  return [
    docComment(summary),
    `abstract final class ${className} {`,
    ...SEMANTIC_ROLES.map((role) => assignment(`static const Color ${role}`, value(role))),
    '}',
  ].join('\n');
}

function roleEnum(): string {
  return [
    docComment('The name of a color in `DsColorScheme`. Components refer to colors by role.'),
    'enum DsColorRole {',
    ...SEMANTIC_ROLES.map((role) => `  ${role},`),
    '}',
  ].join('\n');
}

/** `lib/src/tokens/colors.dart`. */
export function colorsDart(designSystem: DesignSystem): string {
  const names = paletteNames(designSystem);
  return dartFile(
    GENERATED,
    ["import 'package:flutter/widgets.dart';"],
    [
      palette(designSystem, names),
      roles(
        'DsColors',
        'Colors by role in light mode. Read them as `context.dsColors` in a UI that has a dark mode.',
        designSystem,
        names,
        'light',
      ),
      roles('DsColorsDark', 'The same roles in dark mode.', designSystem, names, 'dark'),
      roleEnum(),
    ].join('\n\n'),
  );
}
