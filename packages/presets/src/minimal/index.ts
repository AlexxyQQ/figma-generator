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

export const minimal: Preset = {
  id: 'minimal',
  name: 'Minimal',
  version: 1,
  description: 'A calm, neutral starting point with thin borders and almost no decoration.',
  disclaimer: 'An original style made for this project. It is not based on any company’s design.',
  colorMethod: 'oklch',
  seeds: {
    brand: '#4f46e5',
    secondary: { fromBrand: { chromaScale: 0.4, hueShift: 0 } },
    neutral: { fromBrand: { chromaScale: 0.05, hueShift: 0 } },
    danger: '#dc2626',
    warning: '#d97706',
    success: '#16a34a',
    info: '#0284c7',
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
  variants,
};
