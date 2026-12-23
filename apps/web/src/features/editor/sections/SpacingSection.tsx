import { type DensityOption, SPACING_BASES } from '@dsg/core';
import { useState } from 'react';
import { changeAt } from '../../../state/changes';
import { Disclosure } from '../../../ui/Disclosure';
import { Segmented } from '../../../ui/Segmented';
import { ControlRow } from '../ControlRow';
import { styleDefaults } from '../styleDefaults';
import { StepList } from './StepList';
import type { SectionProps } from './types';

const BASES = [
  { value: 'style', label: 'Style' },
  ...SPACING_BASES.map((base) => ({ value: String(base), label: String(base) })),
];
const DENSITIES: readonly { value: DensityOption; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'comfortable', label: 'Roomy' },
];

export function SpacingSection({ document, changes, preset, designSystem, set }: SectionProps) {
  const [showSteps, setShowSteps] = useState(false);
  const defaults = styleDefaults(preset, document.variantId);
  const base = changeAt(changes, ['spacing', 'base']);
  const overrides = changeAt(changes, ['spacing', 'overrides']);
  const changedSteps = Object.keys(overrides ?? {}).length;

  return (
    <>
      <ControlRow
        title="Base unit"
        changed={base !== undefined}
        onReset={() => set(['spacing', 'base'], undefined)}
      >
        <Segmented
          legend="Base unit"
          options={BASES}
          value={base === undefined ? 'style' : String(base)}
          onChange={(value) =>
            set(
              ['spacing', 'base'],
              SPACING_BASES.find((candidate) => String(candidate) === value),
            )
          }
        />
      </ControlRow>
      <ControlRow
        title="Density"
        changed={changes.density !== undefined}
        onReset={() => set(['density'], undefined)}
      >
        <Segmented
          legend="Density"
          options={DENSITIES}
          value={changes.density ?? defaults.density}
          onChange={(value) => set(['density'], value === defaults.density ? undefined : value)}
        />
      </ControlRow>
      <Disclosure
        size="row"
        title="Spacing steps"
        summary={
          changedSteps > 0
            ? `${changedSteps} changed`
            : `${designSystem.spacing.steps.length} steps`
        }
        open={showSteps}
        onToggle={() => setShowSteps(!showSteps)}
      >
        <StepList
          kind="spacing"
          steps={designSystem.spacing.steps}
          overrides={overrides}
          onSet={(id, value) => set(['spacing', 'overrides', id], value)}
        />
      </Disclosure>
    </>
  );
}
