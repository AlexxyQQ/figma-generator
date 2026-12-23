import type { Breakpoint, DesignSystem } from '@dsg/core';
import type { GridVariables } from '../../context';
import { cleanName } from '../../names';
import { addNote, type Run } from '../../report';
import { need } from '../../typed';
import { ensureStyle, indexStyles, noteLeftoverStyles } from './ensure-style';

/**
 * Columns that stretch between the margins. With a maximum width the columns have a fixed size and
 * are centered instead, because Figma ignores the margin for centered grids.
 */
function columnsGrid(breakpoint: Breakpoint): RowsColsLayoutGrid {
  const { columns, gutter, margin, maxWidth } = breakpoint;
  const grid = { pattern: 'COLUMNS', count: columns, gutterSize: gutter } as const;
  if (maxWidth === null) return { ...grid, alignment: 'STRETCH', offset: margin };
  const sectionSize = Math.max(1, (maxWidth - gutter * (columns - 1)) / columns);
  return { ...grid, alignment: 'CENTER', sectionSize };
}

/**
 * Figma's guide shows only `count` being bound for layout grids. Each field is tried on its own,
 * and a field Figma refuses stays a plain number.
 */
function bindGrid(
  grid: RowsColsLayoutGrid,
  variables: GridVariables,
): { grid: RowsColsLayoutGrid; refused: boolean } {
  const fields: [VariableBindableLayoutGridField, Variable][] = [
    ['count', variables.columns],
    ['gutterSize', variables.gutter],
  ];
  if (grid.alignment === 'STRETCH') fields.push(['offset', variables.margin]);
  let bound = grid;
  let refused = false;
  for (const [field, variable] of fields) {
    try {
      bound = figma.variables.setBoundVariableForLayoutGrid(bound, field, variable) as typeof grid;
    } catch {
      refused = true;
    }
  }
  return { grid: bound, refused };
}

/** One style per breakpoint, with the columns, gutter and margin bound to the Grid variables. */
export async function buildGridStyles(
  designSystem: DesignSystem,
  variables: Map<string, GridVariables>,
  run: Run,
): Promise<Map<string, GridStyle>> {
  const index = indexStyles(await figma.getLocalGridStylesAsync());
  const styles = new Map<string, GridStyle>();
  let refused = false;
  for (const breakpoint of designSystem.layout.breakpoints) {
    const style = ensureStyle(
      index,
      `grid-style:${breakpoint.id}`,
      `Grid/${cleanName(breakpoint.label)}`,
      run,
      () => figma.createGridStyle(),
    );
    const plain = columnsGrid(breakpoint);
    const bound = bindGrid(plain, need(variables, breakpoint.id, 'breakpoint'));
    refused ||= bound.refused;
    try {
      style.layoutGrids = [bound.grid];
    } catch {
      style.layoutGrids = [plain];
      refused = true;
    }
    styles.set(breakpoint.id, style);
  }
  noteLeftoverStyles(index, 'grid', run);
  if (refused) {
    addNote(
      run,
      'Figma did not accept variables on some layout grid fields, so those grids use plain numbers. The Grid variables still hold the same values.',
    );
  }
  return styles;
}
