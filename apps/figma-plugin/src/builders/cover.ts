import type { DesignContext } from './../context';
import { bindNumber, setFill } from '../nodes/bind';
import { ensureRectangle, pruneStale } from '../nodes/ensure';
import { need } from '../typed';
import { docFrame, docText } from './foundations/doc';
import { ensurePageFrame } from './page-frame';
import type { DesignPages } from './pages';

const BRAND_STRIP = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

export async function buildCover(ctx: DesignContext, pages: DesignPages): Promise<void> {
  const { meta } = ctx.designSystem;
  const frame = ensurePageFrame(ctx, pages, 'cover');
  const stack = docFrame(frame, 'cover/stack', ctx, 'VERTICAL', 24);
  await docText(stack, 'cover/title', ctx, meta.name, 'display');
  await docText(stack, 'cover/style', ctx, `${meta.presetName} style`, 'headingSm', 'textMuted');

  const strip = docFrame(stack, 'cover/strip', ctx, 'HORIZONTAL', 8);
  for (const role of BRAND_STRIP) {
    const chip = ensureRectangle(strip, `cover/strip/${role}`, ctx.run);
    chip.resize(56, 56);
    setFill(chip, need(ctx.tokens.color.light, role, 'semantic color'));
    bindNumber(chip, 'cornerRadius', need(ctx.tokens.radius, 'md', 'radius'));
  }

  await docText(stack, 'cover/disclaimer', ctx, meta.disclaimer, 'bodySm', 'textMuted');
  await docText(
    stack,
    'cover/credit',
    ctx,
    'Made with Design System Generator',
    'caption',
    'textMuted',
  );
  pruneStale(frame, 'cover/', ctx.run);
}
