import type { Breakpoint, Changes, DesignSystem } from '../schema';
import { ownOverride } from './changes';

type Layout = DesignSystem['layout'];

/** The narrowest phone we plan for. The first breakpoint starts at 0, which is no real screen. */
const NARROWEST_PHONE = 320;

/** Raised when the breakpoints cannot work together. The message is written for the person editing them. */
export class LayoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LayoutError';
  }
}

/**
 * Width the columns and gutters take together. `maxWidth` limits this content, so the side margins
 * sit outside it, as they do in the exported code and the Figma grid.
 */
export function contentWidth({ margin, maxWidth }: Breakpoint, viewportWidth: number): number {
  return Math.min(viewportWidth - 2 * margin, maxWidth ?? Number.POSITIVE_INFINITY);
}

/** Width of one column. A result of 0 or less means the grid does not fit. */
export function columnWidth(breakpoint: Breakpoint, viewportWidth: number): number {
  const { columns, gutter } = breakpoint;
  return (contentWidth(breakpoint, viewportWidth) - (columns - 1) * gutter) / columns;
}

/** Returns what is wrong with these breakpoints in plain words, or null when they work. */
export function checkLayout(breakpoints: readonly Breakpoint[]): string | null {
  for (const [index, breakpoint] of breakpoints.entries()) {
    const previous = breakpoints[index - 1];
    const { label, minWidth } = breakpoint;
    if (previous === undefined && minWidth !== 0) {
      return `"${label}" is the first breakpoint, so it has to start at 0px to cover every screen.`;
    }
    if (previous !== undefined && minWidth <= previous.minWidth) {
      return `"${label}" starts at ${minWidth}px, which is not wider than "${previous.label}" (${previous.minWidth}px). Each breakpoint must start wider than the one before.`;
    }
    const narrowest = previous === undefined ? NARROWEST_PHONE : minWidth;
    if (columnWidth(breakpoint, narrowest) <= 0) {
      return `"${label}" has no room for its columns at ${narrowest}px. Use fewer columns, or smaller gutters or margins.`;
    }
  }
  return null;
}

/** Throws a LayoutError when the result does not work. */
export function applyLayoutChanges(layout: Layout, changes: Changes['layout']): Layout {
  const breakpoints = layout.breakpoints.map((breakpoint) => ({
    ...breakpoint,
    ...ownOverride(changes?.overrides, breakpoint.id),
  }));
  const problem = checkLayout(breakpoints);
  if (problem !== null) throw new LayoutError(problem);
  return { breakpoints };
}
