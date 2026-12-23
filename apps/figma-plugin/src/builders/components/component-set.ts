import { keyOf, tagKey } from '../../keys';
import { ensureComponent, findChild, isComponent, isComponentSet } from '../../nodes/ensure';
import type { Run } from '../../report';

export interface TextProperty {
  name: string;
  defaultValue: string;
  layerKey: string;
}

export type VariantProps = Record<string, string>;

export interface SetBlueprint {
  key: string;
  name: string;
  /** Property name to its options, for example Style: Primary, Secondary. */
  axes: Record<string, string[]>;
  textProperties: TextProperty[];
  /** Must be safe to run on an existing variant: it sets everything, creating only missing layers. */
  apply(variant: ComponentNode, props: VariantProps): Promise<void>;
}

const GRID_GAP = 24;
const GRID_PADDING = 24;

function expandAxes(axes: Record<string, string[]>): VariantProps[] {
  return Object.entries(axes).reduce<VariantProps[]>(
    (rows, [name, options]) =>
      rows.flatMap((row) => options.map((option) => ({ ...row, [name]: option }))),
    [{}],
  );
}

function variantName(props: VariantProps): string {
  return Object.entries(props)
    .map(([name, value]) => `${name}=${value}`)
    .join(', ');
}

/**
 * Keeps the component set and its variants when they exist, and only adds what is missing.
 * Instances made from them therefore survive a rerun.
 */
export async function ensureComponentSet(
  parent: FrameNode,
  blueprint: SetBlueprint,
  run: Run,
): Promise<ComponentSetNode> {
  const variants = expandAxes(blueprint.axes);
  let set = findChild(parent, blueprint.key, isComponentSet);
  run.seen.add(blueprint.key);

  if (set) {
    run.report.updated += 1;
    for (const props of variants) {
      const key = `${blueprint.key}/${variantName(props)}`;
      run.seen.add(key);
      let variant = findChild(set, key, isComponent);
      if (!variant) {
        variant = figma.createComponent();
        variant.name = variantName(props);
        tagKey(variant, key);
        set.appendChild(variant);
        run.report.created += 1;
      }
      await blueprint.apply(variant, props);
    }
  } else {
    const made: ComponentNode[] = [];
    for (const props of variants) {
      const key = `${blueprint.key}/${variantName(props)}`;
      run.seen.add(key);
      // A run that stopped before combining leaves loose variants behind. Reuse them.
      let variant = findChild(parent, key, isComponent);
      if (!variant) {
        variant = figma.createComponent();
        variant.name = variantName(props);
        tagKey(variant, key);
        parent.appendChild(variant);
      }
      await blueprint.apply(variant, props);
      made.push(variant);
    }
    run.report.created += 1;
    set = figma.combineAsVariants(made, parent);
    set.name = blueprint.name;
    tagKey(set, blueprint.key);
  }

  linkTextProperties(set, variantsOf(set), blueprint.textProperties);
  // Sizes can change on a rerun, so the grid is always laid out again.
  arrangeVariants(set, blueprint, variants);
  return set;
}

export function ensureStandalone(
  parent: ChildrenMixin,
  key: string,
  name: string,
  run: Run,
): ComponentNode {
  const isNew = !findChild(parent, key, isComponent);
  const component = ensureComponent(parent, key, run);
  if (isNew) component.name = name;
  return component;
}

function variantsOf(set: ComponentSetNode): ComponentNode[] {
  return set.children.filter(isComponent);
}

export function linkTextProperties(
  owner: ComponentSetNode | ComponentNode,
  holders: ComponentNode[],
  properties: TextProperty[],
): void {
  for (const property of properties) {
    const id =
      Object.keys(owner.componentPropertyDefinitions).find((name) =>
        name.startsWith(`${property.name}#`),
      ) ?? owner.addComponentProperty(property.name, 'TEXT', property.defaultValue);
    for (const holder of holders) {
      const layer = holder.findOne(
        (node) => node.type === 'TEXT' && keyOf(node) === property.layerKey,
      );
      if (layer) layer.componentPropertyReferences = { characters: id };
    }
  }
}

/** Lays variants out as a grid: the last property runs across, the others run down. */
function arrangeVariants(
  set: ComponentSetNode,
  blueprint: SetBlueprint,
  variants: VariantProps[],
): void {
  const axes = Object.values(blueprint.axes);
  const columns = axes[axes.length - 1]?.length ?? 1;
  const indexByName = new Map(variants.map((props, index) => [variantName(props), index]));
  const children = variantsOf(set);
  const cellWidth = Math.max(...children.map((child) => child.width));
  const cellHeight = Math.max(...children.map((child) => child.height));
  for (const child of children) {
    const index = indexByName.get(child.name) ?? 0;
    child.x = GRID_PADDING + (index % columns) * (cellWidth + GRID_GAP);
    child.y = GRID_PADDING + Math.floor(index / columns) * (cellHeight + GRID_GAP);
  }
  const rows = Math.ceil(variants.length / columns);
  set.resizeWithoutConstraints(
    GRID_PADDING * 2 + columns * cellWidth + (columns - 1) * GRID_GAP,
    GRID_PADDING * 2 + rows * cellHeight + (rows - 1) * GRID_GAP,
  );
}
