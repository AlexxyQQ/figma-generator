import type { Preset } from '@dsg/core';

export const variants: Preset['variants'] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Carbon blue, IBM Plex and square, dense controls.',
    changes: {},
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Cyan, condensed headings and a softer, pill-shaped control set.',
    changes: {
      colors: { brand: '#0072c3' },
      headingFont: 'IBM Plex Sans Condensed',
      bodyFont: 'IBM Plex Sans',
      corners: 'pill',
      density: 'default',
      shadows: 'subtle',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Green with serif headings, tight spacing and no shadows.',
    changes: {
      colors: { brand: '#198038' },
      headingFont: 'IBM Plex Serif',
      bodyFont: 'IBM Plex Sans',
      corners: 'square',
      density: 'compact',
      shadows: 'none',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Burnt orange, a rounded body font, roomy controls and strong shadows.',
    changes: {
      colors: { brand: '#ba4e00' },
      headingFont: 'Space Grotesk',
      bodyFont: 'DM Sans',
      corners: 'medium',
      density: 'comfortable',
      shadows: 'strong',
    },
  },
];
