import { keyOf, tagKey } from '../../keys';
import { addNote, type Run } from '../../report';

type Style = TextStyle | EffectStyle | GridStyle;

/** The name the plugin gave the style. A style renamed by the user no longer matches it. */
const MADE_NAME_KEY = 'dsg.name';

export function indexStyles<T extends Style>(styles: readonly T[]): Map<string, T> {
  const index = new Map<string, T>();
  for (const style of styles) {
    const key = keyOf(style);
    if (key) index.set(key, style);
  }
  return index;
}

/**
 * Finds the style by key or makes it. A style we named keeps following the design system's names,
 * and one the user renamed keeps their name. The first version of the plugin did not record the
 * name it gave, so `firstName` says what that was.
 */
export function ensureStyle<T extends Style>(
  index: Map<string, T>,
  key: string,
  name: string,
  run: Run,
  create: () => T,
  firstName = name,
): T {
  run.seen.add(key);
  const existing = index.get(key);
  if (existing) {
    run.report.updated += 1;
    const madeName = existing.getPluginData(MADE_NAME_KEY);
    if (existing.name === (madeName || firstName)) existing.name = name;
    existing.setPluginData(MADE_NAME_KEY, name);
    return existing;
  }
  const style = create();
  style.name = name;
  tagKey(style, key);
  style.setPluginData(MADE_NAME_KEY, name);
  index.set(key, style);
  run.report.created += 1;
  return style;
}

/** Styles from an earlier run that this run did not need stay in the file. Say how many. */
export function noteLeftoverStyles(index: Map<string, Style>, kind: string, run: Run): void {
  const count = [...index.keys()].filter((key) => !run.seen.has(key)).length;
  if (count === 0) return;
  addNote(
    run,
    `${count} ${kind} styles from an earlier run are no longer part of this design system. They were left in place in case your designs use them.`,
  );
}
