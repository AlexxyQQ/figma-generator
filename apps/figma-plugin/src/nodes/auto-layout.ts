export interface AutoLayoutOptions {
  direction: 'HORIZONTAL' | 'VERTICAL';
  primaryAlign?: 'MIN' | 'CENTER';
  counterAlign?: 'MIN' | 'CENTER';
}

/** Starts from a clean hugging auto layout so repeated runs end in the same state. */
export function resetAutoLayout(frame: DefaultFrameMixin, options: AutoLayoutOptions): void {
  frame.layoutMode = options.direction;
  frame.primaryAxisSizingMode = 'AUTO';
  frame.counterAxisSizingMode = 'AUTO';
  frame.primaryAxisAlignItems = options.primaryAlign ?? 'MIN';
  frame.counterAxisAlignItems = options.counterAlign ?? 'MIN';
  frame.paddingLeft = 0;
  frame.paddingRight = 0;
  frame.paddingTop = 0;
  frame.paddingBottom = 0;
  frame.itemSpacing = 0;
}
