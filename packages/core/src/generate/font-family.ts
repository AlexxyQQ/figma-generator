import type { FontFamily, Preset, Typography } from '../schema';

/** Popular serif fonts whose names do not say "Serif" or "Slab". */
const SERIF_FONTS = new Set([
  'bitter',
  'cormorant garamond',
  'crimson pro',
  'crimson text',
  'eb garamond',
  'fraunces',
  'georgia',
  'libre baskerville',
  'lora',
  'merriweather',
  'newsreader',
  'playfair display',
  'times new roman',
]);

function fallbackOf(name: string): FontFamily['fallback'] {
  const lower = name.trim().toLowerCase();
  if (/\b(mono|code)\b/.test(lower)) return 'monospace';
  if (/\bsans\b/.test(lower)) return 'sans-serif';
  return /\b(serif|slab)\b/.test(lower) || SERIF_FONTS.has(lower) ? 'serif' : 'sans-serif';
}

/** Swaps in the chosen font, with the generic family to show while it loads or when it is missing. */
export function chooseFamily(
  slot: keyof Preset['fonts'],
  styleFamily: FontFamily,
  chosen: string | undefined,
): FontFamily {
  if (chosen === undefined || chosen === styleFamily.name) return styleFamily;
  const fallback = slot === 'mono' ? 'monospace' : fallbackOf(chosen);
  return { ...styleFamily, name: chosen, fallback };
}

/** The generic family for any font in a design, including one set on a single text style. */
export function fontFallbackFor({ families }: Typography, name: string): FontFamily['fallback'] {
  return (
    Object.values(families).find((family) => family.name === name)?.fallback ?? fallbackOf(name)
  );
}
