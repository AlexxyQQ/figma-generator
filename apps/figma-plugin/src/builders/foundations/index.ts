import type { DesignContext } from '../../context';
import { pruneStale } from '../../nodes/ensure';
import { ensurePageFrame } from '../page-frame';
import type { DesignPages } from '../pages';
import { buildPrimitiveColors, buildSemanticColors } from './color-sections';
import { buildGrids } from './grid-section';
import { buildRadius, buildShadows, buildSpacing, buildTypography } from './scale-sections';

export async function buildFoundations(ctx: DesignContext, pages: DesignPages): Promise<void> {
  const frame = ensurePageFrame(ctx, pages, 'foundations');
  await buildPrimitiveColors(frame, ctx);
  await buildSemanticColors(frame, ctx);
  await buildTypography(frame, ctx);
  await buildSpacing(frame, ctx);
  await buildRadius(frame, ctx);
  await buildGrids(frame, ctx);
  await buildShadows(frame, ctx);
  pruneStale(frame, 'foundations/', ctx.run);
}
