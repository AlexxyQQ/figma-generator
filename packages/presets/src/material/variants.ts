import type { Preset } from '@dsg/core';

export const variants: Preset['variants'] = [
  { id: 'default', name: 'Default', description: 'The baseline purple with Roboto.', changes: {} },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Deep teal, large corners and roomy spacing.',
    changes: {
      colors: { brand: '#00677f' },
      headingFont: 'Roboto Flex',
      bodyFont: 'Roboto',
      corners: 'large',
      density: 'comfortable',
      shadows: 'subtle',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Natural green, serif headings, small corners and flat surfaces.',
    changes: {
      colors: { brand: '#3a6b2f' },
      headingFont: 'Lora',
      bodyFont: 'Source Sans 3',
      corners: 'small',
      density: 'compact',
      shadows: 'none',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm terracotta, rounded type, pill shapes and strong elevation.',
    changes: {
      colors: { brand: '#a8442a' },
      headingFont: 'Poppins',
      bodyFont: 'Poppins',
      corners: 'pill',
      density: 'default',
      shadows: 'strong',
    },
  },
];
