import type {
  ComponentLooks,
  ComponentTokens,
  DesignSystem,
  SemanticColors,
  TypeStyle,
} from './design-system';
import type { Changes } from './document';
import type { FontSlot, PaletteName, ThemeMode } from './names';
import type { FontFamily, Hex, TextStyle } from './values';

/**
 * `oklch` gives steps 0, 50, 100 to 900, 950, 1000. `materialTones` gives Material tones 0 to 100.
 * `fixed` uses the exact colors in the preset's `palettes`, with whatever step names they have.
 */
export type ColorMethod = 'oklch' | 'materialTones' | 'fixed';

/** A fixed color, or one calculated from the brand color so it follows the user's choice. */
export type PaletteSeed = Hex | { fromBrand: { chromaScale: number; hueShift: number } };

export type TextStyleTemplate = Omit<TextStyle, 'fontFamily'> & { font: FontSlot };

/** One step of a style's type scale. The font family comes from `fonts`. */
export type TypeStyleTemplate = Omit<TypeStyle, 'value'> & { value: TextStyleTemplate };

type DeepPartial<T> = T extends object ? { [Key in keyof T]?: DeepPartial<T[Key]> } : T;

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
  /** Required when `colorMethod` is `fixed`: every shade of every palette, by hand. */
  palettes?: DesignSystem['palettes'];
  semantic: Record<ThemeMode, SemanticColors>;
  fonts: Record<FontSlot, FontFamily>;
  typography: { styles: TypeStyleTemplate[]; roles: DesignSystem['typography']['roles'] };
  spacing: DesignSystem['spacing'];
  radius: DesignSystem['radius'];
  layout: DesignSystem['layout'];
  shadows: DesignSystem['shadows'];
  motion: DesignSystem['motion'];
  border: DesignSystem['border'];
  components: ComponentTokens;
  /** Only the parts that differ from the default table in `component-looks.ts`. */
  looks?: DeepPartial<ComponentLooks>;
  /** The first variant is the default and has no changes. */
  variants: [PresetVariant, ...PresetVariant[]];
}
