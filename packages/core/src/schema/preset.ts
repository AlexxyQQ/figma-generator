import type { ComponentTokens, DesignSystem, SemanticColors } from './design-system';
import type { Changes } from './document';
import type { PaletteName, TextStyleName, ThemeMode } from './names';
import type { Hex, TextStyle } from './values';

/** `oklch` gives steps 0, 50, 100 to 900, 950, 1000. `materialTones` gives Material tones 0 to 100. */
export type ColorMethod = 'oklch' | 'materialTones';

/** A fixed color, or one calculated from the brand color so it follows the user's choice. */
export type PaletteSeed = Hex | { fromBrand: { chromaScale: number; hueShift: number } };

export type TextStyleTemplate = Omit<TextStyle, 'fontFamily'> & { font: 'heading' | 'body' };

/** A ready-made starting point within a style, such as "Ocean". The user's changes go on top. */
export interface PresetVariant {
  id: string;
  name: string;
  description: string;
  changes: Changes;
}

/** A complete style. Plain data only, so adding a style never means editing the engine. */
export interface Preset {
  id: string;
  name: string;
  version: number;
  description: string;
  /** Shown to users. States that the style is not affiliated with any company. */
  disclaimer: string;
  colorMethod: ColorMethod;
  seeds: Record<PaletteName, PaletteSeed>;
  semantic: Record<ThemeMode, SemanticColors>;
  fonts: { heading: string; body: string };
  typography: Record<TextStyleName, TextStyleTemplate>;
  spacing: DesignSystem['spacing'];
  radius: DesignSystem['radius'];
  shadows: DesignSystem['shadows'];
  components: ComponentTokens;
  /** The first variant is the default and has no changes. */
  variants: [PresetVariant, ...PresetVariant[]];
}
