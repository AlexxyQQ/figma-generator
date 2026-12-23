import { PluginDataStore } from './plugin-data';

export interface Mode {
  modeId: string;
  name: string;
}

export class FakeVariableCollection extends PluginDataStore {
  readonly modes: Mode[];
  removed = false;
  constructor(
    readonly id: string,
    public name: string,
    private readonly modeLimit: number,
    private readonly nextId: (prefix: string) => string,
    private readonly variablesOf: (collectionId: string) => FakeVariable[],
  ) {
    super();
    this.modes = [{ modeId: nextId('mode'), name: 'Mode 1' }];
  }

  get defaultModeId(): string {
    return (this.modes[0] as Mode).modeId;
  }
  get variableIds(): string[] {
    return this.variablesOf(this.id).map((variable) => variable.id);
  }

  addMode(name: string): string {
    if (this.modes.length >= this.modeLimit) {
      throw new Error(`in addMode: Limited to ${this.modeLimit} modes only`);
    }
    const modeId = this.nextId('mode');
    this.modes.push({ modeId, name });
    return modeId;
  }

  renameMode(modeId: string, name: string): void {
    const mode = this.modes.find((candidate) => candidate.modeId === modeId);
    if (!mode) throw new Error(`No mode ${modeId}`);
    mode.name = name;
  }

  /** Like Figma, removing a collection removes its variables too. */
  remove(): void {
    this.removed = true;
    for (const variable of this.variablesOf(this.id)) variable.removed = true;
  }
}

export class FakeVariable extends PluginDataStore {
  scopes: string[] = ['ALL_SCOPES'];
  codeSyntax: Record<string, string> = {};
  valuesByMode: Record<string, unknown> = {};
  removed = false;
  constructor(
    readonly id: string,
    public name: string,
    readonly resolvedType: string,
    readonly collection: FakeVariableCollection,
    private readonly find: (id: string) => FakeVariable | undefined,
  ) {
    super();
  }

  get variableCollectionId(): string {
    return this.collection.id;
  }

  setVariableCodeSyntax(platform: string, value: string): void {
    this.codeSyntax[platform] = value;
  }

  setValueForMode(modeId: string, value: unknown): void {
    if (!this.collection.modes.some((mode) => mode.modeId === modeId)) {
      throw new Error(`Mode ${modeId} does not belong to collection "${this.collection.name}"`);
    }
    const alias = isAlias(value) ? this.find(value.id) : undefined;
    if (isAlias(value) && alias?.resolvedType !== this.resolvedType) {
      throw new Error('An alias must point at a variable of the same type');
    }
    if (!isAlias(value) && this.resolvedType === 'FLOAT' && typeof value !== 'number') {
      throw new Error('A FLOAT variable needs a number');
    }
    if (!isAlias(value) && this.resolvedType === 'COLOR' && !isColor(value)) {
      throw new Error('A COLOR variable needs {r, g, b}');
    }
    this.valuesByMode[modeId] = value;
  }

  remove(): void {
    this.removed = true;
  }
}

function isAlias(value: unknown): value is { type: 'VARIABLE_ALIAS'; id: string } {
  return (
    typeof value === 'object' && value !== null && Reflect.get(value, 'type') === 'VARIABLE_ALIAS'
  );
}

function isColor(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    ['r', 'g', 'b'].every((c) => typeof Reflect.get(value, c) === 'number')
  );
}
