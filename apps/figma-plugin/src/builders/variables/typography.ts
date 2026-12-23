import type { DesignSystem } from '@dsg/core';
import type { TypeVariables } from '../../context';
import { weightOfStyle } from '../../fonts';
import { textStyleLabel } from '../../names';
import { addNote, type Run } from '../../report';
import { need } from '../../typed';
import { ensureCollection, ensureMode, ensureVariable, type VariableIndex } from './variable-index';

type Value = string | number;

/**
 * Font, weight, size, line height and letter spacing for every text style. Styles with a smaller
 * size for phones get a Compact mode. The values are the fonts really used, so a style that fell
 * back to Inter says Inter here too.
 */
export function buildTypographyVariables(
  designSystem: DesignSystem,
  fontNames: Map<string, FontName>,
  index: VariableIndex,
  run: Run,
): Map<string, TypeVariables> {
  const { styles } = designSystem.typography;
  const collection = ensureCollection(index, run, 'typography', 'Typography', 'Regular');
  const regularId = collection.defaultModeId;
  const hasCompact = styles.some((style) => style.compact);
  const compactId = hasCompact ? compactMode(collection, run) : undefined;

  const variables = new Map<string, TypeVariables>();
  const usedNames = new Set<string>();
  for (const { id, label, group, value, compact } of styles) {
    const font = need(fontNames, id, 'text style');
    const folder = uniqueName(textStyleLabel(group, label), id, usedNames);
    const small = compact ?? value;

    const make = (
      part: string,
      type: VariableResolvedDataType,
      scope: VariableScope,
      regular: Value,
      onPhone: Value = regular,
    ): Variable => {
      const name = `${folder}/${part}`;
      const variable = ensureVariable(index, run, collection, `type:${id}/${part}`, name, type);
      variable.scopes = [scope];
      variable.setValueForMode(regularId, regular);
      if (compactId) variable.setValueForMode(compactId, onPhone);
      return variable;
    };

    variables.set(id, {
      family: make('font-family', 'STRING', 'FONT_FAMILY', font.family),
      weight: make('weight', 'FLOAT', 'FONT_WEIGHT', weightOfStyle(font.style) ?? value.fontWeight),
      size: make('size', 'FLOAT', 'FONT_SIZE', value.fontSize, small.fontSize),
      lineHeight: make('line-height', 'FLOAT', 'LINE_HEIGHT', value.lineHeight, small.lineHeight),
      letterSpacing: make(
        'letter-spacing',
        'FLOAT',
        'LETTER_SPACING',
        value.letterSpacing,
        small.letterSpacing,
      ),
    });
  }
  return variables;
}

function compactMode(collection: VariableCollection, run: Run): string | undefined {
  const modeId = ensureMode(collection, 'Compact');
  if (!modeId) {
    addNote(
      run,
      'Your Figma plan allows one mode per collection, so the Typography variables hold the regular sizes only. The smaller sizes for phones are not included.',
    );
  }
  return modeId;
}

/** Variable names must be unique inside a collection, and two styles can share a label. */
function uniqueName(name: string, id: string, used: Set<string>): string {
  const unique = used.has(name) ? `${name} ${id}` : name;
  used.add(unique);
  return unique;
}
