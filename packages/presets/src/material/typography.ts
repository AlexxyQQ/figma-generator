import type { Preset } from '@dsg/core';

/** Material 3 type scale. Our nine names map to the closest of its fifteen roles. */
export const typography: Preset['typography'] = {
  // Display Medium
  display: { font: 'heading', fontWeight: 400, fontSize: 45, lineHeight: 52, letterSpacing: 0 },
  // Headline Large
  headingLg: { font: 'heading', fontWeight: 400, fontSize: 32, lineHeight: 40, letterSpacing: 0 },
  // Headline Small
  headingMd: { font: 'heading', fontWeight: 400, fontSize: 24, lineHeight: 32, letterSpacing: 0 },
  // Title Large
  headingSm: { font: 'heading', fontWeight: 400, fontSize: 22, lineHeight: 28, letterSpacing: 0 },
  // Body Large
  bodyLg: { font: 'body', fontWeight: 400, fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  // Body Medium
  bodyMd: { font: 'body', fontWeight: 400, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  // Body Small
  bodySm: { font: 'body', fontWeight: 400, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  // Label Large
  label: { font: 'body', fontWeight: 500, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  // Label Small
  caption: { font: 'body', fontWeight: 500, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
};
