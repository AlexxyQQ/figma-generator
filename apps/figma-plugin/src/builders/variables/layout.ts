import type { DesignSystem } from '@dsg/core';
import type { Tokens } from '../../context';
import {
  BORDER_WIDTH,
  BUTTON_HEIGHT,
  cleanName,
  INPUT_HEIGHT,
  radiusName,
  radiusSyntax,
  spaceName,
  spaceSyntax,
} from '../../names';
import type { Run } from '../../report';
import { need } from '../../typed';
import { ensureCollection, ensureVariable, type VariableIndex } from './variable-index';

type LayoutTokens = Pick<
  Tokens,
  | 'space'
  | 'radius'
  | 'spacingSteps'
  | 'radiusSteps'
  | 'buttonHeight'
  | 'inputHeight'
  | 'borderWidth'
>;

interface Scale {
  steps: readonly { id: string; label: string; value: number }[];
  roles: Record<string, string>;
}

interface ScaleNames {
  /** Key and name prefix of the style's own steps. The names must differ from the role names. */
  stepKey: string;
  stepName: string;
  /** The fixed role variables that components bind to. */
  roleKey: string;
  roleName: (role: string) => string;
  roleSyntax: (role: string) => string;
  scopes: VariableScope[];
}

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
    value: number | Variable,
    scopes: VariableScope[],
    syntax?: string,
  ) {
    const variable = ensureVariable(index, run, collection, key, name, 'FLOAT');
    variable.scopes = scopes;
    if (syntax) variable.setVariableCodeSyntax('WEB', syntax);
    const target = typeof value === 'number' ? value : figma.variables.createVariableAlias(value);
    variable.setValueForMode(modeId, target);
    return variable;
  }

  /**
   * A role variable keeps the key the plugin always used, so files made earlier are updated. It
   * points at the style's own step when that step has a variable. A step named like a role has
   * none: the role variable is that step.
   */
  function scaleVariables(scale: Scale, names: ScaleNames) {
    const steps = new Map<string, Variable>();
    for (const { id, label, value } of scale.steps) {
      if (scale.roles[id] === id) continue;
      const key = `layout:${names.stepKey}/${id}`;
      steps.set(
        id,
        numberVariable(key, `${names.stepName}/${cleanName(label)}`, value, names.scopes),
      );
    }
    const values = new Map(scale.steps.map((step) => [step.id, step.value]));
    const roles = new Map<string, Variable>();
    for (const [role, stepId] of Object.entries(scale.roles)) {
      const own = steps.get(stepId);
      const value = need(values, stepId, 'step');
      const variable = numberVariable(
        `layout:${names.roleKey}/${role}`,
        names.roleName(role),
        own ?? value,
        names.scopes,
        names.roleSyntax(role),
      );
      roles.set(role, variable);
    }
    for (const { id } of scale.steps) {
      const role = roles.get(id);
      if (!steps.has(id) && role) steps.set(id, role);
    }
    return { roles, steps };
  }

  const spacing = scaleVariables(designSystem.spacing, {
    stepKey: 'spacing',
    stepName: 'spacing',
    roleKey: 'space',
    roleName: spaceName,
    roleSyntax: spaceSyntax,
    scopes: ['GAP'],
  });
  const radius = scaleVariables(designSystem.radius, {
    stepKey: 'radius-step',
    stepName: 'corner',
    roleKey: 'radius',
    roleName: radiusName,
    roleSyntax: radiusSyntax,
    scopes: ['CORNER_RADIUS'],
  });

  for (const { id, label, value } of designSystem.border.widths.steps) {
    numberVariable(`layout:border/${id}`, `border/${cleanName(label)}`, value, ['STROKE_FLOAT']);
  }
  for (const { id, label, value } of designSystem.motion.durations.steps) {
    numberVariable(`layout:motion/${id}`, `motion/${cleanName(label)}`, value, ['ALL_SCOPES']);
  }

  const { components } = designSystem;
  const buttonHeight = numberVariable(
    'layout:button-height',
    BUTTON_HEIGHT.name,
    components.buttonHeight,
    ['WIDTH_HEIGHT'],
    BUTTON_HEIGHT.syntax,
  );
  const inputHeight = numberVariable(
    'layout:input-height',
    INPUT_HEIGHT.name,
    components.inputHeight,
    ['WIDTH_HEIGHT'],
    INPUT_HEIGHT.syntax,
  );
  const borderWidth = numberVariable(
    'layout:border-width',
    BORDER_WIDTH.name,
    components.borderWidth,
    ['STROKE_FLOAT'],
    BORDER_WIDTH.syntax,
  );
  return {
    space: spacing.roles,
    radius: radius.roles,
    spacingSteps: spacing.steps,
    radiusSteps: radius.steps,
    buttonHeight,
    inputHeight,
    borderWidth,
  };
}
