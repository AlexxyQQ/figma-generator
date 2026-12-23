import type { CornerOption } from '@dsg/core';
import { useState } from 'react';
import { changeAt } from '../../../state/changes';
import { Disclosure } from '../../../ui/Disclosure';
import { Select } from '../../../ui/Select';
import { ControlRow } from '../ControlRow';
import { StepList } from './StepList';
import type { SectionProps } from './types';

const CORNERS: readonly { value: CornerOption | 'style'; label: string }[] = [
  { value: 'style', label: 'Style default' },
  { value: 'square', label: 'Square' },
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'pill', label: 'Pill' },
];

export function ShapeSection({ changes, designSystem, set }: SectionProps) {
  const [showSteps, setShowSteps] = useState(false);
  const overrides = changeAt(changes, ['radius', 'overrides']);
  const changedSteps = Object.keys(overrides ?? {}).length;

  return (
    <>
      <ControlRow
        title="Corners"
        changed={changes.corners !== undefined}
        onReset={() => set(['corners'], undefined)}
      >
        <Select
          label="Corners"
          options={CORNERS}
          value={changes.corners ?? 'style'}
          onChange={(value) => set(['corners'], value === 'style' ? undefined : value)}
        />
      </ControlRow>
      <Disclosure
        size="row"
        title="Corner radius steps"
        summary={
          changedSteps > 0 ? `${changedSteps} changed` : `${designSystem.radius.steps.length} steps`
        }
        open={showSteps}
        onToggle={() => setShowSteps(!showSteps)}
      >
        <StepList
          kind="radius"
          steps={designSystem.radius.steps}
          overrides={overrides}
          onSet={(id, value) => set(['radius', 'overrides', id], value)}
        />
      </Disclosure>
    </>
  );
}
