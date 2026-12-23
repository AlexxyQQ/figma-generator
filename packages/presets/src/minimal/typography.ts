import type { Preset } from '@dsg/core';

export const typography: Preset['typography'] = {
  display: { font: 'heading', fontWeight: 700, fontSize: 48, lineHeight: 56, letterSpacing: -1 },
  headingLg: {
    font: 'heading',
    fontWeight: 600,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.6,
  },
  headingMd: {
    font: 'heading',
    fontWeight: 600,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  headingSm: {
    font: 'heading',
    fontWeight: 600,
    fontSize: 18,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  bodyLg: { font: 'body', fontWeight: 400, fontSize: 18, lineHeight: 28, letterSpacing: 0 },
  bodyMd: { font: 'body', fontWeight: 400, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodySm: { font: 'body', fontWeight: 400, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  label: { font: 'body', fontWeight: 500, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  caption: { font: 'body', fontWeight: 400, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
};
