import type { TypeStyle } from '@dsg/core';
import { useState } from 'react';
import { changeAt, type SetChange } from '../../../state/changes';
import { Disclosure } from '../../../ui/Disclosure';
import { NumberField } from '../../../ui/NumberField';
import { Select } from '../../../ui/Select';
import { LIMITS } from '../limits';
import { ResetLink } from '../ResetLink';
import { WEIGHTS, withCurrent } from './options';
import styles from './section.module.css';
import type { SectionProps } from './types';

interface TypeStyleRowProps {
  style: TypeStyle;
  changes: SectionProps['changes'];
  set: SetChange;
}

type Field = 'fontSize' | 'lineHeight' | 'letterSpacing' | 'fontWeight';

export function TypeStyleRow({ style, changes, set }: TypeStyleRowProps) {
  const [open, setOpen] = useState(false);
  const override = changeAt(changes, ['typography', 'overrides', style.id]);
  const { fontSize, lineHeight, letterSpacing, fontWeight } = { ...style.value, ...override };
  const write = (field: Field, value: number) =>
    set(['typography', 'overrides', style.id, field], value);

  return (
    <Disclosure
      size="row"
      title={style.label}
      summary={`${fontSize}/${lineHeight} · ${fontWeight}`}
      open={open}
      onToggle={() => setOpen(!open)}
      actions={
        override !== undefined && (
          <>
            <span>Changed</span>
            <ResetLink
              label={`Reset ${style.label} style`}
              onClick={() => set(['typography', 'overrides', style.id], undefined)}
            />
          </>
        )
      }
    >
      <div className={styles.pair}>
        <NumberField
          label="Size"
          unit="px"
          {...LIMITS.fontSize}
          value={fontSize}
          onCommit={(value) => write('fontSize', value)}
        />
        <NumberField
          label="Line height"
          unit="px"
          {...LIMITS.lineHeight}
          value={lineHeight}
          onCommit={(value) => write('lineHeight', value)}
        />
        <NumberField
          label="Letter spacing"
          unit="px"
          {...LIMITS.letterSpacing}
          value={letterSpacing}
          onCommit={(value) => write('letterSpacing', value)}
        />
        <Select
          label="Weight"
          options={withCurrent(WEIGHTS, fontWeight)}
          value={String(fontWeight)}
          onChange={(value) => write('fontWeight', Number(value))}
        />
      </div>
    </Disclosure>
  );
}
