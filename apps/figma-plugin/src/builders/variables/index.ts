import type { DesignSystem } from '@dsg/core';
import type { Tokens } from '../../context';
import { addNote, type Run } from '../../report';
import { buildGridVariables } from './grid';
import { buildLayout } from './layout';
import { buildPrimitives } from './primitives';
import { buildSemantic } from './semantic';
import { buildTypographyVariables } from './typography';
import { loadVariableIndex } from './variable-index';

export async function buildVariables(
  designSystem: DesignSystem,
  fontNames: Map<string, FontName>,
  run: Run,
): Promise<Tokens> {
  const index = await loadVariableIndex();
  const primitive = buildPrimitives(designSystem, index, run);
  const semantic = buildSemantic(designSystem, primitive, index, run);
  const layout = buildLayout(designSystem, index, run);
  const type = buildTypographyVariables(designSystem, fontNames, index, run);
  const grid = buildGridVariables(designSystem, index, run);
  const stale = [...index.variables.keys()].filter((key) => !run.seen.has(key));
  if (stale.length > 0) {
    addNote(
      run,
      `${stale.length} variables from an earlier run are no longer part of this design system. They were left in place in case your designs use them.`,
    );
  }
  return { primitive, ...semantic, ...layout, type, grid };
}
