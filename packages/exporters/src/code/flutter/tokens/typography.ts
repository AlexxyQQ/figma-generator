import {
  type DesignSystem,
  type FontSlot,
  TEXT_STYLE_NAMES,
  type TextSize,
  type TextStyleName,
  type TypeStyle,
} from '@dsg/core';
import { dartString } from '../../safe-text';
import {
  assignment,
  call,
  dartFile,
  dartName,
  dartNumber,
  distinct,
  docComment,
  separated,
} from '../dart';
import { GENERATED } from '../header';

/** The slots of Material's `TextTheme`, and the role each one falls back to. */
const TEXT_THEME_SLOTS: readonly (readonly [string, TextStyleName])[] = [
  ['displayLarge', 'display'],
  ['displayMedium', 'display'],
  ['displaySmall', 'headingLg'],
  ['headlineLarge', 'headingLg'],
  ['headlineMedium', 'headingMd'],
  ['headlineSmall', 'headingSm'],
  ['titleLarge', 'headingSm'],
  ['titleMedium', 'label'],
  ['titleSmall', 'label'],
  ['bodyLarge', 'bodyLg'],
  ['bodyMedium', 'bodyMd'],
  ['bodySmall', 'bodySm'],
  ['labelLarge', 'label'],
  ['labelMedium', 'caption'],
  ['labelSmall', 'caption'],
];

interface Names {
  /** Dart name of each style of the scale, by style id. */
  styles: Map<string, string>;
  /** Dart name of the compact version, by style id. */
  compact: Map<string, string>;
}

/**
 * The style's own scale keeps its own names, such as `displayLarge`. The nine fixed roles are
 * names too, and win when a style of the scale has the same name but is not that role's style.
 */
function styleNames({ typography }: DesignSystem): Names {
  const roleTargets = new Map(Object.entries(typography.roles).map(([role, id]) => [role, id]));
  const wanted = typography.styles.map(({ id }) => {
    const name = dartName(id);
    return roleTargets.has(name) && roleTargets.get(name) !== id ? `${name}Style` : name;
  });
  const withCompact = typography.styles.filter(({ compact }) => compact);
  const all = distinct([...wanted, ...withCompact.map(({ id }) => `${dartName(id)}Compact`)]);
  const styles = new Map(typography.styles.map(({ id }, index) => [id, all[index] ?? id]));
  const compact = new Map(
    withCompact.map(({ id }, index) => [id, all[typography.styles.length + index] ?? id]),
  );
  return { styles, compact };
}

const HEADING_ROLES = ['display', 'headingLg', 'headingMd', 'headingSm'] as const;

/**
 * `DsFonts.heading` when the style uses the heading font, and so on. Fonts that share a name are
 * told apart by what the style is for, so body text reads `DsFonts.body`.
 */
function familyReference(designSystem: DesignSystem, style: TypeStyle): string {
  const { families } = designSystem.typography;
  const isHeading = HEADING_ROLES.some((role) => designSystem.typography.roles[role] === style.id);
  const slots: FontSlot[] = isHeading ? ['heading', 'body', 'mono'] : ['body', 'heading', 'mono'];
  const slot = slots.find((candidate) => families[candidate].name === style.value.fontFamily);
  return slot ? `DsFonts.${slot}` : dartString(style.value.fontFamily);
}

function textStyle(designSystem: DesignSystem, style: TypeStyle, size: TextSize): string {
  const { fontSize, lineHeight, letterSpacing } = size;
  return call(
    'TextStyle',
    [
      `fontFamily: ${familyReference(designSystem, style)}`,
      `fontSize: ${dartNumber(fontSize)}`,
      `fontWeight: FontWeight.w${style.value.fontWeight}`,
      // Flutter takes the line height as a multiple of the font size.
      `height: ${dartNumber(lineHeight)} / ${dartNumber(fontSize)}`,
      `letterSpacing: ${dartNumber(letterSpacing)}`,
    ],
    '  ',
  );
}

function fontsClass(designSystem: DesignSystem): string {
  const slots: FontSlot[] = ['heading', 'body', 'mono'];
  return [
    docComment('Font families of the design. The font files are not part of this package.'),
    'abstract final class DsFonts {',
    ...slots.map((slot) =>
      assignment(
        `static const String ${slot}`,
        dartString(designSystem.typography.families[slot].name),
      ),
    ),
    '}',
  ].join('\n');
}

function themeOf(
  designSystem: DesignSystem,
  names: Names,
  name: string,
  useCompact: boolean,
): string {
  const slots = TEXT_THEME_SLOTS.map(([slot, role]) => {
    const own = designSystem.typography.styles.find(({ id }) => id === slot);
    const id = own?.id ?? designSystem.typography.roles[role];
    const dart = (useCompact ? names.compact.get(id) : undefined) ?? names.styles.get(id) ?? id;
    return `${slot}: ${dart}`;
  });
  return assignment(`static const TextTheme ${name}`, call('TextTheme', slots, '  '));
}

/** `lib/src/tokens/typography.dart`. */
export function typographyDart(designSystem: DesignSystem): string {
  const names = styleNames(designSystem);
  const { typography } = designSystem;

  const scale = typography.styles.flatMap((style) => {
    const name = names.styles.get(style.id) ?? style.id;
    const { value, compact } = style;
    const detail = `${style.label}: weight ${value.fontWeight}, ${dartNumber(value.fontSize)} px on a ${dartNumber(value.lineHeight)} px line.`;
    const blocks = [
      [
        docComment(detail, '  '),
        assignment(`static const TextStyle ${name}`, textStyle(designSystem, style, value)),
      ].join('\n'),
    ];
    const compactName = names.compact.get(style.id);
    if (compact && compactName) {
      blocks.push(
        [
          docComment(`${style.label} on phones.`, '  '),
          assignment(
            `static const TextStyle ${compactName}`,
            textStyle(designSystem, style, compact),
          ),
        ].join('\n'),
      );
    }
    return blocks;
  });

  const emitted = new Set(names.styles.values());
  const roleAliases = TEXT_STYLE_NAMES.filter((role) => !emitted.has(role)).map((role) => {
    const target = names.styles.get(typography.roles[role]) ?? role;
    return assignment(`static const TextStyle ${role}`, target);
  });
  const hasCompact = names.compact.size > 0;

  return dartFile(
    GENERATED,
    ["import 'package:material_ui/material_ui.dart';"],
    [
      fontsClass(designSystem),
      [
        docComment(
          'Text styles. The scale keeps the names of the style, and the roles (`display`, `headingLg`, `bodyMd`, ...) point at the styles that components use.',
        ),
        'abstract final class DsTypography {',
        ...separated(scale),
        ...(roleAliases.length > 0 ? ['', ...roleAliases] : []),
        '',
        ...separated([
          themeOf(designSystem, names, '_regular', false),
          ...(hasCompact ? [themeOf(designSystem, names, '_compact', true)] : []),
        ]),
        '',
        docComment(
          hasCompact
            ? "The 15 slots of Material's `TextTheme`. `compact` uses the smaller sizes meant for phones."
            : "The 15 slots of Material's `TextTheme`. This style has the same sizes on phones, so `compact` changes nothing.",
          '  ',
        ),
        '  static TextTheme textTheme({bool compact = false}) {',
        `    return compact ? ${hasCompact ? '_compact' : '_regular'} : _regular;`,
        '  }',
        '}',
      ].join('\n'),
    ].join('\n\n'),
  );
}
