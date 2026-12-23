const PLACEHOLDER: SolidPaint = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } };

function boundPaint(variable: Variable): SolidPaint {
  return figma.variables.setBoundVariableForPaint(PLACEHOLDER, 'color', variable);
}

/** A fill that follows the variable. Without a variable the node has no fill. */
export function setFill(node: MinimalFillsMixin, variable: Variable | undefined): void {
  node.fills = variable ? [boundPaint(variable)] : [];
}

export type Side = 'top' | 'right' | 'bottom' | 'left';
const ALL_SIDES: readonly Side[] = ['top', 'right', 'bottom', 'left'];

const SIDE_FIELDS = {
  top: 'strokeTopWeight',
  right: 'strokeRightWeight',
  bottom: 'strokeBottomWeight',
  left: 'strokeLeftWeight',
} as const;

/** A border drawn inside the node. Sides that are not drawn get zero weight. */
export function setBorder(
  node: MinimalStrokesMixin & IndividualStrokesMixin & SceneNodeMixin,
  color: Variable | undefined,
  width: Variable,
  sides: readonly Side[] = ALL_SIDES,
): void {
  if (!color) {
    node.strokes = [];
    return;
  }
  node.strokes = [boundPaint(color)];
  node.strokeAlign = 'INSIDE';
  for (const side of ALL_SIDES) {
    const field = SIDE_FIELDS[side];
    if (sides.includes(side)) {
      node.setBoundVariable(field, width);
    } else {
      node.setBoundVariable(field, null);
      node[field] = 0;
    }
  }
}

export function bindNumber(
  node: SceneNodeMixin,
  field: VariableBindableNodeField,
  variable: Variable,
): void {
  node.setBoundVariable(field, variable);
}

/** A stroke color that follows the variable, for shapes that have no fill, such as a check mark. */
export function setStroke(node: MinimalStrokesMixin, variable: Variable): void {
  node.strokes = [boundPaint(variable)];
}
