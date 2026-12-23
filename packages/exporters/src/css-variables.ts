import {
  type DesignSystem,
  resolveColor,
  type ShadowLayer,
  type ThemeMode,
  toKebabCase,
} from '@dsg/core';
import { toCssFontFamily } from './css-font';

type Variables = Record<string, string>;

const px = (value: number): string => `${value}px`;

function toShadowValue(layers: ShadowLayer[]): string {
  if (layers.length === 0) return 'none';
  return layers
    .map(
      ({ x, y, blur, spread, opacity }) =>
        `${px(x)} ${px(y)} ${px(blur)} ${px(spread)} rgb(0 0 0 / ${opacity})`,
    )
    .join(', ');
}

export function colorVariables(designSystem: DesignSystem, mode: ThemeMode): Variables {
  return Object.fromEntries(
    Object.entries(designSystem.semantic[mode]).map(([role, colorRef]) => [
      `--color-${toKebabCase(role)}`,
      resolveColor(designSystem.palettes, colorRef),
    ]),
  );
}

export function sharedVariables(designSystem: DesignSystem): Variables {
  const { palettes, spacing, radius, shadows, typography, components } = designSystem;
  const variables: Variables = {};

  for (const [palette, steps] of Object.entries(palettes)) {
    for (const [step, color] of Object.entries(steps)) {
      variables[`--palette-${toKebabCase(palette)}-${toKebabCase(step)}`] = color;
    }
  }
  for (const [name, value] of Object.entries(spacing)) {
    variables[`--space-${toKebabCase(name)}`] = px(value);
  }
  for (const [name, value] of Object.entries(radius)) {
    variables[`--radius-${toKebabCase(name)}`] = px(value);
  }
  for (const [name, layers] of Object.entries(shadows)) {
    variables[`--shadow-${toKebabCase(name)}`] = toShadowValue(layers);
  }
  for (const [name, style] of Object.entries(typography)) {
    const prefix = `--text-${toKebabCase(name)}`;
    variables[`${prefix}-font`] = toCssFontFamily(style.fontFamily);
    variables[`${prefix}-weight`] = String(style.fontWeight);
    variables[`${prefix}-size`] = px(style.fontSize);
    variables[`${prefix}-line-height`] = px(style.lineHeight);
    variables[`${prefix}-letter-spacing`] = px(style.letterSpacing);
  }

  variables['--component-control-padding-x'] = px(spacing[components.controlPaddingX]);
  variables['--component-button-height'] = px(components.buttonHeight);
  variables['--component-button-radius'] = px(radius[components.buttonRadius]);
  variables['--component-input-height'] = px(components.inputHeight);
  variables['--component-input-radius'] = px(radius[components.inputRadius]);
  variables['--component-checkbox-radius'] = px(radius[components.checkboxRadius]);
  variables['--component-card-radius'] = px(radius[components.cardRadius]);
  variables['--component-card-padding'] = px(spacing[components.cardPadding]);
  variables['--component-card-shadow'] = toShadowValue(shadows[components.cardShadow]);
  variables['--component-card-border-width'] = px(
    components.cardBorder ? components.borderWidth : 0,
  );
  variables['--component-badge-radius'] = px(radius[components.badgeRadius]);
  variables['--component-border-width'] = px(components.borderWidth);

  return variables;
}

export function toCssVariables(designSystem: DesignSystem, mode: ThemeMode): Variables {
  return { ...colorVariables(designSystem, mode), ...sharedVariables(designSystem) };
}
