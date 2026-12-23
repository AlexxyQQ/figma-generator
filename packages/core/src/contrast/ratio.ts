import type { Hex } from '../schema';

const CHANNEL_LINEAR_THRESHOLD = 0.03928;
const RED_WEIGHT = 0.2126;
const GREEN_WEIGHT = 0.7152;
const BLUE_WEIGHT = 0.0722;
const FLARE = 0.05;

function linearChannel(value: number): number {
  const unit = value / 255;
  return unit <= CHANNEL_LINEAR_THRESHOLD ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2 relative luminance: 0 for black, 1 for white. */
export function relativeLuminance(hex: Hex): number {
  const channel = (start: number) =>
    linearChannel(Number.parseInt(hex.slice(start, start + 2), 16));
  return RED_WEIGHT * channel(1) + GREEN_WEIGHT * channel(3) + BLUE_WEIGHT * channel(5);
}

/** WCAG 2 contrast ratio, from 1 (identical) to 21 (black on white). Order does not matter. */
export function contrastRatio(first: Hex, second: Hex): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + FLARE) / (darker + FLARE);
}
