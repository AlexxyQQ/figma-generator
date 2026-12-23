import type { Breakpoint } from '@dsg/core';
import { useRef } from 'react';
import styles from './GridOverlay.module.css';
import { breakpointAt, gridGeometry } from './grid';
import { useElementWidth } from './useElementWidth';

/** The column grid on top of the preview, for the breakpoint that fits the preview's own width. */
export function GridOverlay({ breakpoints }: { breakpoints: readonly Breakpoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useElementWidth(ref);
  const breakpoint = breakpointAt(breakpoints, width);
  const geometry = breakpoint && gridGeometry(breakpoint, width);
  return (
    <div ref={ref} className={styles.overlay} aria-hidden="true">
      {geometry?.columns.map((column) => (
        <span
          key={column.x}
          className={styles.column}
          style={{ left: column.x, width: column.width }}
        />
      ))}
      {breakpoint && (
        <span className={styles.label}>
          {breakpoint.label} · {breakpoint.columns} columns · {Math.round(width)}px
        </span>
      )}
    </div>
  );
}
