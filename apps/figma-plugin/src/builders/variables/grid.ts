import type { DesignSystem } from '@dsg/core';
import type { GridVariables } from '../../context';
import { cleanName } from '../../names';
import type { Run } from '../../report';
import { ensureCollection, ensureVariable, type VariableIndex } from './variable-index';

/**
 * The numbers of every breakpoint, in a Grid collection. They keep the default "all" scope because
 * Figma does not document which scope its layout grid fields look for.
 */
export function buildGridVariables(
  designSystem: DesignSystem,
  index: VariableIndex,
  run: Run,
): Map<string, GridVariables> {
  const collection = ensureCollection(index, run, 'grid', 'Grid', 'Value');
  const modeId = collection.defaultModeId;
  const variables = new Map<string, GridVariables>();
  const usedNames = new Set<string>();

  for (const breakpoint of designSystem.layout.breakpoints) {
    const folder = cleanName(breakpoint.label);
    const name = usedNames.has(folder) ? `${folder} ${breakpoint.id}` : folder;
    usedNames.add(name);

    const make = (part: string, value: number): Variable => {
      const variable = ensureVariable(
        index,
        run,
        collection,
        `grid:${breakpoint.id}/${part}`,
        `${name}/${part}`,
        'FLOAT',
      );
      variable.setValueForMode(modeId, value);
      return variable;
    };

    variables.set(breakpoint.id, {
      columns: make('columns', breakpoint.columns),
      gutter: make('gutter', breakpoint.gutter),
      margin: make('margin', breakpoint.margin),
      minWidth: make('min-width', breakpoint.minWidth),
      maxWidth: breakpoint.maxWidth === null ? undefined : make('max-width', breakpoint.maxWidth),
    });
  }
  return variables;
}
