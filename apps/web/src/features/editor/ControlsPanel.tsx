import type { CornerOption, DensityOption, DesignDocument, Preset, ShadowOption } from '@dsg/core';
import { RotateCcw } from 'lucide-react';
import {
  type ChangeKey,
  type ChangeValues,
  currentValue,
  withChange,
  withoutChanges,
} from '../../state/changes';
import { Button } from '../../ui/Button';
import { Segmented } from '../../ui/Segmented';
import { Select } from '../../ui/Select';
import { BrandColorControl } from './BrandColorControl';
import { ControlRow } from './ControlRow';
import styles from './ControlsPanel.module.css';
import { FontControl } from './FontControl';
import { styleDefaults } from './styleDefaults';

interface ControlsPanelProps {
  document: DesignDocument;
  preset: Preset;
  onEdit: (change: (document: DesignDocument) => DesignDocument, mergeKey?: string) => void;
}

const CORNERS: readonly { value: CornerOption | 'style'; label: string }[] = [
  { value: 'style', label: 'Style default' },
  { value: 'square', label: 'Square' },
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'pill', label: 'Pill' },
];
const DENSITIES: readonly { value: DensityOption; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'comfortable', label: 'Roomy' },
];
const SHADOWS: readonly { value: ShadowOption | 'style'; label: string }[] = [
  { value: 'style', label: 'Style' },
  { value: 'none', label: 'None' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'strong', label: 'Strong' },
];

export function ControlsPanel({ document, preset, onEdit }: ControlsPanelProps) {
  const { changes } = document;
  const defaults = styleDefaults(preset, document.variantId);

  const set = <K extends ChangeKey>(key: K, value: ChangeValues[K] | undefined, merge?: string) =>
    onEdit((doc) => withChange(doc, key, value), merge);
  const has = (key: ChangeKey) => currentValue(changes, key) !== undefined;
  const reset = (key: ChangeKey) => () => set(key, undefined);
  const anyChange = Object.keys(changes).length > 0;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>Customize</h2>
        <Button
          variant="quiet"
          icon={<RotateCcw size={14} aria-hidden="true" />}
          disabled={!anyChange}
          onClick={() => onEdit(withoutChanges)}
        >
          Reset all
        </Button>
      </div>
      <ControlRow title="Brand color" changed={has('brand')} onReset={reset('brand')}>
        <BrandColorControl
          value={changes.colors?.brand ?? defaults.brand}
          onChange={(hex) => set('brand', hex, 'brand')}
        />
        {preset.colorMethod === 'materialTones' && (
          <p className={styles.hint}>
            This style mixes its own tones from your color, so the exact color may not appear.
          </p>
        )}
      </ControlRow>
      <ControlRow title="Heading font" changed={has('headingFont')} onReset={reset('headingFont')}>
        <FontControl
          label="Heading font"
          value={changes.headingFont ?? defaults.headingFont}
          onChange={(font) => set('headingFont', font)}
        />
      </ControlRow>
      <ControlRow title="Body font" changed={has('bodyFont')} onReset={reset('bodyFont')}>
        <FontControl
          label="Body font"
          value={changes.bodyFont ?? defaults.bodyFont}
          onChange={(font) => set('bodyFont', font)}
        />
      </ControlRow>
      <ControlRow title="Corners" changed={has('corners')} onReset={reset('corners')}>
        <Select
          label="Corners"
          options={CORNERS}
          value={changes.corners ?? 'style'}
          onChange={(value) => set('corners', value === 'style' ? undefined : value)}
        />
      </ControlRow>
      <ControlRow title="Density" changed={has('density')} onReset={reset('density')}>
        <Segmented
          legend="Density"
          options={DENSITIES}
          value={changes.density ?? defaults.density}
          onChange={(value) => set('density', value === defaults.density ? undefined : value)}
        />
      </ControlRow>
      <ControlRow title="Shadows" changed={has('shadows')} onReset={reset('shadows')}>
        <Segmented
          legend="Shadows"
          options={SHADOWS}
          value={changes.shadows ?? 'style'}
          onChange={(value) => set('shadows', value === 'style' ? undefined : value)}
        />
      </ControlRow>
    </div>
  );
}
