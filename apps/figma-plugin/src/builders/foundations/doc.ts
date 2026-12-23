import type { ThemeMode } from '@dsg/core';
import type { DesignContext } from '../../context';
import { resetAutoLayout } from '../../nodes/auto-layout';
import { bindNumber, setBorder, setFill } from '../../nodes/bind';
import { ensureFrame, ensureRectangle, ensureText } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import { need } from '../../typed';

export function docFrame(
  parent: ChildrenMixin,
  key: string,
  ctx: DesignContext,
  direction: 'HORIZONTAL' | 'VERTICAL',
  gap: number,
  counterAlign: 'MIN' | 'CENTER' = 'MIN',
): FrameNode {
  const frame = ensureFrame(parent, key, ctx.run);
  resetAutoLayout(frame, { direction, counterAlign });
  frame.itemSpacing = gap;
  frame.fills = [];
  frame.clipsContent = false;
  return frame;
}

/**
 * Text is rewritten on every run: it is documentation, not something the user edits.
 * `style` is a role such as "headingMd", or a text style that is already in hand.
 */
export async function docText(
  parent: ChildrenMixin,
  key: string,
  ctx: DesignContext,
  text: string,
  style: string | TextStyle,
  colorRole = 'text',
  mode: ThemeMode = 'light',
): Promise<TextNode> {
  const node = ensureText(parent, key, ctx.run);
  await styleText(
    node,
    typeof style === 'string' ? need(ctx.styles.text, style, 'text style') : style,
    need(ctx.tokens.color[mode], colorRole, 'semantic color'),
  );
  if (node.characters !== text) node.characters = text;
  return node;
}

export interface SwatchOptions {
  width: number;
  height: number;
  fill: Variable;
  radius?: string;
  mode?: ThemeMode;
}

/** A filled rectangle bound to variables, with a hairline border so pale colors stay visible. */
export function docSwatch(
  parent: ChildrenMixin,
  key: string,
  ctx: DesignContext,
  options: SwatchOptions,
): RectangleNode {
  const rectangle = ensureRectangle(parent, key, ctx.run);
  rectangle.resize(options.width, options.height);
  setFill(rectangle, options.fill);
  setBorder(
    rectangle,
    need(ctx.tokens.color[options.mode ?? 'light'], 'border', 'semantic color'),
    ctx.tokens.borderWidth,
  );
  const radius = need(ctx.tokens.radius, options.radius ?? 'sm', 'radius');
  bindNumber(rectangle, 'cornerRadius', radius);
  return rectangle;
}
