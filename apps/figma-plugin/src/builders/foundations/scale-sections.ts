import type { DesignContext } from '../../context';
import { bindNumber, setBorder, setFill } from '../../nodes/bind';
import { ensureRectangle } from '../../nodes/ensure';
import { entriesOf, need } from '../../typed';
import { docFrame, docSwatch, docText } from './doc';

export async function buildTypography(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/type';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 24);
  await docText(section, `${base}/title`, ctx, 'Typography', 'headingMd');
  for (const [name, spec] of entriesOf(ctx.designSystem.typography)) {
    const row = docFrame(section, `${base}/${name}`, ctx, 'VERTICAL', 4);
    await docText(
      row,
      `${base}/${name}/sample`,
      ctx,
      'The quick brown fox jumps over the lazy dog',
      name,
    );
    const detail = `${name} · ${spec.fontFamily} ${spec.fontWeight} · ${spec.fontSize}/${spec.lineHeight}px`;
    await docText(row, `${base}/${name}/detail`, ctx, detail, 'caption', 'textMuted');
  }
}

export async function buildSpacing(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/spacing';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 16);
  await docText(section, `${base}/title`, ctx, 'Spacing', 'headingMd');
  for (const [name, value] of entriesOf(ctx.designSystem.spacing)) {
    const row = docFrame(section, `${base}/${name}`, ctx, 'HORIZONTAL', 16, 'CENTER');
    await docText(
      row,
      `${base}/${name}/label`,
      ctx,
      `${name} · ${value}px`,
      'caption',
      'textMuted',
    );
    const bar = ensureRectangle(row, `${base}/${name}/bar`, ctx.run);
    bar.resize(Math.max(value, 1), 16);
    setFill(bar, need(ctx.tokens.color.light, 'primary', 'semantic color'));
    bindNumber(bar, 'width', need(ctx.tokens.space, name, 'spacing'));
  }
}

export async function buildRadius(parent: ChildrenMixin, ctx: DesignContext): Promise<void> {
  const base = 'foundations/radius';
  const section = docFrame(parent, base, ctx, 'VERTICAL', 16);
  await docText(section, `${base}/title`, ctx, 'Radius', 'headingMd');
  const row = docFrame(section, `${base}/row`, ctx, 'HORIZONTAL', 24);
  for (const [name, value] of entriesOf(ctx.designSystem.radius)) {
    const cell = docFrame(row, `${base}/${name}`, ctx, 'VERTICAL', 8);
    const tile = ensureRectangle(cell, `${base}/${name}/tile`, ctx.run);
    tile.resize(72, 72);
    setFill(tile, need(ctx.tokens.color.light, 'surfaceSunken', 'semantic color'));
    setBorder(
      tile,
      need(ctx.tokens.color.light, 'borderStrong', 'semantic color'),
      ctx.tokens.borderWidth,
    );
    bindNumber(tile, 'cornerRadius', need(ctx.tokens.radius, name, 'radius'));
    await docText(
      cell,
      `${base}/${name}/label`,
      ctx,
      `${name} · ${value}px`,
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
