import type { Changes, Hex, PaletteName, Preset } from '../schema';
import { hexFromOklch, oklchFromHex } from './oklch';

/** The color a palette is built from: the user's choice, else a fixed color, else the brand's. */
export function resolveSeed(preset: Preset, changes: Changes, name: PaletteName): Hex {
  const chosen = changes.colors?.[name];
  if (chosen) return chosen;

  const seed = preset.seeds[name];
  if (typeof seed === 'string') return seed;

  const { chromaScale, hueShift } = seed.fromBrand;
  const brand = oklchFromHex(resolveBrand(preset, changes));
  return hexFromOklch({
    lightness: brand.lightness,
    chroma: brand.chroma * chromaScale,
    hue: (((brand.hue + hueShift) % 360) + 360) % 360,
  });
}

function resolveBrand(preset: Preset, changes: Changes): Hex {
  const brand = changes.colors?.brand ?? preset.seeds.brand;
  if (typeof brand !== 'string') throw new Error('The brand color must be a fixed hex color');
  return brand;
}
