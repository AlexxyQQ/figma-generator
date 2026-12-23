import type { Preset } from '@dsg/core';
import { carbon } from './carbon';
import { cupertino } from './cupertino';
import { material } from './material';
import { minimal } from './minimal';

/** Every style, in the order the gallery shows them. To add one, add its folder and one line here. */
export const PRESETS: readonly Preset[] = [minimal, material, carbon, cupertino];

export function findPreset(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
