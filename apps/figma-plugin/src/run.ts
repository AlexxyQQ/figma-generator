import type { DesignSystem } from '@dsg/core';
import { buildComponents } from './builders/components';
import { buildCover } from './builders/cover';
import { buildFoundations } from './builders/foundations';
import { ensurePages } from './builders/pages';
import { buildEffectStyles } from './builders/styles/effect-styles';
import { buildGridStyles } from './builders/styles/grid-styles';
import { buildTextStyles, resolveTextFonts } from './builders/styles/text-styles';
import { buildVariables } from './builders/variables';
import type { DesignContext } from './context';
import { createFontResolver } from './fonts';
import { createRun, type RunReport } from './report';

/**
 * Creates or updates everything for one design system. Safe to run again: every item is found by
 * its key first. If it throws, whatever was already made stays and a second run completes it.
 *
 * The whole run is one undo step because the plugin never calls `figma.commitUndo()`.
 */
export async function createDesignSystem(
  designSystem: DesignSystem,
  onProgress: (message: string) => void,
): Promise<RunReport> {
  const run = createRun(onProgress);

  run.step('Checking fonts');
  const fonts = await createFontResolver(run);
  const fontNames = resolveTextFonts(designSystem, fonts);
  await fonts.loadAll();

  run.step('Creating variables');
  const tokens = await buildVariables(designSystem, fontNames, run);

  run.step('Creating text, grid and shadow styles');
  const text = await buildTextStyles(designSystem, fontNames, tokens.type, run);
  const styles = {
    text: text.roles,
    scale: text.scale,
    grid: await buildGridStyles(designSystem, tokens.grid, run),
    shadow: await buildEffectStyles(designSystem, run),
  };

  const ctx: DesignContext = { designSystem, run, tokens, styles };
  run.step('Preparing pages');
  const pages = await ensurePages(run);
  run.step('Building the cover');
  await buildCover(ctx, pages);
  run.step('Building foundations');
  await buildFoundations(ctx, pages);
  await buildComponents(ctx, pages);

  return run.report;
}
