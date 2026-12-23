import { sameNames, steps } from '../preset-helpers';
import {
  type ColorRef,
  type CubicBezier,
  type DesignDocument,
  DOCUMENT_VERSION,
  type FontSlot,
  type PaletteName,
  type Preset,
  RADIUS_NAMES,
  type SemanticColors,
  SPACING_NAMES,
  TEXT_STYLE_NAMES,
  type TypeStyleTemplate,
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
  successText: ref('success', 700),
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
  successText: ref('success', 300),
  successSubtle: ref('success', 900),
  onSuccessSubtle: ref('success', 100),
  info: ref('info', 400),
  onInfo: ref('neutral', 1000),
  infoSubtle: ref('info', 900),
  onInfoSubtle: ref('info', 100),
};

const text = (
  id: string,
  font: FontSlot,
  fontWeight: number,
  fontSize: number,
  lineHeight: number,
): TypeStyleTemplate => ({
  id,
  label: id,
  group: font,
  value: { font, fontWeight, fontSize, lineHeight, letterSpacing: 0 },
});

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
  fonts: {
    heading: { name: 'Inter', fallback: 'sans-serif' },
    body: { name: 'Inter', fallback: 'sans-serif' },
    mono: { name: 'JetBrains Mono', fallback: 'monospace' },
  },
  typography: {
    styles: [
      text('display', 'heading', 700, 48, 56),
      text('headingLg', 'heading', 600, 32, 40),
      text('headingMd', 'heading', 600, 24, 32),
      text('headingSm', 'heading', 600, 18, 28),
      text('bodyLg', 'body', 400, 18, 28),
      text('bodyMd', 'body', 400, 16, 24),
      text('bodySm', 'body', 400, 14, 20),
      text('label', 'body', 500, 14, 20),
      text('caption', 'body', 400, 12, 16),
    ],
    roles: sameNames(TEXT_STYLE_NAMES),
  },
  spacing: {
    base: 4,
    steps: steps([
      ['2xs', 2],
      ['xs', 4],
      ['sm', 8],
      ['md', 12],
      ['lg', 16],
      ['xl', 24],
      ['2xl', 32],
      ['3xl', 48],
    ]),
    roles: sameNames(SPACING_NAMES),
  },
  radius: {
    steps: steps([
      ['none', 0],
      ['sm', 4],
      ['md', 8],
      ['lg', 12],
      ['full', 9999],
    ]),
    roles: sameNames(RADIUS_NAMES),
  },
  layout: {
    breakpoints: [
      {
        id: 'compact',
        label: 'Compact',
        minWidth: 0,
        columns: 4,
        gutter: 16,
        margin: 16,
        maxWidth: null,
        device: 'mobile',
      },
      {
        id: 'medium',
        label: 'Medium',
        minWidth: 600,
        columns: 8,
        gutter: 24,
        margin: 24,
        maxWidth: null,
        device: 'tablet',
      },
      {
        id: 'expanded',
        label: 'Expanded',
        minWidth: 840,
        columns: 12,
        gutter: 24,
        margin: 24,
        maxWidth: null,
        device: 'desktop',
      },
      {
        id: 'large',
        label: 'Large',
        minWidth: 1200,
        columns: 12,
        gutter: 24,
        margin: 32,
        maxWidth: 1280,
        device: 'desktop',
      },
    ],
  },
  shadows: {
    none: [],
    sm: [{ x: 0, y: 1, blur: 2, spread: 0, opacity: 0.06, color: '#000000', inset: false }],
    md: [{ x: 0, y: 4, blur: 12, spread: -2, opacity: 0.1, color: '#000000', inset: false }],
    lg: [{ x: 0, y: 12, blur: 32, spread: -4, opacity: 0.16, color: '#000000', inset: false }],
  },
  motion: {
    durations: {
      steps: steps([
        ['fast', 100],
        ['normal', 200],
        ['slow', 300],
      ]),
    },
    easings: {
      steps: steps<CubicBezier>([
        ['standard', [0.2, 0, 0, 1]],
        ['enter', [0, 0, 0.2, 1]],
        ['exit', [0.4, 0, 1, 1]],
      ]),
    },
  },
  border: {
    widths: {
      steps: steps([
        ['thin', 1],
        ['thick', 2],
      ]),
    },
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
    schemaVersion: DOCUMENT_VERSION,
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
