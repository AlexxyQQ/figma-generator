import type { FakeFonts } from './fake-fonts';
import type { FakeVariableLike } from './fake-node';
import { PluginDataStore } from './plugin-data';

export type StyleType = 'TEXT' | 'EFFECT' | 'GRID';

export interface StyleWorld {
  fonts: FakeFonts;
  variable(id: string): FakeVariableLike | undefined;
  collectionDefaultMode(id: string): string | undefined;
}

const TEXT_FIELD_TYPES: Record<string, 'STRING' | 'FLOAT'> = {
  fontFamily: 'STRING',
  fontStyle: 'STRING',
  fontWeight: 'FLOAT',
  fontSize: 'FLOAT',
  lineHeight: 'FLOAT',
  letterSpacing: 'FLOAT',
  paragraphSpacing: 'FLOAT',
  paragraphIndent: 'FLOAT',
};
/** Changing these on a style needs the font loaded, as Figma does. */
const FONT_FIELDS = new Set(['fontFamily', 'fontStyle', 'fontWeight', 'fontSize']);

const SHADOWS = new Set(['DROP_SHADOW', 'INNER_SHADOW']);
const BLURS = new Set(['LAYER_BLUR', 'BACKGROUND_BLUR']);
const GRID_ALIGNMENTS = new Set(['MIN', 'MAX', 'STRETCH', 'CENTER']);
export const GRID_FIELDS = new Set(['sectionSize', 'count', 'offset', 'gutterSize']);

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && !Number.isNaN(value);
const isChannel = (value: unknown): boolean => isNumber(value) && value >= 0 && value <= 1;

function checkEffect(effect: Record<string, unknown>): void {
  const { type } = effect;
  if (typeof type !== 'string' || !(SHADOWS.has(type) || BLURS.has(type))) {
    throw new Error(`Invalid effect type "${String(type)}"`);
  }
  if (BLURS.has(type)) return;
  const color = effect.color as Record<string, unknown> | undefined;
  if (!color || !['r', 'g', 'b', 'a'].every((channel) => isChannel(color[channel]))) {
    throw new Error('A shadow needs a color with r, g, b and a between 0 and 1');
  }
  const offset = effect.offset as Record<string, unknown> | undefined;
  if (!offset || !isNumber(offset.x) || !isNumber(offset.y)) {
    throw new Error('A shadow needs a numeric offset');
  }
  if (!isNumber(effect.radius) || effect.radius < 0)
    throw new Error('A shadow radius cannot be negative');
  if (effect.spread !== undefined && !isNumber(effect.spread)) {
    throw new Error('A shadow spread must be a number');
  }
}

function checkGrid(grid: Record<string, unknown>): void {
  if (grid.pattern === 'GRID') return;
  if (grid.pattern !== 'COLUMNS' && grid.pattern !== 'ROWS')
    throw new Error('Invalid grid pattern');
  if (typeof grid.alignment !== 'string' || !GRID_ALIGNMENTS.has(grid.alignment)) {
    throw new Error('Invalid grid alignment');
  }
  const { count } = grid;
  if (count !== Number.POSITIVE_INFINITY && (!Number.isInteger(count) || (count as number) < 1)) {
    throw new Error('A grid needs a whole number of sections, at least 1');
  }
  if (!isNumber(grid.gutterSize) || grid.gutterSize < 0) throw new Error('Invalid grid gutter');
  if (grid.alignment !== 'STRETCH' && !(isNumber(grid.sectionSize) && grid.sectionSize > 0)) {
    throw new Error('A grid that is not stretched needs a sectionSize above 0');
  }
  if (grid.offset !== undefined && !isNumber(grid.offset)) throw new Error('Invalid grid offset');
}

/** One class for text, effect and grid styles. Each field throws on a style of another type. */
export class FakeStyle extends PluginDataStore {
  removed = false;
  name = '';
  fontSize = 12;
  lineHeight: unknown = { unit: 'AUTO' };
  letterSpacing: unknown = { unit: 'PIXELS', value: 0 };
  boundVariables: Record<string, { type: 'VARIABLE_ALIAS'; id: string }> = {};
  private font: FontName = { family: 'Inter', style: 'Regular' };
  private effectList: unknown[] = [];
  private gridList: unknown[] = [];

  constructor(
    readonly id: string,
    readonly type: StyleType,
    private readonly world: StyleWorld,
  ) {
    super();
  }

  remove(): void {
    this.removed = true;
  }

  get fontName(): FontName {
    return this.font;
  }
  set fontName(value: FontName) {
    this.world.fonts.requireLoaded(value, 'set the font of a text style');
    this.font = value;
  }

  get effects(): unknown[] {
    return this.effectList;
  }
  set effects(value: unknown[]) {
    if (this.type !== 'EFFECT') throw new Error('Only effect styles have effects');
    for (const effect of value) checkEffect(effect as Record<string, unknown>);
    this.effectList = value;
  }

  get layoutGrids(): unknown[] {
    return this.gridList;
  }
  set layoutGrids(value: unknown[]) {
    if (this.type !== 'GRID') throw new Error('Only grid styles have layout grids');
    for (const grid of value) checkGrid(grid as Record<string, unknown>);
    this.gridList = value;
  }

  /** Like Figma, binding writes the variable's current value onto the field. */
  setBoundVariable(field: string, variable: FakeVariableLike | null): void {
    if (this.type !== 'TEXT') throw new Error('Only text styles can be bound to variables');
    const expected = TEXT_FIELD_TYPES[field];
    if (!expected) throw new Error(`"${field}" cannot be bound to a variable`);
    if (!variable) {
      delete this.boundVariables[field];
      return;
    }
    if (variable.resolvedType !== expected) {
      throw new Error(`"${field}" needs a ${expected} variable, not ${variable.resolvedType}`);
    }
    if (FONT_FIELDS.has(field))
      this.world.fonts.requireLoaded(this.font, `bind ${field} of a text style`);
    const modeId = this.world.collectionDefaultMode(variable.variableCollectionId);
    const value = modeId ? variable.valuesByMode[modeId] : undefined;
    this.boundVariables[field] = { type: 'VARIABLE_ALIAS', id: variable.id };
    this.writeBound(field, value);
  }

  private writeBound(field: string, value: unknown): void {
    if (field === 'fontFamily' && typeof value === 'string') {
      this.fontName = { family: value, style: this.font.style };
    } else if (field === 'fontSize' && isNumber(value)) {
      this.fontSize = value;
    } else if (field === 'lineHeight' && isNumber(value)) {
      this.lineHeight = { unit: 'PIXELS', value };
    } else if (field === 'letterSpacing' && isNumber(value)) {
      this.letterSpacing = { unit: 'PIXELS', value };
    }
  }
}
