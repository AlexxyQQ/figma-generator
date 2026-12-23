import { DEFAULT_FONTS, FakeFonts } from './fake-fonts';
import { FakeNode, type FakeWorld } from './fake-node';
import { FakeStyle, GRID_FIELDS, type StyleType } from './fake-styles';
import { FakeVariable, FakeVariableCollection } from './fake-variables';

export interface FakeFigmaOptions {
  /** Modes per collection. Figma's Starter plan allows 1. */
  modeLimit?: number;
  /** Pages per file. Figma's Starter plan limits this. */
  pageLimit?: number;
  fonts?: FontName[];
}

/** The part of the `figma` global the plugin uses, with Figma's limits that matter to us. */
export class FakeFigma {
  readonly fonts: FakeFonts;
  readonly root: FakeNode;
  currentPage: FakeNode;
  readonly collections: FakeVariableCollection[] = [];
  readonly variableList: FakeVariable[] = [];
  readonly styles: FakeStyle[] = [];
  private counter = 0;
  private readonly modeLimit: number;
  private readonly pageLimit: number;
  private readonly world: FakeWorld;

  constructor(options: FakeFigmaOptions = {}) {
    this.modeLimit = options.modeLimit ?? 20;
    this.pageLimit = options.pageLimit ?? 100;
    this.fonts = new FakeFonts(options.fonts ?? DEFAULT_FONTS);
    this.world = {
      fonts: this.fonts,
      nextId: (prefix) => `${prefix}:${++this.counter}`,
      variable: (id) => this.findVariable(id),
      collectionDefaultMode: (id) => this.collections.find((c) => c.id === id)?.defaultModeId,
      collectionHasMode: (id, modeId) =>
        !!this.collections.find((c) => c.id === id)?.modes.some((m) => m.modeId === modeId),
      textStyle: (id) => this.styles.find((s) => s.id === id && s.type === 'TEXT'),
      effectStyleExists: (id) => this.styles.some((s) => s.id === id && s.type === 'EFFECT'),
      gridStyleExists: (id) => this.styles.some((s) => s.id === id && s.type === 'GRID'),
    };
    this.root = new FakeNode('DOCUMENT', this.world);
    this.currentPage = this.makePage('Page 1');
  }

  private makePage(name: string): FakeNode {
    const page = new FakeNode('PAGE', this.world);
    page.name = name;
    this.root.appendChild(page);
    return page;
  }

  private findVariable(id: string): FakeVariable | undefined {
    return this.variableList.find((variable) => variable.id === id && !variable.removed);
  }

  private node(type: string): FakeNode {
    const node = new FakeNode(type, this.world);
    if (type === 'TEXT') node.name = 'Text';
    this.currentPage.appendChild(node);
    return node;
  }

  createFrame = () => this.node('FRAME');
  createRectangle = () => this.node('RECTANGLE');
  createText = () => this.node('TEXT');
  createVector = () => this.node('VECTOR');
  createComponent = () => this.node('COMPONENT');

  createPage = () => {
    if (this.root.children.length >= this.pageLimit) {
      throw new Error(`Your plan is limited to ${this.pageLimit} pages`);
    }
    return this.makePage('Page');
  };

  combineAsVariants = (nodes: FakeNode[], parent: FakeNode) => {
    if (nodes.length === 0 || nodes.some((node) => node.type !== 'COMPONENT')) {
      throw new Error('Only components can be combined as variants');
    }
    const set = new FakeNode('COMPONENT_SET', this.world);
    parent.appendChild(set);
    for (const node of nodes) set.appendChild(node);
    return set;
  };

  listAvailableFontsAsync = async () => this.fonts.available.map((fontName) => ({ fontName }));
  loadFontAsync = (font: FontName) => this.fonts.load(font);
  setCurrentPageAsync = async (page: FakeNode) => {
    this.currentPage = page;
  };

  createTextStyle = () => this.makeStyle('TEXT');
  createEffectStyle = () => this.makeStyle('EFFECT');
  createGridStyle = () => this.makeStyle('GRID');
  getLocalTextStylesAsync = async () => this.styles.filter((s) => s.type === 'TEXT' && !s.removed);
  getLocalEffectStylesAsync = async () =>
    this.styles.filter((s) => s.type === 'EFFECT' && !s.removed);
  getLocalGridStylesAsync = async () => this.styles.filter((s) => s.type === 'GRID' && !s.removed);

  private makeStyle(type: StyleType): FakeStyle {
    const style = new FakeStyle(this.world.nextId('S'), type, this.world);
    this.styles.push(style);
    return style;
  }

  readonly variables = {
    createVariableCollection: (name: string) => {
      const collection = new FakeVariableCollection(
        this.world.nextId('VariableCollectionId'),
        name,
        this.modeLimit,
        this.world.nextId,
        (id) =>
          this.variableList.filter(
            (variable) => variable.collection.id === id && !variable.removed,
          ),
      );
      this.collections.push(collection);
      return collection;
    },
    createVariable: (name: string, collection: FakeVariableCollection, type: string) => {
      if (collection.removed) throw new Error('The variable collection was removed');
      const variable = new FakeVariable(
        this.world.nextId('VariableID'),
        name,
        type,
        collection,
        (id) => this.findVariable(id),
      );
      this.variableList.push(variable);
      return variable;
    },
    getLocalVariableCollectionsAsync: async () => this.collections.filter((c) => !c.removed),
    getLocalVariablesAsync: async () => this.variableList.filter((v) => !v.removed),
    createVariableAlias: (variable: FakeVariable) => ({
      type: 'VARIABLE_ALIAS' as const,
      id: variable.id,
    }),
    setBoundVariableForLayoutGrid: (
      grid: { boundVariables?: object },
      field: string,
      variable: FakeVariable | null,
    ) => {
      if (!GRID_FIELDS.has(field)) throw new Error(`"${field}" cannot be bound on a layout grid`);
      if (variable && variable.resolvedType !== 'FLOAT') {
        throw new Error('A layout grid field needs a FLOAT variable');
      }
      const { [field]: _removed, ...others } = (grid.boundVariables ?? {}) as Record<
        string,
        unknown
      >;
      const bound = variable
        ? { ...others, [field]: { type: 'VARIABLE_ALIAS', id: variable.id } }
        : others;
      return { ...grid, boundVariables: bound };
    },
    setBoundVariableForPaint: (paint: object, field: string, variable: FakeVariable | null) => ({
      ...paint,
      boundVariables: variable ? { [field]: { type: 'VARIABLE_ALIAS', id: variable.id } } : {},
    }),
  };

  allNodes(): FakeNode[] {
    return this.root.findAll();
  }
}

export function installFakeFigma(options?: FakeFigmaOptions): FakeFigma {
  const fake = new FakeFigma(options);
  Reflect.set(globalThis, 'figma', fake);
  return fake;
}
