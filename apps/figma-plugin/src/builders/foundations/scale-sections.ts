import type { DesignContext } from '../../context';
import { bindNumber, setBorder, setFill } from '../../nodes/bind';
import { ensureRectangle } from '../../nodes/ensure';
import { entriesOf, need } from '../../typed';
import { docFrame, docSwatch, docText } from './doc';

const SAMPLE_TEXT = 'The quick brown fox jumps over the lazy dog';

export async function buildTypography(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/type';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 24);
  await docText(section, `${base}/title`, ctx, 'Typography', 'headingMd');
  const { styles } = ctx.designSystem.typography;
  for (const group of new Set(styles.map((style) => style.group))) {
    const groupKey = `${base}/group/${group}`;
    const block = docFrame(section, groupKey, ctx, 'VERTICAL', 16);
    await docText(block, `${groupKey}/title`, ctx, group, 'label');
    for (const { id, label, value, compact } of styles.filter((style) => style.group === group)) {
      const rowKey = `${groupKey}/style/${id}`;
      const row = docFrame(block, rowKey, ctx, 'VERTICAL', 4);
      const style = need(ctx.styles.scale, id, 'text style');
      await docText(row, `${rowKey}/sample`, ctx, SAMPLE_TEXT, style);
      const size = `${value.fontSize}/${value.lineHeight}px`;
      const phone = compact ? ` · phone ${compact.fontSize}/${compact.lineHeight}px` : '';
      const detail = `${label} · ${value.fontFamily} ${value.fontWeight} · ${size}${phone}`;
      await docText(row, `${rowKey}/detail`, ctx, detail, 'caption', 'textMuted');
    }
  }
}

export async function buildSpacing(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/spacing';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 16);
  await docText(section, `${base}/title`, ctx, 'Spacing', 'headingMd');
  for (const { id, label, value } of ctx.designSystem.spacing.steps) {
    const row = docFrame(section, `${base}/step/${id}`, ctx, 'HORIZONTAL', 16, 'CENTER');
    await docText(
      row,
      `${base}/step/${id}/label`,
      ctx,
      `${label} · ${value}px`,
      'caption',
      'textMuted',
    );
    const bar = ensureRectangle(row, `${base}/step/${id}/bar`, ctx.run);
    bar.resize(Math.max(value, 1), 16);
    setFill(bar, need(ctx.tokens.color.light, 'primary', 'semantic color'));
    bindNumber(bar, 'width', need(ctx.tokens.spacingSteps, id, 'spacing step'));
  }
}

export async function buildRadius(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/radius';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 16);
  await docText(section, `${base}/title`, ctx, 'Radius', 'headingMd');
  const row = docFrame(section, `${base}/row`, ctx, 'HORIZONTAL', 24);
  for (const { id, label, value } of ctx.designSystem.radius.steps) {
    const cell = docFrame(row, `${base}/step/${id}`, ctx, 'VERTICAL', 8);
    const tile = ensureRectangle(cell, `${base}/step/${id}/tile`, ctx.run);
    tile.resize(72, 72);
    setFill(tile, need(ctx.tokens.color.light, 'surfaceSunken', 'semantic color'));
    setBorder(
      tile,
      need(ctx.tokens.color.light, 'borderStrong', 'semantic color'),
      ctx.tokens.borderWidth,
    );
    bindNumber(tile, 'cornerRadius', need(ctx.tokens.radiusSteps, id, 'radius step'));
    await docText(
      cell,
      `${base}/step/${id}/label`,
      ctx,
      `${label} · ${value}px`,
      'caption',
      'textMuted',
    );
  }
}

export async function buildShadows(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/shadows';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 16);
  await docText(section, `${base}/title`, ctx, 'Shadows', 'headingMd');
  const row = docFrame(section, `${base}/row`, ctx, 'HORIZONTAL', 32);
  for (const [name] of entriesOf(ctx.designSystem.shadows)) {
    const cell = docFrame(row, `${base}/${name}`, ctx, 'VERTICAL', 12);
    const tile = docSwatch(cell, `${base}/${name}/tile`, ctx, {
      width: 96,
      height: 96,
      fill: need(ctx.tokens.color.light, 'surfaceRaised', 'semantic color'),
      radius: 'md',
    });
    await tile.setEffectStyleIdAsync(ctx.styles.shadow.get(name)?.id ?? '');
    await docText(cell, `${base}/${name}/label`, ctx, name, 'caption', 'textMuted');
  }
}
