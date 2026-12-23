import {
  type CubicBezier,
  type Preset,
  RADIUS_NAMES,
  SPACING_NAMES,
  sameNames,
  steps,
} from '@dsg/core';
import { semantic } from './semantic';
import { typography } from './typography';
import { variants } from './variants';

/** Shapes, sizes and elevation follow the publicly documented Material 3 guidelines. */
export const material: Preset = {
  id: 'material',
  name: 'Material-style',
  version: 1,
  description:
    'Tonal color roles, tinted surfaces, pill buttons, filled inputs and soft elevation, in the spirit of Material 3.',
  disclaimer:
    'Inspired by Material Design. Not affiliated with or endorsed by Google. It uses publicly documented design values and contains no Google logos or trademarks.',
  colorMethod: 'materialTones',
  seeds: {
    brand: '#6750a4',
    secondary: { fromBrand: { chromaScale: 0.4, hueShift: 0 } },
    neutral: { fromBrand: { chromaScale: 0.1, hueShift: 0 } },
    danger: '#b3261e',
    warning: '#8c5a00',
    success: '#2e7d4f',
    info: '#0b6bcb',
  },
  semantic,
  fonts: {
    heading: { name: 'Roboto', fallback: 'sans-serif' },
    body: { name: 'Roboto', fallback: 'sans-serif' },
    mono: { name: 'Roboto Mono', fallback: 'monospace' },
  },
  typography,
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
      ['md', 12],
      ['lg', 16],
      ['full', 9999],
    ]),
    roles: sameNames(RADIUS_NAMES),
  },
  // Material's window size classes.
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
        gutter: 16,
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
        maxWidth: null,
        device: 'desktop',
      },
      {
        id: 'extra-large',
        label: 'Extra large',
        minWidth: 1600,
        columns: 12,
        gutter: 24,
        margin: 32,
        maxWidth: 1600,
        device: 'desktop',
      },
    ],
  },
  shadows: {
    none: [],
    sm: [
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3, color: '#000000', inset: false },
      { x: 0, y: 1, blur: 3, spread: 1, opacity: 0.15, color: '#000000', inset: false },
    ],
    md: [
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3, color: '#000000', inset: false },
      { x: 0, y: 2, blur: 6, spread: 2, opacity: 0.15, color: '#000000', inset: false },
    ],
    lg: [
      { x: 0, y: 1, blur: 3, spread: 0, opacity: 0.3, color: '#000000', inset: false },
      { x: 0, y: 4, blur: 8, spread: 3, opacity: 0.15, color: '#000000', inset: false },
    ],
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
        ['enter', [0.05, 0.7, 0.1, 1]],
        ['exit', [0.3, 0, 0.8, 0.15]],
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
    controlPaddingX: 'xl',
    buttonRadius: 'full',
    buttonText: 'label',
    inputHeight: 56,
    inputRadius: 'sm',
    inputStyle: 'filled',
    checkboxRadius: 'sm',
    cardRadius: 'md',
    cardPadding: 'lg',
    cardShadow: 'sm',
    cardBorder: false,
    badgeRadius: 'full',
    borderWidth: 1,
  },
  variants,
};
