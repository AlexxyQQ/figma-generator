import type { PaletteName } from '@dsg/core';
import { useState } from 'react';
import { Disclosure } from '../../../ui/Disclosure';
import { PaletteRow } from './PaletteRow';
import type { SectionProps } from './types';

const OTHER_PALETTES: readonly { name: PaletteName; label: string }[] = [
  { name: 'secondary', label: 'Secondary' },
  { name: 'neutral', label: 'Gray' },
  { name: 'danger', label: 'Danger' },
  { name: 'warning', label: 'Warning' },
  { name: 'success', label: 'Success' },
  { name: 'info', label: 'Info' },
];

export function ColorSection(props: SectionProps) {
  const [showOthers, setShowOthers] = useState(false);
  const othersEdited = OTHER_PALETTES.some(
    ({ name }) => props.changes.colors?.[name] !== undefined,
  );
  return (
    <>
      <PaletteRow {...props} name="brand" label="Brand" />
      <Disclosure
        size="row"
        title="Other colors"
        summary={othersEdited ? 'Edited' : undefined}
        open={showOthers}
        onToggle={() => setShowOthers(!showOthers)}
      >
        {OTHER_PALETTES.map(({ name, label }) => (
          <PaletteRow key={name} {...props} name={name} label={label} />
        ))}
      </Disclosure>
    </>
  );
}
