import type { CubicBezier, ShadowLayer } from '@dsg/core';

export type FontUnit = 'rem' | 'px';

export interface CssOptions {
  /** Unit for font size, line height and letter spacing. */
  fontUnit?: FontUnit;
}

const ROOT_FONT_SIZE = 16;

/** Few decimals are enough for CSS and keep results such as 0.1 + 0.2 tidy. */
function trim(value: number, decimals = 4): string {
  return String(Number(value.toFixed(decimals)));
}

export const px = (value: number): string => `${trim(value)}px`;

export function fontLength(value: number, unit: FontUnit): string {
  return unit === 'px' ? px(value) : `${trim(value / ROOT_FONT_SIZE, 5)}rem`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function toRgb(hex: string, alpha: number): string {
  return `rgb(${hexToRgb(hex).join(' ')} / ${trim(alpha)})`;
}

export function toShadowValue(layers: ShadowLayer[]): string {
  if (layers.length === 0) return 'none';
  return layers
    .map(({ x, y, blur, spread, opacity, color, inset }) => {
      const lengths = [x, y, blur, spread].map(px).join(' ');
      return `${inset ? 'inset ' : ''}${lengths} ${toRgb(color, opacity)}`;
    })
    .join(', ');
}

export function toCubicBezier(points: CubicBezier): string {
  return `cubic-bezier(${points.map((point) => trim(point)).join(', ')})`;
}

/** Text that is safe inside a CSS comment, which may sit in a `<style>` element. */
export function toCssCommentText(text: string): string {
  return text
    .replace(/[*/<>\p{Cc}\p{Cs}\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
