import type { Preset } from '@dsg/core';
import { material } from './material';
import { minimal } from './minimal';

/** Every style, in the order the gallery shows them. To add one, add its folder and one line here. */
export const PRESETS: readonly Preset[] = [minimal, material];

export function findPreset(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
