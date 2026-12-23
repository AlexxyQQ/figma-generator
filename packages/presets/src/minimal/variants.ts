import type { Preset } from '@dsg/core';

export const variants: Preset['variants'] = [
  { id: 'default', name: 'Default', description: 'Neutral, quiet and precise.', changes: {} },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Cool teal with generous, rounded, roomy controls.',
    changes: {
      colors: { brand: '#0e7490', secondary: '#4f6d8f' },
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'Plus Jakarta Sans',
      corners: 'large',
      density: 'comfortable',
      shadows: 'subtle',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep green, serif headings, square corners and no shadows.',
    changes: {
      colors: { brand: '#2f7d4a', secondary: '#7a6a3d' },
      headingFont: 'Fraunces',
      bodyFont: 'Inter',
      corners: 'square',
      density: 'compact',
      shadows: 'none',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm orange with pill shapes and bold shadows.',
    changes: {
      colors: { brand: '#c2410c', secondary: '#a1366b' },
      headingFont: 'Poppins',
      bodyFont: 'Nunito Sans',
      corners: 'pill',
      density: 'default',
      shadows: 'strong',
    },
  },
];
