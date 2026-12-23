import { type Look, toKebabCase } from '@dsg/core';
import type { CSSProperties } from 'react';

const color = (role: string | undefined) =>
  role ? `var(--color-${toKebabCase(role)})` : 'transparent';

export function lookStyle(look: Look, hover: Look = look): CSSProperties {
  const style: Record<`--${string}`, string> = {
    '--pv-fill': color(look.fill),
    '--pv-text': color(look.text),
    '--pv-border': color(look.border),
    '--pv-hover-fill': color(hover.fill),
    '--pv-hover-text': color(hover.text),
    '--pv-hover-border': color(hover.border),
  };
  return style;
}
