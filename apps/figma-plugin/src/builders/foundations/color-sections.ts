import type { DesignContext } from '../../context';
import { setFill } from '../../nodes/bind';
import { entriesOf, need } from '../../typed';
import { docFrame, docSwatch, docText } from './doc';

export async function buildPrimitiveColors(
  parent: ChildrenMixin,
  ctx: DesignContext,
): Promise<void> {
  const base = 'foundations/primitives';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 24);
  await docText(section, `${base}/title`, ctx, 'Primitive colors', 'headingMd');
  for (const [palette, steps] of entriesOf(ctx.designSystem.palettes)) {
    const block = docFrame(section, `${base}/${palette}`, ctx, 'VERTICAL', 8);
    await docText(block, `${base}/${palette}/title`, ctx, palette, 'label');
    const row = docFrame(block, `${base}/${palette}/row`, ctx, 'HORIZONTAL', 8);
    for (const step of Object.keys(steps)) {
      const cellKey = `${base}/${palette}/${step}`;
      const cell = docFrame(row, cellKey, ctx, 'VERTICAL', 4);
      const variable = need(ctx.tokens.primitive, `${palette}/${step}`, 'color');
      docSwatch(cell, `${cellKey}/swatch`, ctx, { width: 56, height: 56, fill: variable });
      await docText(cell, `${cellKey}/label`, ctx, step, 'caption', 'textMuted');
    }
  }
}

const WRAP_WIDTH = 640;

/** Light and Dark side by side. Each panel is set to its own mode, so the swatches show that theme. */
export async function buildSemanticColors(
  parent: ChildrenMixin,
  ctx: DesignContext,
): Promise<void> {
  const base = 'foundations/semantic';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 24);
  await docText(section, `${base}/title`, ctx, 'Semantic colors', 'headingMd');
  const panels = docFrame(section, `${base}/panels`, ctx, 'HORIZONTAL', 24);

  for (const mode of ['light', 'dark'] as const) {
    const colors = ctx.tokens.color[mode];
    const target = ctx.tokens.modes[mode];
    const panel = docFrame(panels, `${base}/${mode}`, ctx, 'VERTICAL', 16);
    setFill(panel, need(colors, 'background', 'semantic color'));
    panel.setExplicitVariableModeForCollection(target.collection, target.modeId);
    for (const side of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'] as const)
      panel[side] = 24;
    await docText(
      panel,
      `${base}/${mode}/title`,
      ctx,
      mode === 'light' ? 'Light' : 'Dark',
      'label',
      'text',
      mode,
    );

    const grid = docFrame(panel, `${base}/${mode}/grid`, ctx, 'HORIZONTAL', 16);
    grid.layoutWrap = 'WRAP';
    grid.counterAxisSpacing = 16;
    grid.resize(WRAP_WIDTH, grid.height);
    grid.counterAxisSizingMode = 'AUTO';
    for (const [role, variable] of colors) {
      const cellKey = `${base}/${mode}/${role}`;
      const cell = docFrame(grid, cellKey, ctx, 'VERTICAL', 4);
      docSwatch(cell, `${cellKey}/swatch`, ctx, { width: 72, height: 48, fill: variable, mode });
      await docText(cell, `${cellKey}/label`, ctx, role, 'caption', 'textMuted', mode);
    }
  }
}
