import type { DesignSystem } from '@dsg/core';
import { hexToRgb } from '../../color';
import { primitiveName, primitiveSyntax } from '../../names';
import type { Run } from '../../report';
import { entriesOf } from '../../typed';
import { ensureCollection, ensureVariable, type VariableIndex } from './variable-index';

const PRIMITIVE_SCOPES: VariableScope[] = ['ALL_FILLS', 'STROKE_COLOR', 'EFFECT_COLOR'];

export function buildPrimitives(
  designSystem: DesignSystem,
  index: VariableIndex,
  run: Run,
): Map<string, Variable> {
  const collection = ensureCollection(index, run, 'primitives', 'Primitives', 'Value');
  const variables = new Map<string, Variable>();
  for (const [palette, steps] of entriesOf(designSystem.palettes)) {
    for (const [step, hex] of Object.entries(steps)) {
      const name = primitiveName(palette, step);
      const variable = ensureVariable(index, run, collection, `primitive:${name}`, name, 'COLOR');
      variable.scopes = PRIMITIVE_SCOPES;
      variable.setVariableCodeSyntax('WEB', primitiveSyntax(palette, step));
      variable.setValueForMode(collection.defaultModeId, hexToRgb(hex));
      variables.set(name, variable);
    }
  }
  return variables;
}
