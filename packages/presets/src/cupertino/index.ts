import { type CubicBezier, type Preset, steps } from '@dsg/core';
import { semantic } from './semantic';
import { typography } from './typography';
import { variants } from './variants';

/**
 * Text sizes and tap-target heights follow Apple's public Human Interface Guidelines. The font is
 * Inter, not an Apple font, and the system colors are adjusted so text stays readable.
 */
export const cupertino: Preset = {
  id: 'cupertino',
  name: 'Cupertino-style',
  version: 1,
  description:
    'Phone-first, with grouped lists on a gray page, soft corners, 44px controls and iOS-like text styles. Set in Inter, not in an Apple font.',
  disclaimer:
    'Inspired by Apple’s iOS design guidelines. Not affiliated with or endorsed by Apple. It uses published guideline values, Inter instead of Apple fonts, and contains no Apple logos, icons or trademarks.',
  colorMethod: 'oklch',
  seeds: {
    brand: '#0070e0',
    secondary: '#5856d6',
    neutral: '#8e8e93',
    danger: '#d70015',
    warning: '#c93400',
    success: '#248a3d',
    info: '#0071a4',
  },
  semantic,
  fonts: {
    heading: { name: 'Inter', fallback: 'sans-serif' },
    body: { name: 'Inter', fallback: 'sans-serif' },
    mono: { name: 'JetBrains Mono', fallback: 'monospace' },
  },
  typography,
  spacing: {
    base: 4,
    steps: steps([
      ['hairline', 2],
      ['tight', 4],
      ['compact', 8],
      ['cozy', 12],
      ['standard', 16],
      ['roomy', 24],
      ['wide', 32],
      ['section', 44],
    ]),
    roles: {
      '2xs': 'hairline',
      xs: 'tight',
      sm: 'compact',
      md: 'cozy',
      lg: 'standard',
      xl: 'roomy',
      '2xl': 'wide',
      '3xl': 'section',
    },
  },
  radius: {
    steps: steps([
      ['square', 0],
      ['small', 6],
      ['medium', 10],
      ['large', 14],
      ['capsule', 9999],
    ]),
    roles: { none: 'square', sm: 'small', md: 'medium', lg: 'large', full: 'capsule' },
  },
  layout: {
    breakpoints: [
      {
        id: 'phone',
        label: 'Phone',
        minWidth: 0,
        columns: 4,
        gutter: 16,
        margin: 16,
        maxWidth: null,
        device: 'mobile',
      },
      {
        id: 'large-phone',
        label: 'Large phone',
        minWidth: 430,
        columns: 4,
        gutter: 16,
        margin: 20,
        maxWidth: null,
        device: 'mobile',
      },
      {
        id: 'tablet',
        label: 'Tablet',
        minWidth: 744,
        columns: 8,
        gutter: 20,
        margin: 24,
        maxWidth: null,
        device: 'tablet',
      },
      {
        id: 'wide',
        label: 'Wide',
        minWidth: 1024,
        columns: 12,
        gutter: 24,
        margin: 32,
        maxWidth: 1180,
        device: 'desktop',
      },
    ],
  },
  shadows: {
    none: [],
    sm: [{ x: 0, y: 1, blur: 3, spread: 0, opacity: 0.08, color: '#000000', inset: false }],
    md: [{ x: 0, y: 4, blur: 16, spread: 0, opacity: 0.1, color: '#000000', inset: false }],
    lg: [{ x: 0, y: 12, blur: 40, spread: -4, opacity: 0.18, color: '#000000', inset: false }],
  },
  motion: {
    durations: {
      steps: steps([
        ['quick', 150],
        ['standard', 250],
        ['gentle', 400],
      ]),
    },
    easings: {
      steps: steps<CubicBezier>([
        ['standard', [0.25, 0.1, 0.25, 1]],
        ['enter', [0, 0, 0.2, 1]],
        ['exit', [0.4, 0, 1, 1]],
      ]),
    },
  },
  border: {
    widths: {
      steps: steps([
        ['hairline', 1],
        ['thick', 2],
      ]),
    },
  },
  components: {
    buttonHeight: 50,
    controlPaddingX: 'lg',
    buttonRadius: 'lg',
    buttonText: 'label',
    inputHeight: 44,
    inputRadius: 'md',
    inputStyle: 'filled',
    checkboxRadius: 'full',
    cardRadius: 'md',
    cardPadding: 'lg',
    cardShadow: 'none',
    cardBorder: false,
    badgeRadius: 'full',
    borderWidth: 1,
  },
  looks: {
    button: {
      // A tinted button and a gray button instead of an outline.
      secondary: {
        default: { fill: 'primarySubtle', text: 'onPrimarySubtle' },
        hover: { fill: 'primary', text: 'onPrimary' },
      },
      outline: {
        default: { fill: 'surfaceSunken', text: 'primaryText', border: undefined },
        hover: { fill: 'border', text: 'primaryText', border: undefined },
        disabled: { fill: 'surfaceSunken', border: undefined },
      },
    },
    // Fields have no border until they are focused or wrong.
    input: { default: { border: undefined }, disabled: { border: undefined } },
    text: { input: 'bodyLg', checkbox: 'bodyLg', cardTitle: 'label', cardBody: 'bodyMd' },
  },
  variants,
};
