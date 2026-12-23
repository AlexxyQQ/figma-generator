import { toKebabCase } from '@dsg/core';

export type CopyFormat = 'css' | 'dart' | 'hex';

export const FORMAT_LABELS: Record<CopyFormat, string> = {
  css: 'CSS variable',
  dart: 'Dart',
  hex: 'Hex',
};

/** One token in every form it can be copied as. Only colors have a hex value. */
export interface CopyToken {
  /** Plain words for screen readers and the "Copied" message, such as "primary". */
  label: string;
  css: string;
  dart: string;
  hex?: string;
}

/**
 * `space` and `2xs` become `space2xs`: a Dart name cannot start with a digit. Names can come from a
 * shared link, so anything that is not a letter or a number is dropped.
 */
function camel(...parts: string[]): string {
  const words = parts.flatMap((part) => part.split(/[^A-Za-z0-9]+/)).filter(Boolean);
  return words
    .map((word, index) => (index === 0 ? word : word[0]?.toUpperCase() + word.slice(1)))
    .join('')
    .replace(/^./, (first) => first.toLowerCase());
}

const words = (name: string) => toKebabCase(name).replace(/-/g, ' ');

export const colorToken = (role: string, hex: string): CopyToken => ({
  label: words(role),
  css: `var(--color-${toKebabCase(role)})`,
  dart: `context.dsColors.${camel(role)}`,
  hex,
});

export const paletteToken = (palette: string, step: string, hex: string): CopyToken => ({
  label: `${palette} ${step}`,
  css: `var(--palette-${toKebabCase(palette)}-${toKebabCase(step)})`,
  dart: `DsPalette.${camel(palette, step)}`,
  hex,
});

export function typeToken(role: string): CopyToken {
  const name = `--text-${toKebabCase(role)}`;
  return {
    label: words(role),
    css: [
      `font-family: var(${name}-font);`,
      `font-size: var(${name}-size);`,
      `font-weight: var(${name}-weight);`,
      `line-height: var(${name}-line-height);`,
      `letter-spacing: var(${name}-letter-spacing);`,
    ].join('\n'),
    dart: `DsTypography.${camel(role)}`,
  };
}

export const spacingToken = (name: string): CopyToken => ({
  label: `spacing ${name}`,
  css: `var(--space-${toKebabCase(name)})`,
  dart: `DsSpacing.${camel('space', name)}`,
});

export const radiusToken = (name: string): CopyToken => ({
  label: `radius ${name}`,
  css: `var(--radius-${toKebabCase(name)})`,
  dart: `DsRadius.${camel('radius', name)}`,
});

export const shadowToken = (name: string): CopyToken => ({
  label: `shadow ${name}`,
  css: `var(--shadow-${toKebabCase(name)})`,
  dart: `DsShadows.${camel('shadow', name)}`,
});

/** Hex only exists for colors, so any other token falls back to CSS. */
export function copyText(
  token: CopyToken,
  format: CopyFormat,
): { text: string; format: CopyFormat } {
  if (format === 'hex') return token.hex ? { text: token.hex, format } : copyText(token, 'css');
  return { text: format === 'dart' ? token.dart : token.css, format };
}
