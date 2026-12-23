import { type Breakpoint, type BreakpointChanges, checkLayout } from '@dsg/core';
import { useState } from 'react';
import { changeAt, type SetChange } from '../../../state/changes';
import { Checkbox } from '../../../ui/Checkbox';
import { Disclosure } from '../../../ui/Disclosure';
import { NumberField } from '../../../ui/NumberField';
import { LIMITS } from '../limits';
import { ResetLink } from '../ResetLink';
import styles from './section.module.css';
import type { SectionProps } from './types';

/** Where a screen starts to count as limited when someone turns the limit back on. */
const DEFAULT_MAX_WIDTH = 1200;

interface BreakpointRowProps {
  breakpoint: Breakpoint;
  all: readonly Breakpoint[];
  changes: SectionProps['changes'];
  set: SetChange;
}

type Field = keyof BreakpointChanges;

export function BreakpointRow({ breakpoint, all, changes, set }: BreakpointRowProps) {
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const edited = changeAt(changes, ['layout', 'overrides', breakpoint.id]) !== undefined;
  const isFirst = breakpoint === all[0];
  const { columns, gutter, margin, minWidth, maxWidth } = breakpoint;

  /** Names what is wrong with the layout this change would make, or null when it works. */
  const check = (patch: BreakpointChanges) =>
    checkLayout(all.map((item) => (item === breakpoint ? { ...item, ...patch } : item)));

  const write = (field: Field, value: number | null) => {
    setProblem(null);
    set(['layout', 'overrides', breakpoint.id, field], value);
  };

  function setLimit(limited: boolean) {
    const value = limited ? Math.max(DEFAULT_MAX_WIDTH, minWidth + 1) : null;
    const message = check({ maxWidth: value });
    if (message === null) write('maxWidth', value);
    else setProblem(message);
  }

  return (
    <Disclosure
      size="row"
      title={breakpoint.label}
      summary={`${columns} columns`}
      open={open}
      onToggle={() => setOpen(!open)}
      actions={
        edited && (
          <>
            <span>Changed</span>
            <ResetLink
              label={`Reset ${breakpoint.label} grid`}
              onClick={() => set(['layout', 'overrides', breakpoint.id], undefined)}
            />
          </>
        )
      }
    >
      <div className={styles.pair}>
        <NumberField
          label="Columns"
          integer
          {...LIMITS.columns}
          value={columns}
          validate={(value) => check({ columns: value })}
          onCommit={(value) => write('columns', value)}
        />
        <NumberField
          label="Gutter"
          unit="px"
          {...LIMITS.gutter}
          value={gutter}
          validate={(value) => check({ gutter: value })}
          onCommit={(value) => write('gutter', value)}
        />
        <NumberField
          label="Margin"
          unit="px"
          {...LIMITS.margin}
          value={margin}
          validate={(value) => check({ margin: value })}
          onCommit={(value) => write('margin', value)}
        />
        {!isFirst && (
          <NumberField
            label="Starts at"
            unit="px"
            integer
            {...LIMITS.minWidth}
            value={minWidth}
            validate={(value) => check({ minWidth: value })}
            onCommit={(value) => write('minWidth', value)}
          />
        )}
      </div>
      <div className={styles.list}>
        <Checkbox
          label="No width limit"
          checked={maxWidth === null}
          onChange={(unlimited) => setLimit(!unlimited)}
        />
        {maxWidth !== null && (
          <NumberField
            label="Max content width"
            unit="px"
            {...LIMITS.maxWidth}
            value={maxWidth}
            validate={(value) => check({ maxWidth: value })}
            onCommit={(value) => write('maxWidth', value)}
          />
        )}
        {problem && (
          <p role="alert" className={styles.problem}>
            {problem}
          </p>
        )}
      </div>
    </Disclosure>
  );
}
