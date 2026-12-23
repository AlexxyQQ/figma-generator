import type { Preset } from '@dsg/core';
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
  fonts: { heading: 'Roboto', body: 'Roboto' },
  typography,
  spacing: { '2xs': 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32, '3xl': 48 },
  radius: { none: 0, sm: 4, md: 12, lg: 16, full: 9999 },
  shadows: {
    none: [],
    sm: [
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3 },
      { x: 0, y: 1, blur: 3, spread: 1, opacity: 0.15 },
    ],
    md: [
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3 },
      { x: 0, y: 2, blur: 6, spread: 2, opacity: 0.15 },
    ],
    lg: [
      { x: 0, y: 1, blur: 3, spread: 0, opacity: 0.3 },
      { x: 0, y: 4, blur: 8, spread: 3, opacity: 0.15 },
    ],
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
