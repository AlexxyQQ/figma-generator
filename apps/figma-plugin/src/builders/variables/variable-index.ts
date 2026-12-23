import { keyOf, tagKey } from '../../keys';
import type { Run } from '../../report';

export interface VariableIndex {
  collections: Map<string, VariableCollection>;
  variables: Map<string, Variable>;
}

export async function loadVariableIndex(): Promise<VariableIndex> {
  const collections = new Map<string, VariableCollection>();
  for (const collection of await figma.variables.getLocalVariableCollectionsAsync()) {
    const key = keyOf(collection);
    if (key) collections.set(key, collection);
  }
  const variables = new Map<string, Variable>();
  for (const variable of await figma.variables.getLocalVariablesAsync()) {
    const key = keyOf(variable);
    if (key) variables.set(key, variable);
  }
  return { collections, variables };
}

export function ensureCollection(
  index: VariableIndex,
  run: Run,
  key: string,
  name: string,
  firstModeName: string,
): VariableCollection {
  run.seen.add(key);
  const existing = index.collections.get(key);
  if (existing) {
    run.report.updated += 1;
    return existing;
  }
  const collection = figma.variables.createVariableCollection(name);
  tagKey(collection, key);
  collection.renameMode(collection.defaultModeId, firstModeName);
  index.collections.set(key, collection);
  run.report.created += 1;
  return collection;
}

export function ensureVariable(
  index: VariableIndex,
  run: Run,
  collection: VariableCollection,
  key: string,
  name: string,
  type: VariableResolvedDataType,
): Variable {
  run.seen.add(key);
  const existing = index.variables.get(key);
  if (existing) {
    run.report.updated += 1;
    return existing;
  }
  const variable = figma.variables.createVariable(name, collection, type);
  tagKey(variable, key);
  index.variables.set(key, variable);
  run.report.created += 1;
  return variable;
}

/** The mode with this name, or a new one. Undefined when the plan allows no more modes (Figma throws then). */
export function ensureMode(collection: VariableCollection, name: string): string | undefined {
  const existing = collection.modes.find((mode) => mode.name === name);
  if (existing) return existing.modeId;
  try {
    return collection.addMode(name);
  } catch {
    return undefined;
  }
}
