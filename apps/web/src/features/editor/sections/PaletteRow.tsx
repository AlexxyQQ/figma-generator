import { type PaletteName, paletteColor } from '@dsg/core';
import { changeAt } from '../../../state/changes';
import { ColorControl } from '../ColorControl';
import { ControlRow } from '../ControlRow';
import styles from './section.module.css';
import type { SectionProps } from './types';

interface PaletteRowProps extends SectionProps {
  name: PaletteName;
  label: string;
}

export function PaletteRow({ name, label, changes, preset, document, set }: PaletteRowProps) {
  const chosen = changeAt(changes, ['colors', name]);
  const value = paletteColor(preset, document, name);
  const followsBrand = name !== 'brand' && typeof preset.seeds[name] !== 'string';
  return (
    <ControlRow
      title={`${label.toLowerCase()} color`}
      changed={chosen !== undefined}
      onReset={() => set(['colors', name], undefined)}
    >
      <ColorControl
        label={name === 'brand' ? 'Brand color' : `${label} color`}
        value={value}
        onChange={(hex) => set(['colors', name], hex, `colors.${name}`)}
      />
      {name === 'brand' && preset.colorMethod === 'materialTones' && (
        <p className={styles.hint}>
          This style mixes its own tones from your color, so the exact color may not appear.
        </p>
      )}
      {followsBrand && chosen === undefined && (
        <p className={styles.hint}>Follows your brand color until you pick one.</p>
      )}
    </ControlRow>
  );
}
