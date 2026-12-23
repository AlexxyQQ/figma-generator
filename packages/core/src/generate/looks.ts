import type { ComponentLooks, Preset } from '../schema';

type Tree = { [key: string]: Tree | string | undefined };

function mergeTree(base: Tree, changes: Tree): Tree {
  const merged = { ...base };
  for (const [key, change] of Object.entries(changes)) {
    const current = merged[key];
    merged[key] =
      typeof change === 'object' && typeof current === 'object'
        ? mergeTree(current, change)
        : change;
  }
  return merged;
}

/** An explicit `undefined` removes a part, for example the border of one state. */
export function mergeLooks(defaults: ComponentLooks, changes: Preset['looks']): ComponentLooks {
  return mergeTree(defaults as Tree, (changes ?? {}) as Tree) as unknown as ComponentLooks;
}
