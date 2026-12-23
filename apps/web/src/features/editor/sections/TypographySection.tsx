import { type LineHeightOption, typeStyleFor } from '@dsg/core';
import { useState } from 'react';
import { changeAt } from '../../../state/changes';
import { Disclosure } from '../../../ui/Disclosure';
import { Segmented } from '../../../ui/Segmented';
import { Select } from '../../../ui/Select';
import { Slider } from '../../../ui/Slider';
import { ControlRow } from '../ControlRow';
import { FontControl } from '../FontControl';
import { LIMITS } from '../limits';
import { styleDefaults } from '../styleDefaults';
import { RATIOS, WEIGHTS, withCurrent } from './options';
import { TypeStyleTable } from './TypeStyleTable';
import type { SectionProps } from './types';

const LINE_HEIGHTS: readonly { value: LineHeightOption | 'style'; label: string }[] = [
  { value: 'style', label: 'Style' },
  { value: 'tight', label: 'Tight' },
  { value: 'normal', label: 'Normal' },
  { value: 'relaxed', label: 'Relaxed' },
];

const STYLE_DEFAULT = { value: 'style', label: 'Style default' };

export function TypographySection(props: SectionProps) {
  const { changes, document, preset, designSystem, set } = props;
  const [showStyles, setShowStyles] = useState(false);
  const defaults = styleDefaults(preset, document.variantId);
  const baseSize = changeAt(changes, ['typography', 'baseSize']);
  const ratio = changeAt(changes, ['typography', 'ratio']);
  const weight = changeAt(changes, ['typography', 'headingWeight']);
  const lineHeight = changeAt(changes, ['typography', 'lineHeight']);
  const changedStyles = Object.keys(changeAt(changes, ['typography', 'overrides']) ?? {}).length;

  const fonts = [
    { key: 'headingFont', label: 'Heading font', fallback: defaults.headingFont },
    { key: 'bodyFont', label: 'Body font', fallback: defaults.bodyFont },
    { key: 'monoFont', label: 'Mono font', fallback: defaults.monoFont },
  ] as const;

  return (
    <>
      {fonts.map(({ key, label, fallback }) => (
        <ControlRow
          key={key}
          title={label}
          changed={changes[key] !== undefined}
          onReset={() => set([key], undefined)}
        >
          <FontControl
            label={label}
            value={changes[key] ?? fallback}
            onChange={(font) => set([key], font)}
          />
        </ControlRow>
      ))}
      <ControlRow
        title="Base size"
        changed={baseSize !== undefined}
        onReset={() => set(['typography', 'baseSize'], undefined)}
      >
        <Slider
          label="Base size"
          unit="px"
          {...LIMITS.baseSize}
          value={baseSize ?? typeStyleFor(designSystem, 'bodyMd').value.fontSize}
          onChange={(value) => set(['typography', 'baseSize'], value, 'typography.baseSize')}
        />
      </ControlRow>
      <ControlRow
        title="Size ratio"
        changed={ratio !== undefined}
        onReset={() => set(['typography', 'ratio'], undefined)}
      >
        <Select
          label="Size ratio"
          options={[STYLE_DEFAULT, ...(ratio === undefined ? RATIOS : withCurrent(RATIOS, ratio))]}
          value={ratio === undefined ? 'style' : String(ratio)}
          onChange={(value) =>
            set(['typography', 'ratio'], value === 'style' ? undefined : Number(value))
          }
        />
      </ControlRow>
      <ControlRow
        title="Heading weight"
        changed={weight !== undefined}
        onReset={() => set(['typography', 'headingWeight'], undefined)}
      >
        <Select
          label="Heading weight"
          options={[
            STYLE_DEFAULT,
            ...(weight === undefined ? WEIGHTS : withCurrent(WEIGHTS, weight)),
          ]}
          value={weight === undefined ? 'style' : String(weight)}
          onChange={(value) =>
            set(['typography', 'headingWeight'], value === 'style' ? undefined : Number(value))
          }
        />
      </ControlRow>
      <ControlRow
        title="Line height"
        changed={lineHeight !== undefined}
        onReset={() => set(['typography', 'lineHeight'], undefined)}
      >
        <Segmented
          legend="Line height"
          options={LINE_HEIGHTS}
          value={lineHeight ?? 'style'}
          onChange={(value) =>
            set(['typography', 'lineHeight'], value === 'style' ? undefined : value)
          }
        />
      </ControlRow>
      <Disclosure
        size="row"
        title="Type styles"
        summary={
          changedStyles > 0
            ? `${changedStyles} changed`
            : `${designSystem.typography.styles.length} styles`
        }
        open={showStyles}
        onToggle={() => setShowStyles(!showStyles)}
      >
        <TypeStyleTable {...props} />
      </Disclosure>
    </>
  );
}
