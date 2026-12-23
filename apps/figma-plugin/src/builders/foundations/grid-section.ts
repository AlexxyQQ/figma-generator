import type { Breakpoint } from '@dsg/core';
import type { DesignContext } from '../../context';
import { setFill } from '../../nodes/bind';
import { ensureFrame } from '../../nodes/ensure';
import { need } from '../../typed';
import { docFrame, docText } from './doc';

const SAMPLE_HEIGHT = 120;
const NARROWEST_SAMPLE = 360;

/** Wide enough to show the grid: a capped grid is centered, so its margins show beside it. */
function sampleWidth({ minWidth, maxWidth, margin }: Breakpoint): number {
  return maxWidth === null ? Math.max(minWidth, NARROWEST_SAMPLE) : maxWidth + margin * 2;
}

function describe(breakpoint: Breakpoint): string {
  const { label, minWidth, columns, gutter, margin, maxWidth } = breakpoint;
  const limit = maxWidth === null ? '' : ` · max width ${maxWidth}px`;
  return `${label} · from ${minWidth}px · ${columns} columns · gutter ${gutter}px · margin ${margin}px${limit}`;
}

/** One frame per breakpoint with its grid style applied, so the columns can be seen. */
export async function buildGrids(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/grid';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 24);
  await docText(section, `${base}/title`, ctx, 'Grid', 'headingMd');
  for (const breakpoint of ctx.designSystem.layout.breakpoints) {
    const key = `${base}/breakpoint/${breakpoint.id}`;
    const block = docFrame(section, key, ctx, 'VERTICAL', 8);
    await docText(block, `${key}/label`, ctx, describe(breakpoint), 'caption', 'textMuted');
    const sample = ensureFrame(block, `${key}/sample`, ctx.run);
    sample.resize(sampleWidth(breakpoint), SAMPLE_HEIGHT);
    sample.clipsContent = false;
    setFill(sample, need(ctx.tokens.color.light, 'surfaceSunken', 'semantic color'));
    await sample.setGridStyleIdAsync(need(ctx.styles.grid, breakpoint.id, 'grid style').id);
  }
}
