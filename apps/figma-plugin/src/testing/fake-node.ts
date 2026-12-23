/**
 * A small in-memory stand-in for Figma scene nodes. It implements only what the plugin uses and
 * throws where Figma throws, so tests catch ordering mistakes such as writing text before a font loads.
 */
import type { FakeFonts } from './fake-fonts';
import { PluginDataStore } from './plugin-data';

export interface FakeVariableLike {
  id: string;
  resolvedType: string;
  variableCollectionId: string;
  valuesByMode: Record<string, unknown>;
}

export interface FakeWorld {
  fonts: FakeFonts;
  nextId(prefix: string): string;
  variable(id: string): FakeVariableLike | undefined;
  collectionDefaultMode(id: string): string | undefined;
  collectionHasMode(collectionId: string, modeId: string): boolean;
  textStyle(id: string): { fontName: FontName; fontSize: number } | undefined;
  effectStyleExists(id: string): boolean;
  gridStyleExists(id: string): boolean;
}

const BINDABLE_FIELDS = new Set([
  'height',
  'width',
  'itemSpacing',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'paddingBottom',
  'cornerRadius',
  'strokeWeight',
  'strokeTopWeight',
  'strokeRightWeight',
  'strokeBottomWeight',
  'strokeLeftWeight',
  'counterAxisSpacing',
  'opacity',
  'visible',
  'characters',
]);
const CHILDLESS = new Set(['TEXT', 'RECTANGLE', 'VECTOR']);

export type PropertyDefinitions = Record<string, { type: string; defaultValue: string | boolean }>;

export class FakeNode extends PluginDataStore {
  readonly id: string;
  name = '';
  parent: FakeNode | null = null;
  children: FakeNode[] = [];
  removed = false;
  x = 0;
  y = 0;
  width = 100;
  height = 100;
  visible = true;
  fills: unknown[] = [];
  strokes: unknown[] = [];
  effects: unknown[] = [];
  boundVariables: Record<string, { type: 'VARIABLE_ALIAS'; id: string }> = {};
  layoutMode = 'NONE';
  explicitModes = new Map<string, string>();
  effectStyleId = '';
  gridStyleId = '';
  textStyleId = '';
  fontName: FontName = { family: 'Inter', style: 'Regular' };
  fontSize = 12;
  componentPropertyDefinitions: PropertyDefinitions = {};
  private references: Record<string, string> = {};
  private text = '';
  private sizingHorizontal = 'FIXED';

  constructor(
    readonly type: string,
    private readonly world: FakeWorld,
  ) {
    super();
    this.id = world.nextId(type);
  }

  get characters(): string {
    return this.text;
  }
  set characters(value: string) {
    this.world.fonts.requireLoaded(this.fontName, `write characters of "${this.name || this.id}"`);
    this.text = value;
  }

  get layoutSizingHorizontal(): string {
    return this.sizingHorizontal;
  }
  set layoutSizingHorizontal(value: string) {
    if (value === 'FILL' && this.parent?.layoutMode === 'NONE') {
      throw new Error('FILL sizing needs a parent with auto layout');
    }
    this.sizingHorizontal = value;
  }

  get componentPropertyReferences(): Record<string, string> {
    return this.references;
  }
  set componentPropertyReferences(value: Record<string, string>) {
    const owner = this.owningComponent();
    for (const id of Object.values(value)) {
      if (!owner || !(id in owner.componentPropertyDefinitions)) {
        throw new Error(`Component property "${id}" does not exist on the containing component`);
      }
    }
    this.references = value;
  }

  appendChild(child: FakeNode): void {
    if (CHILDLESS.has(this.type)) throw new Error(`${this.type} nodes cannot have children`);
    if (this.type === 'COMPONENT_SET' && child.type !== 'COMPONENT') {
      throw new Error('Only components can be added to a component set');
    }
    child.parent?.children.splice(child.parent.children.indexOf(child), 1);
    child.parent = this;
    this.children.push(child);
  }

  remove(): void {
    this.parent?.children.splice(this.parent.children.indexOf(this), 1);
    this.parent = null;
    for (const node of this.descendants(true)) node.removed = true;
  }

  *descendants(includeSelf = false): Generator<FakeNode> {
    if (includeSelf) yield this;
    for (const child of this.children) yield* child.descendants(true);
  }

  findAll(callback: (node: FakeNode) => boolean = () => true): FakeNode[] {
    return [...this.descendants()].filter(callback);
  }

  findOne(callback: (node: FakeNode) => boolean): FakeNode | null {
    return this.findAll(callback)[0] ?? null;
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }
  resizeWithoutConstraints(width: number, height: number): void {
    this.resize(width, height);
  }

  /** Like Figma, binding copies the variable's current value onto the field. */
  setBoundVariable(field: string, variable: FakeVariableLike | null): void {
    if (!BINDABLE_FIELDS.has(field)) throw new Error(`"${field}" cannot be bound to a variable`);
    if (!variable) {
      delete this.boundVariables[field];
      return;
    }
    this.boundVariables[field] = { type: 'VARIABLE_ALIAS', id: variable.id };
    const modeId = this.world.collectionDefaultMode(variable.variableCollectionId);
    const value = modeId ? variable.valuesByMode[modeId] : undefined;
    if (typeof value === 'number') Reflect.set(this, field, value);
  }

  setExplicitVariableModeForCollection(collection: { id: string }, modeId: string): void {
    if (!this.world.collectionHasMode(collection.id, modeId))
      throw new Error('Unknown mode for collection');
    this.explicitModes.set(collection.id, modeId);
  }

  async setTextStyleIdAsync(styleId: string): Promise<void> {
    const style = this.world.textStyle(styleId);
    if (!style) throw new Error(`Unknown text style ${styleId}`);
    this.world.fonts.requireLoaded(style.fontName, 'apply a text style');
    this.fontName = style.fontName;
    this.fontSize = style.fontSize;
    this.textStyleId = styleId;
  }

  async setEffectStyleIdAsync(styleId: string): Promise<void> {
    if (styleId !== '' && !this.world.effectStyleExists(styleId))
      throw new Error(`Unknown effect style ${styleId}`);
    this.effectStyleId = styleId;
  }

  async setGridStyleIdAsync(styleId: string): Promise<void> {
    if (this.type !== 'FRAME') throw new Error('Only frames can have a grid style');
    if (styleId !== '' && !this.world.gridStyleExists(styleId))
      throw new Error(`Unknown grid style ${styleId}`);
    this.gridStyleId = styleId;
  }

  addComponentProperty(name: string, type: string, defaultValue: string | boolean): string {
    if (this.type === 'COMPONENT' && this.parent?.type === 'COMPONENT_SET') {
      throw new Error('Cannot add properties to a variant. Add them to the component set.');
    }
    const id = `${name}#${this.world.nextId('prop')}`;
    this.componentPropertyDefinitions[id] = { type, defaultValue };
    return id;
  }

  private owningComponent(): FakeNode | undefined {
    for (let node: FakeNode | null = this; node; node = node.parent) {
      if (node.type === 'COMPONENT_SET') return node;
      if (node.type === 'COMPONENT' && node.parent?.type !== 'COMPONENT_SET') return node;
    }
    return undefined;
  }

  async loadAsync(): Promise<void> {}
}
