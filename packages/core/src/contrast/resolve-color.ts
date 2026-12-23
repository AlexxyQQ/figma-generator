import type { ColorRef, DesignSystem, Hex } from '../schema';

export function resolveColor(palettes: DesignSystem['palettes'], ref: ColorRef): Hex {
  const color = palettes[ref.palette][ref.step];
  if (!color) throw new Error(`Unknown color: ${ref.palette}.${ref.step}`);
  return color;
}
