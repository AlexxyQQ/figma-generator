import type { Preset } from '@dsg/core';

export const variants: Preset['variants'] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Phone blue, Inter, soft corners and flat grouped lists.',
    changes: {},
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Teal with rounded type, pill controls and airy spacing.',
    changes: {
      colors: { brand: '#007a8a' },
      headingFont: 'Nunito',
      bodyFont: 'Nunito',
      corners: 'pill',
      density: 'comfortable',
      shadows: 'subtle',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Green with a geometric font, tighter spacing and square corners.',
    changes: {
      colors: { brand: '#1f7a3d' },
      headingFont: 'Manrope',
      bodyFont: 'Inter',
      corners: 'square',
      density: 'compact',
      shadows: 'none',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm orange with large corners and floating, shadowed cards.',
    changes: {
      colors: { brand: '#c2410c' },
      headingFont: 'DM Sans',
      bodyFont: 'DM Sans',
      corners: 'large',
      density: 'default',
      shadows: 'strong',
    },
  },
];
