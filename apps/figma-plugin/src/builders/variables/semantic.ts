import type { DesignSystem, ThemeMode } from '@dsg/core';
import type { Tokens } from '../../context';
import { primitiveName, SEMANTIC_NAMES, semanticSyntax } from '../../names';
import type { Run } from '../../report';
import { entriesOf, need } from '../../typed';
import { ensureSemanticModes } from './semantic-modes';
import { ensureVariable, type VariableIndex } from './variable-index';

type SemanticTokens = Pick<Tokens, 'color' | 'modes' | 'singleMode'>;

/** Which Figma pickers show a role. Text colors only appear for text, borders only for strokes. */
function scopesForRole(role: string): VariableScope[] {
  if (role.startsWith('on')) return ['TEXT_FILL', 'SHAPE_FILL'];
  if (role === 'textMuted' || role.toLowerCase().endsWith('text')) return ['TEXT_FILL'];
  if (role.startsWith('border') || role === 'focusRing') return ['STROKE_COLOR', 'EFFECT_COLOR'];
  if (role === 'background' || role.startsWith('surface')) return ['FRAME_FILL', 'SHAPE_FILL'];
  return ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR'];
}

/** Semantic variables are aliases to primitives. Dark values go in the Dark mode, or a second collection. */
export function buildSemantic(
  designSystem: DesignSystem,
  primitives: Map<string, Variable>,
  index: VariableIndex,
  run: Run,
): SemanticTokens {
  const { modes, singleMode } = ensureSemanticModes(index, run);
  const color: Record<ThemeMode, Map<string, Variable>> = { light: new Map(), dark: new Map() };

  for (const mode of ['light', 'dark'] as const) {
    const target = modes[mode];
    for (const [role, ref] of entriesOf(designSystem.semantic[mode])) {
      const keyPrefix = mode === 'dark' && singleMode ? 'semantic-dark' : 'semantic';
      const variable =
        mode === 'dark' && !singleMode
          ? need(color.light, role, 'semantic color')
          : ensureVariable(
              index,
              run,
              target.collection,
              `${keyPrefix}:${role}`,
              SEMANTIC_NAMES[role],
              'COLOR',
            );
      const primitive = need(primitives, primitiveName(ref.palette, ref.step), 'color');
      variable.scopes = scopesForRole(role);
      variable.setVariableCodeSyntax('WEB', semanticSyntax(role));
      variable.setValueForMode(target.modeId, figma.variables.createVariableAlias(primitive));
      color[mode].set(role, variable);
    }
  }
  return { color, modes, singleMode };
}
