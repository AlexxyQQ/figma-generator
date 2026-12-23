import type { DesignSystem } from '@dsg/core';
import type { Tokens } from '../../context';
import {
  BORDER_WIDTH,
  BUTTON_HEIGHT,
  INPUT_HEIGHT,
  radiusName,
  radiusSyntax,
  spaceName,
  spaceSyntax,
} from '../../names';
import type { Run } from '../../report';
import { entriesOf } from '../../typed';
import { ensureCollection, ensureVariable, type VariableIndex } from './variable-index';

type LayoutTokens = Pick<
  Tokens,
  'space' | 'radius' | 'buttonHeight' | 'inputHeight' | 'borderWidth'
>;

export function buildLayout(
  designSystem: DesignSystem,
  index: VariableIndex,
  run: Run,
): LayoutTokens {
  const collection = ensureCollection(index, run, 'layout', 'Layout', 'Value');
  const modeId = collection.defaultModeId;

  function numberVariable(
    key: string,
    name: string,
    syntax: string,
    value: number,
    scopes: VariableScope[],
  ) {
    const variable = ensureVariable(index, run, collection, key, name, 'FLOAT');
    variable.scopes = scopes;
    variable.setVariableCodeSyntax('WEB', syntax);
    variable.setValueForMode(modeId, value);
    return variable;
  }

  const space = new Map<string, Variable>();
  for (const [name, value] of entriesOf(designSystem.spacing)) {
    space.set(
      name,
      numberVariable(`layout:space/${name}`, spaceName(name), spaceSyntax(name), value, ['GAP']),
    );
  }
  const radius = new Map<string, Variable>();
  for (const [name, value] of entriesOf(designSystem.radius)) {
    radius.set(
      name,
      numberVariable(`layout:radius/${name}`, radiusName(name), radiusSyntax(name), value, [
        'CORNER_RADIUS',
      ]),
    );
  }
  const buttonHeight = numberVariable(
    'layout:button-height',
    BUTTON_HEIGHT.name,
    BUTTON_HEIGHT.syntax,
    designSystem.components.buttonHeight,
    ['WIDTH_HEIGHT'],
  );
  const inputHeight = numberVariable(
    'layout:input-height',
    INPUT_HEIGHT.name,
    INPUT_HEIGHT.syntax,
    designSystem.components.inputHeight,
    ['WIDTH_HEIGHT'],
  );
  const borderWidth = numberVariable(
    'layout:border-width',
    BORDER_WIDTH.name,
    BORDER_WIDTH.syntax,
    designSystem.components.borderWidth,
    ['STROKE_FLOAT'],
  );
  return { space, radius, buttonHeight, inputHeight, borderWidth };
}
