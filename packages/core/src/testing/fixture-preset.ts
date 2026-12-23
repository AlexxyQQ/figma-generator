import type {
  ColorRef,
  DesignDocument,
  PaletteName,
  Preset,
  SemanticColors,
  TextStyleTemplate,
} from '../schema';

const ref = (palette: PaletteName, step: number): ColorRef => ({ palette, step: String(step) });

const light: SemanticColors = {
  background: ref('neutral', 50),
  surface: ref('neutral', 0),
  surfaceRaised: ref('neutral', 0),
  surfaceSunken: ref('neutral', 100),
  text: ref('neutral', 900),
  textMuted: ref('neutral', 600),
  border: ref('neutral', 200),
  borderStrong: ref('neutral', 500),
  focusRing: ref('brand', 500),
  primary: ref('brand', 600),
  primaryHover: ref('brand', 700),
  onPrimary: ref('neutral', 0),
  primaryText: ref('brand', 700),
  primarySubtle: ref('brand', 100),
  onPrimarySubtle: ref('brand', 800),
  secondary: ref('secondary', 600),
  onSecondary: ref('neutral', 0),
  secondarySubtle: ref('secondary', 100),
  onSecondarySubtle: ref('secondary', 800),
  danger: ref('danger', 600),
  dangerHover: ref('danger', 700),
  onDanger: ref('neutral', 0),
  dangerText: ref('danger', 700),
  dangerSubtle: ref('danger', 100),
  onDangerSubtle: ref('danger', 800),
  warning: ref('warning', 700),
  onWarning: ref('neutral', 0),
  warningSubtle: ref('warning', 100),
  onWarningSubtle: ref('warning', 800),
  success: ref('success', 700),
  onSuccess: ref('neutral', 0),
  successSubtle: ref('success', 100),
  onSuccessSubtle: ref('success', 800),
  info: ref('info', 700),
  onInfo: ref('neutral', 0),
  infoSubtle: ref('info', 100),
  onInfoSubtle: ref('info', 800),
};

const dark: SemanticColors = {
  background: ref('neutral', 950),
  surface: ref('neutral', 900),
  surfaceRaised: ref('neutral', 800),
  surfaceSunken: ref('neutral', 1000),
  text: ref('neutral', 50),
  textMuted: ref('neutral', 400),
  border: ref('neutral', 700),
  borderStrong: ref('neutral', 500),
  focusRing: ref('brand', 400),
  primary: ref('brand', 400),
  primaryHover: ref('brand', 300),
  onPrimary: ref('neutral', 1000),
  primaryText: ref('brand', 300),
  primarySubtle: ref('brand', 900),
  onPrimarySubtle: ref('brand', 100),
  secondary: ref('secondary', 400),
  onSecondary: ref('neutral', 1000),
  secondarySubtle: ref('secondary', 900),
  onSecondarySubtle: ref('secondary', 100),
  danger: ref('danger', 400),
  dangerHover: ref('danger', 300),
  onDanger: ref('neutral', 1000),
  dangerText: ref('danger', 300),
  dangerSubtle: ref('danger', 900),
  onDangerSubtle: ref('danger', 100),
  warning: ref('warning', 400),
  onWarning: ref('neutral', 1000),
  warningSubtle: ref('warning', 900),
  onWarningSubtle: ref('warning', 100),
  success: ref('success', 400),
  onSuccess: ref('neutral', 1000),
  successSubtle: ref('success', 900),
  onSuccessSubtle: ref('success', 100),
  info: ref('info', 400),
  onInfo: ref('neutral', 1000),
  infoSubtle: ref('info', 900),
  onInfoSubtle: ref('info', 100),
};

const text = (
  font: TextStyleTemplate['font'],
  fontWeight: number,
  fontSize: number,
  lineHeight: number,
): TextStyleTemplate => ({ font, fontWeight, fontSize, lineHeight, letterSpacing: 0 });

/** A small copy of a real style, so core tests need no other package. */
export const fixturePreset: Preset = {
  id: 'fixture',
  name: 'Fixture',
  version: 1,
  description: 'A style used only by tests.',
  disclaimer: 'Test data.',
  colorMethod: 'oklch',
  seeds: {
    brand: '#4f46e5',
    secondary: { fromBrand: { chromaScale: 0.4, hueShift: 30 } },
    neutral: { fromBrand: { chromaScale: 0.05, hueShift: 0 } },
    danger: '#dc2626',
    warning: '#d97706',
    success: '#16a34a',
    info: '#0284c7',
  },
  semantic: { light, dark },
  fonts: { heading: 'Inter', body: 'Inter' },
  typography: {
    display: text('heading', 700, 48, 56),
    headingLg: text('heading', 600, 32, 40),
    headingMd: text('heading', 600, 24, 32),
    headingSm: text('heading', 600, 18, 28),
    bodyLg: text('body', 400, 18, 28),
    bodyMd: text('body', 400, 16, 24),
    bodySm: text('body', 400, 14, 20),
    label: text('body', 500, 14, 20),
    caption: text('body', 400, 12, 16),
  },
  spacing: { '2xs': 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32, '3xl': 48 },
  radius: { none: 0, sm: 4, md: 8, lg: 12, full: 9999 },
  shadows: {
    none: [],
    sm: [{ x: 0, y: 1, blur: 2, spread: 0, opacity: 0.06 }],
    md: [{ x: 0, y: 4, blur: 12, spread: -2, opacity: 0.1 }],
    lg: [{ x: 0, y: 12, blur: 32, spread: -4, opacity: 0.16 }],
  },
  components: {
    buttonHeight: 40,
    controlPaddingX: 'lg',
    buttonRadius: 'md',
    buttonText: 'label',
    inputHeight: 40,
    inputRadius: 'md',
    inputStyle: 'outlined',
    checkboxRadius: 'sm',
    cardRadius: 'lg',
    cardPadding: 'xl',
    cardShadow: 'sm',
    cardBorder: true,
    badgeRadius: 'full',
    borderWidth: 1,
  },
  variants: [
    { id: 'default', name: 'Default', description: 'The style as designed.', changes: {} },
  ],
};

export function documentWith(changes: DesignDocument['changes']): DesignDocument {
  return {
    schemaVersion: 1,
    name: 'Test',
    presetId: fixturePreset.id,
    variantId: 'default',
    presetVersion: 1,
    changes,
  };
}

export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

/** The same style on Material tones, where steps are 0 to 100 instead of 0 to 1000. */
const TONE_FOR_STEP: Record<string, string> = {
  '0': '100',
  '50': '98',
  '100': '95',
  '200': '90',
  '300': '80',
  '400': '70',
  '500': '60',
  '600': '50',
  '700': '40',
  '800': '30',
  '900': '20',
  '950': '10',
  '1000': '0',
};

export function toMaterialTones(preset: Preset): Preset {
  const retone = (colors: SemanticColors): SemanticColors =>
    Object.fromEntries(
      Object.entries(colors).map(([role, { palette, step }]) => [
        role,
        { palette, step: TONE_FOR_STEP[step] ?? step },
      ]),
    ) as SemanticColors;
  return {
    ...cloneData(preset),
    colorMethod: 'materialTones',
    semantic: { light: retone(preset.semantic.light), dark: retone(preset.semantic.dark) },
  };
}
