import type { DesignSystem, TextStyleName } from '@dsg/core';
import type { TypeVariables } from '../../context';
import type { FontResolver } from '../../fonts';
import { FIRST_VERSION_TEXT_NAMES, textStyleLabel } from '../../names';
import { addNote, type Run } from '../../report';
import { need } from '../../typed';
import { ensureStyle, indexStyles, noteLeftoverStyles } from './ensure-style';

export interface TextStyles {
  /** By text style id. */
  scale: Map<string, TextStyle>;
  /** By role, so components can ask for "headingMd" whatever the style calls it. */
  roles: Map<string, TextStyle>;
}

/** Picks the real font for every text style, by style id. Call before loading fonts. */
export function resolveTextFonts(
  designSystem: DesignSystem,
  fonts: FontResolver,
): Map<string, FontName> {
  return new Map(
    designSystem.typography.styles.map(({ id, value }) => [
      id,
      fonts.resolve(value.fontFamily, value.fontWeight),
    ]),
  );
}

/** Roles that point at this style, in a fixed order so the same one wins on every run. */
function rolesOf(designSystem: DesignSystem, styleId: string): TextStyleName[] {
  const { roles } = designSystem.typography;
  return (Object.keys(roles) as TextStyleName[]).filter((role) => roles[role] === styleId).sort();
}

/**
 * A style that a role points at keeps the key the first version of the plugin gave that role, so
 * a file made by that version is updated and not copied. The other styles are keyed by id.
 */
function styleKey(roles: readonly TextStyleName[], styleId: string): string {
  const [first] = roles;
  return first ? `text-style:${first}` : `text-style:style/${styleId}`;
}

/**
 * Figma lets a text style follow variables for its font, size, line height and spacing. Fields
 * Figma refuses keep their plain value, which was written first.
 */
function bindToVariables(style: TextStyle, variables: TypeVariables): boolean {
  const fields: [VariableBindableTextField, Variable][] = [
    ['fontFamily', variables.family],
    ['fontWeight', variables.weight],
    ['fontSize', variables.size],
    ['lineHeight', variables.lineHeight],
    ['letterSpacing', variables.letterSpacing],
  ];
  let allBound = true;
  for (const [field, variable] of fields) {
    try {
      style.setBoundVariable(field, variable);
    } catch {
      allBound = false;
    }
  }
  return allBound;
}

/** Fonts must already be loaded. */
export async function buildTextStyles(
  designSystem: DesignSystem,
  fontNames: Map<string, FontName>,
  variables: Map<string, TypeVariables>,
  run: Run,
): Promise<TextStyles> {
  const index = indexStyles(await figma.getLocalTextStylesAsync());
  const scale = new Map<string, TextStyle>();
  const roles = new Map<string, TextStyle>();
  let refused = false;

  for (const { id, label, group, value } of designSystem.typography.styles) {
    const roleNames = rolesOf(designSystem, id);
    const style = ensureStyle(
      index,
      styleKey(roleNames, id),
      textStyleLabel(group, label),
      run,
      () => figma.createTextStyle(),
      FIRST_VERSION_TEXT_NAMES[roleNames[0] ?? ''],
    );
    style.fontName = need(fontNames, id, 'text style');
    style.fontSize = value.fontSize;
    style.lineHeight = { unit: 'PIXELS', value: value.lineHeight };
    style.letterSpacing = { unit: 'PIXELS', value: value.letterSpacing };
    refused ||= !bindToVariables(style, need(variables, id, 'text style'));
    scale.set(id, style);
    for (const role of roleNames) roles.set(role, style);
  }

  noteLeftoverStyles(index, 'text', run);
  if (refused) {
    addNote(
      run,
      'Figma did not accept variables on some text style fields, so those fields use plain values. The Typography variables still hold the same values.',
    );
  }
  return { scale, roles };
}
