import {
  type DesignSystem,
  radiusRoles,
  spacingRoles,
  type TextSize,
  toKebabCase,
  typeRoles,
} from '@dsg/core';
import { toCssFontFamily } from '../../css-font';
import {
  type FontUnit,
  fontLength,
  px,
  toCssCommentText,
  toCubicBezier,
  toShadowValue,
} from '../../css-format';
import { compactMediaQuery } from '../../css-grid';
import { colorVariables } from '../../css-variables';

type Variables = Record<string, string>;

function lines(variables: Variables, indent: string): string {
  return Object.entries(variables)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join('\n');
}

function block(selector: string, variables: Variables, indent = ''): string {
  return `${indent}${selector} {\n${lines(variables, `${indent}  `)}\n${indent}}`;
}

function textSize(name: string, size: TextSize, unit: FontUnit): Variables {
  return {
    [`--text-${name}`]: fontLength(size.fontSize, unit),
    [`--text-${name}--line-height`]: fontLength(size.lineHeight, unit),
    [`--text-${name}--letter-spacing`]: fontLength(size.letterSpacing, unit),
  };
}

function textVariables(designSystem: DesignSystem, unit: FontUnit): Variables {
  const variables: Variables = {};
  for (const [role, { value }] of typeRoles(designSystem)) {
    const name = toKebabCase(role);
    Object.assign(variables, textSize(name, value, unit));
    variables[`--text-${name}--font-weight`] = String(value.fontWeight);
  }
  return variables;
}

function compactTextVariables(designSystem: DesignSystem, unit: FontUnit): Variables {
  const variables: Variables = {};
  for (const [role, { compact }] of typeRoles(designSystem)) {
    if (compact) Object.assign(variables, textSize(toKebabCase(role), compact, unit));
  }
  return variables;
}

function themeVariables(designSystem: DesignSystem, unit: FontUnit): Variables {
  const { typography, spacing, shadows, motion, layout, palettes } = designSystem;
  const variables: Variables = {};

  for (const [slot, { name, fallback }] of Object.entries(typography.families)) {
    variables[`--font-${slot}`] = toCssFontFamily(name, fallback);
  }
  variables['--default-font-family'] = variables['--font-body'] ?? 'sans-serif';
  variables['--default-mono-font-family'] = variables['--font-mono'] ?? 'monospace';

  Object.assign(variables, colorVariables(designSystem, 'light'));
  for (const [palette, steps] of Object.entries(palettes)) {
    for (const [step, color] of Object.entries(steps)) {
      variables[`--color-${toKebabCase(palette)}-${toKebabCase(step)}`] = color;
    }
  }

  Object.assign(variables, textVariables(designSystem, unit));

  variables['--spacing'] = px(spacing.base);
  for (const [role, value] of spacingRoles(designSystem)) {
    variables[`--spacing-${toKebabCase(role)}`] = px(value);
  }
  for (const [role, value] of radiusRoles(designSystem)) {
    variables[`--radius-${toKebabCase(role)}`] = px(value);
  }
  for (const [name, layers] of Object.entries(shadows)) {
    if (layers.length > 0) variables[`--shadow-${toKebabCase(name)}`] = toShadowValue(layers);
  }
  for (const { id, value } of motion.easings.steps) {
    variables[`--ease-${toKebabCase(id)}`] = toCubicBezier(value);
  }
  for (const { id, minWidth } of layout.breakpoints) {
    if (minWidth > 0) variables[`--breakpoint-${toKebabCase(id)}`] = px(minWidth);
  }
  return variables;
}

/**
 * A Tailwind v4 stylesheet. The theme holds the light colors. Dark colors replace the same
 * variables, because every utility reads them through `var()`.
 */
export function tailwindTheme(designSystem: DesignSystem, unit: FontUnit): string {
  const darkColors = colorVariables(designSystem, 'dark');
  const durations = Object.fromEntries(
    designSystem.motion.durations.steps.map(({ id, value }) => [
      `--duration-${toKebabCase(id)}`,
      `${value}ms`,
    ]),
  );
  const query = compactMediaQuery(designSystem);
  const compact = compactTextVariables(designSystem, unit);
  return `${[
    `/* ${toCssCommentText(designSystem.meta.name)}: Tailwind v4 theme */`,
    block('@theme', themeVariables(designSystem, unit)),
    block(':root', durations),
    `@media (prefers-color-scheme: dark) {\n${block(":root:not([data-theme='light'])", darkColors, '  ')}\n}`,
    block(":root[data-theme='dark']", darkColors),
    query && Object.keys(compact).length > 0
      ? `@media ${query} {\n${block(':root', compact, '  ')}\n}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n')}\n`;
}
