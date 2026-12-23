import type { ShadowOption } from '@dsg/core';
import { Segmented } from '../../../ui/Segmented';
import { ControlRow } from '../ControlRow';
import type { SectionProps } from './types';

const SHADOWS: readonly { value: ShadowOption | 'style'; label: string }[] = [
  { value: 'style', label: 'Style' },
  { value: 'none', label: 'None' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'strong', label: 'Strong' },
];

export function EffectsSection({ changes, set }: SectionProps) {
  return (
    <ControlRow
      title="Shadows"
      changed={changes.shadows !== undefined}
      onReset={() => set(['shadows'], undefined)}
    >
      <Segmented
        legend="Shadows"
        options={SHADOWS}
        value={changes.shadows ?? 'style'}
        onChange={(value) => set(['shadows'], value === 'style' ? undefined : value)}
      />
    </ControlRow>
  );
}
