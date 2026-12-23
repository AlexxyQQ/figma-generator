import { type CubicBezier, type Preset, steps } from '@dsg/core';
import { palettes } from './palettes';
import { semantic } from './semantic';
import { typography } from './typography';
import { variants } from './variants';

/**
 * Colors, type sizes, spacing, grid and motion are the public values of IBM's open-source Carbon
 * design system (Apache-2.0). See THIRD_PARTY_NOTICES.md.
 */
export const carbon: Preset = {
  id: 'carbon',
  name: 'Carbon-style',
  version: 1,
  description:
    'Square corners, dense controls, filled inputs with a bottom line, a 16-column grid and IBM Plex type, in the spirit of Carbon.',
  disclaimer:
    'Inspired by the open-source IBM Carbon design system. Not affiliated with or endorsed by IBM. It uses published Carbon design values and contains no IBM logos or trademarks.',
  colorMethod: 'fixed',
  seeds: {
    brand: '#0f62fe',
    secondary: '#697077',
    neutral: '#8d8d8d',
    danger: '#da1e28',
    warning: '#f1c21b',
    success: '#198038',
    info: '#0072c3',
  },
  palettes,
  semantic,
  fonts: {
    heading: { name: 'IBM Plex Sans', fallback: 'sans-serif' },
    body: { name: 'IBM Plex Sans', fallback: 'sans-serif' },
    mono: { name: 'IBM Plex Mono', fallback: 'monospace' },
  },
  typography,
  spacing: {
    base: 8,
    steps: steps([
      ['spacing-01', 2],
      ['spacing-02', 4],
      ['spacing-03', 8],
      ['spacing-04', 12],
      ['spacing-05', 16],
      ['spacing-06', 24],
      ['spacing-07', 32],
      ['spacing-08', 40],
      ['spacing-09', 48],
      ['spacing-10', 64],
      ['spacing-11', 80],
      ['spacing-12', 96],
      ['spacing-13', 160],
    ]),
    roles: {
      '2xs': 'spacing-01',
      xs: 'spacing-02',
      sm: 'spacing-03',
      md: 'spacing-04',
      lg: 'spacing-05',
      xl: 'spacing-06',
      '2xl': 'spacing-07',
      '3xl': 'spacing-09',
    },
  },
  radius: {
    steps: steps([
      ['radius-00', 0],
      ['radius-02', 2],
      ['radius-04', 4],
      ['radius-08', 8],
      ['radius-max', 9999],
    ]),
    roles: {
      none: 'radius-00',
      sm: 'radius-02',
      md: 'radius-04',
      lg: 'radius-08',
      full: 'radius-max',
    },
  },
  layout: {
    breakpoints: [
      {
        id: 'sm',
        label: 'Small',
        minWidth: 0,
        columns: 4,
        gutter: 16,
        margin: 0,
        maxWidth: null,
        device: 'mobile',
      },
      {
        id: 'md',
        label: 'Medium',
        minWidth: 672,
        columns: 8,
        gutter: 16,
        margin: 16,
        maxWidth: null,
        device: 'tablet',
      },
      {
        id: 'lg',
        label: 'Large',
        minWidth: 1056,
        columns: 16,
        gutter: 32,
        margin: 16,
        maxWidth: null,
        device: 'desktop',
      },
      {
        id: 'xlg',
        label: 'Extra large',
        minWidth: 1312,
        columns: 16,
        gutter: 32,
        margin: 16,
        maxWidth: null,
        device: 'desktop',
      },
      {
        id: 'max',
        label: 'Max',
        minWidth: 1584,
        columns: 16,
        gutter: 32,
        margin: 24,
        maxWidth: 1584,
        device: 'desktop',
      },
    ],
  },
  shadows: {
    none: [],
    sm: [{ x: 0, y: 2, blur: 6, spread: 0, opacity: 0.3, color: '#000000', inset: false }],
    md: [{ x: 0, y: 4, blur: 12, spread: 0, opacity: 0.3, color: '#000000', inset: false }],
    lg: [{ x: 0, y: 8, blur: 24, spread: 0, opacity: 0.3, color: '#000000', inset: false }],
  },
  motion: {
    durations: {
      steps: steps([
        ['fast-01', 70],
        ['fast-02', 110],
        ['moderate-01', 150],
        ['moderate-02', 240],
        ['slow-01', 400],
        ['slow-02', 700],
      ]),
    },
    easings: {
      steps: steps<CubicBezier>([
        ['standard', [0.2, 0, 0.38, 0.9]],
        ['entrance', [0, 0, 0.38, 0.9]],
        ['exit', [0.2, 0, 1, 0.9]],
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
    buttonRadius: 'none',
    buttonText: 'label',
    inputHeight: 40,
    inputRadius: 'none',
    inputStyle: 'filled',
    checkboxRadius: 'sm',
    cardRadius: 'none',
    cardPadding: 'lg',
    cardShadow: 'none',
    cardBorder: false,
    badgeRadius: 'full',
    borderWidth: 1,
  },
  looks: {
    button: {
      // Carbon's tertiary button: a blue outline that fills on hover.
      outline: {
        default: { text: 'primaryText', border: 'primary' },
        hover: { fill: 'primary', text: 'onPrimary', border: 'primary' },
      },
      ghost: { hover: { fill: 'surfaceSunken', text: 'primaryText' } },
    },
    // Carbon's checked box is filled with the text color, not the brand color.
    checkbox: {
      off: { default: { border: 'text' } },
      on: { default: { fill: 'text', text: 'surface', border: 'text' } },
    },
    badge: { neutral: { fill: 'border' } },
    text: { cardBody: 'bodyMd' },
  },
  variants,
};
