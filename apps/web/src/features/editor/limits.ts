/** The range each number may take. These match `changesSchema` in @dsg/core, and a test checks that. */
export const LIMITS = {
  baseSize: { min: 14, max: 20 },
  fontSize: { min: 6, max: 200 },
  lineHeight: { min: 6, max: 300 },
  letterSpacing: { min: -10, max: 20 },
  pixels: { min: 0, max: 9999 },
  columns: { min: 1, max: 24 },
  gutter: { min: 0, max: 200 },
  margin: { min: 0, max: 400 },
  minWidth: { min: 0, max: 4000 },
  maxWidth: { min: 200, max: 4000 },
} as const;
