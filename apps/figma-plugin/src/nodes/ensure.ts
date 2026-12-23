import { keyOf, tagKey } from '../keys';
import type { Run } from '../report';

type Kind<T extends SceneNode> = (node: SceneNode) => node is T;

export const isFrame: Kind<FrameNode> = (node): node is FrameNode => node.type === 'FRAME';
const isRectangle: Kind<RectangleNode> = (node): node is RectangleNode => node.type === 'RECTANGLE';
const isText: Kind<TextNode> = (node): node is TextNode => node.type === 'TEXT';
const isVector: Kind<VectorNode> = (node): node is VectorNode => node.type === 'VECTOR';
export const isComponent: Kind<ComponentNode> = (node): node is ComponentNode =>
  node.type === 'COMPONENT';
export const isComponentSet: Kind<ComponentSetNode> = (node): node is ComponentSetNode =>
  node.type === 'COMPONENT_SET';

export function findChild<T extends SceneNode>(
  parent: ChildrenMixin,
  key: string,
  isKind: Kind<T>,
): T | undefined {
  return parent.children.find((child): child is T => isKind(child) && keyOf(child) === key);
}

/** Reuses the child with this key, or makes it with `create`. Nodes made by the user are never matched. */
function ensureChild<T extends SceneNode>(
  parent: ChildrenMixin,
  key: string,
  run: Run,
  isKind: Kind<T>,
  create: () => T,
): T {
  run.seen.add(key);
  const existing = findChild(parent, key, isKind);
  if (existing) {
    run.report.updated += 1;
    return existing;
  }
  const node = create();
  tagKey(node, key);
  parent.appendChild(node);
  run.report.created += 1;
  return node;
}

export function ensureFrame(parent: ChildrenMixin, key: string, run: Run): FrameNode {
  return ensureChild(parent, key, run, isFrame, () => figma.createFrame());
}

export function ensureRectangle(parent: ChildrenMixin, key: string, run: Run): RectangleNode {
  return ensureChild(parent, key, run, isRectangle, () => figma.createRectangle());
}

export function ensureVector(parent: ChildrenMixin, key: string, run: Run): VectorNode {
  return ensureChild(parent, key, run, isVector, () => figma.createVector());
}

/** `initialText` is only used when the text is first made, so edits by the user stay. */
export function ensureText(
  parent: ChildrenMixin,
  key: string,
  run: Run,
  initialText = '',
): TextNode {
  return ensureChild(parent, key, run, isText, () => {
    const text = figma.createText();
    if (initialText) text.characters = initialText;
    return text;
  });
}

export function ensureComponent(parent: ChildrenMixin, key: string, run: Run): ComponentNode {
  return ensureChild(parent, key, run, isComponent, () => figma.createComponent());
}

export function pruneStale(
  root: ChildrenMixin & BaseNodeMixin,
  keyPrefix: string,
  run: Run,
): number {
  const stale = root.findAll(
    (node) => keyOf(node).startsWith(keyPrefix) && !run.seen.has(keyOf(node)),
  );
  const staleSet = new Set<BaseNode>(stale);
  let removed = 0;
  for (const node of stale) {
    const insideStale = node.parent !== null && staleSet.has(node.parent);
    const hasUserContent =
      'findOne' in node && node.findOne((child) => keyOf(child) === '') !== null;
    if (insideStale || hasUserContent) continue;
    node.remove();
    removed += 1;
  }
  return removed;
}
