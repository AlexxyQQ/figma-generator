import { setFill } from './bind';

/** Applies a text style and a bound color. The style's font must already be loaded. */
export async function styleText(node: TextNode, style: TextStyle, color: Variable): Promise<void> {
  await node.setTextStyleIdAsync(style.id);
  setFill(node, color);
}
