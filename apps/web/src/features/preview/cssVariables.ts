import { type DesignSystem, type ThemeMode, toKebabCase } from '@dsg/core';
import { toCssVariables } from '@dsg/exporters';
import type { CSSProperties } from 'react';

type StyleWithVariables = CSSProperties & Record<`--${string}`, string>;

/**
 * Everything the preview needs, as inline custom properties from `toCssVariables`, so the
 * preview matches the CSS export. Only the button text style has no variable of its own,
 * so the `--pv-button-*` properties point at the style the design chose for buttons.
 */
export function previewVariables(designSystem: DesignSystem, mode: ThemeMode): CSSProperties {
  const base = `var(--text-${toKebabCase(designSystem.components.buttonText)}`;
  const style: StyleWithVariables = {
    ...toCssVariables(designSystem, mode),
    '--pv-button-font': `${base}-font)`,
    '--pv-button-weight': `${base}-weight)`,
    '--pv-button-size': `${base}-size)`,
    '--pv-button-line-height': `${base}-line-height)`,
    '--pv-button-letter-spacing': `${base}-letter-spacing)`,
  };
  return style;
}
