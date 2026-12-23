import type { ColorRef, PaletteName } from '@dsg/core';

export const ref = (palette: PaletteName, step: number): ColorRef => ({
  palette,
  step: String(step),
});
