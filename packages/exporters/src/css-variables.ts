import {
  type DesignSystem,
  fontFallbackFor,
  radiusFor,
  radiusRoles,
  resolveColor,
  spacingFor,
  spacingRoles,
  type TextSize,
  type ThemeMode,
  toKebabCase,
  typeRoles,
} from '@dsg/core';
import { toCssFontFamily } from './css-font';
import {
  type CssOptions,
  type FontUnit,
  fontLength,
  px,
  toCubicBezier,
  toShadowValue,
} from './css-format';
import { gridVariables } from './css-grid';

type Variables = Record<string, string>;

export function colorVariables(designSystem: DesignSystem, mode: ThemeMode): Variables {
  return Object.fromEntries(
    Object.entries(designSystem.semantic[mode]).map(([role, colorRef]) => [
      `--color-${toKebabCase(role)}`,
      resolveColor(designSystem.palettes, colorRef),
    ]),
  );
}

function sizeVariables(prefix: string, size: TextSize, unit: FontUnit): Variables {
  return {
    [`${prefix}-size`]: fontLength(size.fontSize, unit),
    [`${prefix}-line-height`]: fontLength(size.lineHeight, unit),
    [`${prefix}-letter-spacing`]: fontLength(size.letterSpacing, unit),
  };
}

function paletteVariables({ palettes }: DesignSystem): Variables {
  const variables: Variables = {};
  for (const [palette, steps] of Object.entries(palettes)) {
    for (const [step, color] of Object.entries(steps)) {
      variables[`--palette-${toKebabCase(palette)}-${toKebabCase(step)}`] = color;
    }
  }
  return variables;
}

function stepVariables(prefix: string, steps: readonly { id: string; value: number }[]): Variables {
  return Object.fromEntries(
    steps.map(({ id, value }) => [`--${prefix}-${toKebabCase(id)}`, px(value)]),
  );
}

function typeVariables(designSystem: DesignSystem, unit: FontUnit): Variables {
  const variables: Variables = {};
  for (const [name, style] of typeRoles(designSystem)) {
    const prefix = `--text-${toKebabCase(name)}`;
    const { value } = style;
    const fallback = fontFallbackFor(designSystem.typography, value.fontFamily);
    variables[`${prefix}-font`] = toCssFontFamily(value.fontFamily, fallback);
    variables[`${prefix}-weight`] = String(value.fontWeight);
    Object.assign(variables, sizeVariables(prefix, value, unit));
  }
  // The style's own scale. Names start with `--type-`, so they never meet the role names above.
  for (const { id, value } of designSystem.typography.styles) {
    const prefix = `--type-${toKebabCase(id)}`;
    variables[`${prefix}-weight`] = String(value.fontWeight);
    Object.assign(variables, sizeVariables(prefix, value, unit));
  }
  return variables;
}

function familyVariables({ typography }: DesignSystem): Variables {
  return Object.fromEntries(
    Object.entries(typography.families).map(([slot, { name, fallback }]) => [
      `--font-${slot}`,
      toCssFontFamily(name, fallback),
    ]),
  );
}

function motionVariables({ motion }: DesignSystem): Variables {
  const variables: Variables = {};
  for (const { id, value } of motion.durations.steps) {
    variables[`--duration-${toKebabCase(id)}`] = `${value}ms`;
  }
  for (const { id, value } of motion.easings.steps) {
    variables[`--ease-${toKebabCase(id)}`] = toCubicBezier(value);
  }
  return variables;
}

function componentVariables(designSystem: DesignSystem): Variables {
  const { shadows, components } = designSystem;
  return {
    '--component-control-padding-x': px(spacingFor(designSystem, components.controlPaddingX)),
    '--component-button-height': px(components.buttonHeight),
    '--component-button-radius': px(radiusFor(designSystem, components.buttonRadius)),
    '--component-input-height': px(components.inputHeight),
    '--component-input-radius': px(radiusFor(designSystem, components.inputRadius)),
    '--component-checkbox-radius': px(radiusFor(designSystem, components.checkboxRadius)),
    '--component-card-radius': px(radiusFor(designSystem, components.cardRadius)),
    '--component-card-padding': px(spacingFor(designSystem, components.cardPadding)),
    '--component-card-shadow': toShadowValue(shadows[components.cardShadow]),
    '--component-card-border-width': px(components.cardBorder ? components.borderWidth : 0),
    '--component-badge-radius': px(radiusFor(designSystem, components.badgeRadius)),
    '--component-border-width': px(components.borderWidth),
  };
}

export function sharedVariables(designSystem: DesignSystem, unit: FontUnit = 'px'): Variables {
  const { spacing, radius, shadows, border } = designSystem;
  const variables: Variables = { ...paletteVariables(designSystem) };

  for (const [name, value] of spacingRoles(designSystem)) {
    variables[`--space-${toKebabCase(name)}`] = px(value);
  }
  for (const [name, value] of radiusRoles(designSystem)) {
    variables[`--radius-${toKebabCase(name)}`] = px(value);
  }
  for (const [name, layers] of Object.entries(shadows)) {
    variables[`--shadow-${toKebabCase(name)}`] = toShadowValue(layers);
  }

  return {
    ...variables,
    ...typeVariables(designSystem, unit),
    ...componentVariables(designSystem),
    ...stepVariables('spacing', spacing.steps),
    ...stepVariables('rounded', radius.steps),
    ...stepVariables('border-width', border.widths.steps),
    ...familyVariables(designSystem),
    ...motionVariables(designSystem),
    ...gridVariables(designSystem),
  };
}

/** The sizes phones use, for the styles that shrink there. Roles and the style's own scale. */
export function compactVariables(designSystem: DesignSystem, unit: FontUnit): Variables {
  const variables: Variables = {};
  for (const [name, style] of typeRoles(designSystem)) {
    if (style.compact) {
      Object.assign(variables, sizeVariables(`--text-${toKebabCase(name)}`, style.compact, unit));
    }
  }
  for (const { id, compact } of designSystem.typography.styles) {
    if (compact)
      Object.assign(variables, sizeVariables(`--type-${toKebabCase(id)}`, compact, unit));
  }
  return variables;
}

/** For the live preview, so sizes are pixels unless asked otherwise. */
export function toCssVariables(
  designSystem: DesignSystem,
  mode: ThemeMode,
  { fontUnit = 'px' }: CssOptions = {},
): Variables {
  return { ...colorVariables(designSystem, mode), ...sharedVariables(designSystem, fontUnit) };
}
