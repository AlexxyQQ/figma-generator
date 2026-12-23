import { type Breakpoint, columnWidth, contentWidth } from '@dsg/core';

/** The breakpoint in force at this width: the last one that has started. */
export function breakpointAt(
  breakpoints: readonly Breakpoint[],
  width: number,
): Breakpoint | undefined {
  return breakpoints.findLast((breakpoint) => breakpoint.minWidth <= width) ?? breakpoints[0];
}

export interface GridGeometry {
  /** Where the grid box starts. A grid with a max width is centered. */
  left: number;
  /** The grid box, margins included. */
  width: number;
  columnWidth: number;
  /** Empty when the columns do not fit at this width. */
  columns: { x: number; width: number }[];
}

export function gridGeometry(breakpoint: Breakpoint, viewportWidth: number): GridGeometry {
  const { columns, gutter, margin } = breakpoint;
  const width = contentWidth(breakpoint, viewportWidth) + 2 * margin;
  const left = (viewportWidth - width) / 2;
  const column = columnWidth(breakpoint, viewportWidth);
  return {
    left,
    width,
    columnWidth: column,
    columns:
      column > 0
        ? Array.from({ length: columns }, (_, index) => ({
            x: left + margin + index * (column + gutter),
            width: column,
          }))
        : [],
  };
}

/** A screen width to draw each breakpoint on: the widest one it covers. The last has no end. */
export function sampleWidth(breakpoints: readonly Breakpoint[], index: number): number {
  const next = breakpoints[index + 1];
  const current = breakpoints[index];
  if (next) return next.minWidth - 1;
  if (!current) return 0;
  return Math.max(360, (current.maxWidth ?? current.minWidth) + 160);
}
