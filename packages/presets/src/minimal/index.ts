import type { Preset } from '@dsg/core';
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
  fonts: { heading: 'Inter', body: 'Inter' },
  typography,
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
  variants,
};
