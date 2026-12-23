import type { Breakpoint, DesignSystem, ShadowLayer, ThemeMode, TypeStyle } from '@dsg/core';
import { hexToRgb } from '../../css-format';
import { oneLine } from '../safe-text';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Group = { [key: string]: Json };
type Entry = readonly [name: string, value: Json];

const SCHEMA_URL = 'https://www.designtokens.org/schemas/2025.10/format.json';

/** Token and group names cannot start with `$` or contain braces and dots. */
function tokenName(name: string): string {
  return name.replace(/[{}.]/g, '-').replace(/^\$+/, '') || '_';
}

const reference = (...path: string[]): string => `{${path.map(tokenName).join('.')}}`;
const round = (value: number, digits = 4): number => Number(value.toFixed(digits));
const token = (value: Json): Json => ({ $value: value });
const dimension = (value: number): Json => ({ value: round(value), unit: 'px' });

/** A cubic-bezier x must stay between 0 and 1 in this format. */
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

function color(hex: string, alpha = 1): Json {
  const components = hexToRgb(hex).map((channel) => round(channel / 255, 5));
  return alpha === 1
    ? { colorSpace: 'srgb', components, hex }
    : { colorSpace: 'srgb', components, alpha: round(alpha), hex };
}

/** A group. With a type, every token inside it inherits that type. */
function group(type: string | undefined, entries: readonly Entry[]): Group {
  const result: Group = type ? { $type: type } : {};
  for (const [name, value] of entries) result[tokenName(name)] = value;
  return result;
}

const dimensions = (steps: readonly { id: string; value: number }[]): Group =>
  group(
    'dimension',
    steps.map(({ id, value }) => [id, token(dimension(value))]),
  );

function shadow(layers: ShadowLayer[]): Json {
  return layers.map((layer) => ({
    color: color(layer.color, layer.opacity),
    offsetX: dimension(layer.x),
    offsetY: dimension(layer.y),
    blur: dimension(layer.blur),
    spread: dimension(layer.spread),
    inset: layer.inset,
  }));
}

function typography({ typography: { families } }: DesignSystem, { value }: TypeStyle): Json {
  const slot = Object.entries(families).find(([, { name }]) => name === value.fontFamily)?.[0];
  return {
    fontFamily: slot ? reference('font', 'family', slot) : value.fontFamily,
    fontSize: dimension(value.fontSize),
    fontWeight: value.fontWeight,
    letterSpacing: dimension(value.letterSpacing),
    // The format wants a multiplier of the font size, not a length.
    lineHeight: round(value.lineHeight / value.fontSize),
  };
}

function gridEntry({ id, minWidth, columns, gutter, margin, maxWidth }: Breakpoint): Entry {
  const lengths: Entry[] = [
    ['minWidth', token(dimension(minWidth))],
    ['gutter', token(dimension(gutter))],
    ['margin', token(dimension(margin))],
  ];
  if (maxWidth) lengths.push(['maxWidth', token(dimension(maxWidth))]);
  return [id, { ...group('dimension', lengths), columns: { $type: 'number', $value: columns } }];
}

function roleGroups(designSystem: DesignSystem): Group {
  const { typography: type, spacing, radius } = designSystem;
  const aliases = (scale: string, roles: Record<string, string>): Entry[] =>
    Object.entries(roles).map(([role, id]) => [role, token(reference(scale, id))]);
  return {
    text: group('typography', aliases('type', type.roles)),
    spacing: group('dimension', aliases('spacing', spacing.roles)),
    radius: group('dimension', aliases('radius', radius.roles)),
  };
}

/**
 * One document in the Design Tokens format 2025.10. Colors of the mode point at the palette, so
 * the file holds everything its aliases need and opens on its own.
 */
export function dtcgDocument(designSystem: DesignSystem, mode: ThemeMode): Group {
  const { palettes, semantic, typography: type, spacing, radius, border, motion } = designSystem;
  return {
    $schema: SCHEMA_URL,
    $description: `${oneLine(designSystem.meta.name)}, ${mode} mode`,
    palette: group(
      undefined,
      Object.entries(palettes).map(([name, steps]) => [
        name,
        group(
          'color',
          Object.entries(steps).map(([step, hex]) => [step, token(color(hex))]),
        ),
      ]),
    ),
    color: group(
      'color',
      Object.entries(semantic[mode]).map(([role, ref]) => [
        role,
        token(reference('palette', ref.palette, ref.step)),
      ]),
    ),
    font: {
      family: group(
        'fontFamily',
        Object.entries(type.families).map(([slot, { name, fallback }]) => [
          slot,
          token([name, fallback]),
        ]),
      ),
    },
    type: group(
      'typography',
      type.styles.map((style) => [style.id, token(typography(designSystem, style))]),
    ),
    spacing: dimensions(spacing.steps),
    radius: dimensions(radius.steps),
    border: dimensions(border.widths.steps),
    shadow: group(
      'shadow',
      Object.entries(designSystem.shadows)
        .filter(([, layers]) => layers.length > 0)
        .map(([name, layers]) => [name, token(shadow(layers))]),
    ),
    duration: group(
      'duration',
      motion.durations.steps.map(({ id, value }) => [id, token({ value, unit: 'ms' })]),
    ),
    easing: group(
      'cubicBezier',
      motion.easings.steps.map(({ id, value: [x1, y1, x2, y2] }) => [
        id,
        token([clamp01(x1), y1, clamp01(x2), y2]),
      ]),
    ),
    grid: group(undefined, designSystem.layout.breakpoints.map(gridEntry)),
    role: roleGroups(designSystem),
  };
}
