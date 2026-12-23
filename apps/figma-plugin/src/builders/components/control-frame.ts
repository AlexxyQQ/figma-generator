import type { DesignContext } from '../../context';
import { resetAutoLayout } from '../../nodes/auto-layout';
import { bindNumber } from '../../nodes/bind';
import { radiusOf, spaceOf } from './tokens';

export interface ControlFrameOptions {
  /** Fixed width. Without it the control hugs its content. */
  width?: number;
  height: { pixels: number; variable: Variable };
  radius: string;
  primaryAlign: 'MIN' | 'CENTER';
}

export function applyControlFrame(
  frame: ComponentNode,
  ctx: DesignContext,
  options: ControlFrameOptions,
): void {
  resetAutoLayout(frame, {
    direction: 'HORIZONTAL',
    primaryAlign: options.primaryAlign,
    counterAlign: 'CENTER',
  });
  frame.resize(options.width ?? 80, options.height.pixels);
  frame.counterAxisSizingMode = 'FIXED';
  frame.primaryAxisSizingMode = options.width === undefined ? 'AUTO' : 'FIXED';
  bindNumber(frame, 'height', options.height.variable);
  const paddingX = spaceOf(ctx, ctx.designSystem.components.controlPaddingX);
  bindNumber(frame, 'paddingLeft', paddingX);
  bindNumber(frame, 'paddingRight', paddingX);
  bindNumber(frame, 'itemSpacing', spaceOf(ctx, 'sm'));
  bindNumber(frame, 'cornerRadius', radiusOf(ctx, options.radius));
}
