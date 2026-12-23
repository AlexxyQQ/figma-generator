/** Every fixed name used across the generator. Add a name here first, then use it elsewhere. */

export const PALETTE_NAMES = [
  'brand',
  'secondary',
  'neutral',
  'danger',
  'warning',
  'success',
  'info',
] as const;

export const SEMANTIC_ROLES = [
  'background',
  'surface',
  'surfaceRaised',
  'surfaceSunken',
  'text',
  'textMuted',
  'border',
  'borderStrong',
  'focusRing',
  'primary',
  'primaryHover',
  'onPrimary',
  'primaryText',
  'primarySubtle',
  'onPrimarySubtle',
  'secondary',
  'onSecondary',
  'secondarySubtle',
  'onSecondarySubtle',
  'danger',
  'dangerHover',
  'onDanger',
  'dangerText',
  'dangerSubtle',
  'onDangerSubtle',
  'warning',
  'onWarning',
  'warningSubtle',
  'onWarningSubtle',
  'success',
  'onSuccess',
  'successText',
  'successSubtle',
  'onSuccessSubtle',
  'info',
  'onInfo',
  'infoSubtle',
  'onInfoSubtle',
] as const;

export const THEME_MODES = ['light', 'dark'] as const;
export const SPACING_NAMES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const;
export const RADIUS_NAMES = ['none', 'sm', 'md', 'lg', 'full'] as const;
export const SHADOW_NAMES = ['none', 'sm', 'md', 'lg'] as const;
export const TEXT_STYLE_NAMES = [
  'display',
  'headingLg',
  'headingMd',
  'headingSm',
  'bodyLg',
  'bodyMd',
  'bodySm',
  'label',
  'caption',
] as const;

export const CORNER_OPTIONS = ['square', 'small', 'medium', 'large', 'pill'] as const;
export const DENSITY_OPTIONS = ['compact', 'default', 'comfortable'] as const;
export const SHADOW_OPTIONS = ['none', 'subtle', 'strong'] as const;
export const LINE_HEIGHT_OPTIONS = ['tight', 'normal', 'relaxed'] as const;
export const SPACING_BASES = [4, 5, 6, 8] as const;
export const FONT_SLOTS = ['heading', 'body', 'mono'] as const;
export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;

export type PaletteName = (typeof PALETTE_NAMES)[number];
export type SemanticRole = (typeof SEMANTIC_ROLES)[number];
export type ThemeMode = (typeof THEME_MODES)[number];
export type SpacingName = (typeof SPACING_NAMES)[number];
export type RadiusName = (typeof RADIUS_NAMES)[number];
export type ShadowName = (typeof SHADOW_NAMES)[number];
export type TextStyleName = (typeof TEXT_STYLE_NAMES)[number];
export type CornerOption = (typeof CORNER_OPTIONS)[number];
export type DensityOption = (typeof DENSITY_OPTIONS)[number];
export type ShadowOption = (typeof SHADOW_OPTIONS)[number];
export type LineHeightOption = (typeof LINE_HEIGHT_OPTIONS)[number];
export type SpacingBase = (typeof SPACING_BASES)[number];
export type FontSlot = (typeof FONT_SLOTS)[number];
export type Device = (typeof DEVICES)[number];
