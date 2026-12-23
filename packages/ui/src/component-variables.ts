import {
  BADGE_TYPES,
  BUTTON_STATES,
  BUTTON_STYLES,
  CHECKBOX_STATES,
  CHECKBOX_VALUES,
  type DesignSystem,
  INPUT_STATES,
  inputHasFullBorder,
  type Look,
  TEXT_PARTS,
  toKebabCase,
} from '@dsg/core';

type Variables = Record<string, string>;

const color = (role: string | undefined) =>
  role ? `var(--color-${toKebabCase(role)})` : 'transparent';

const textStyle = (prefix: string, name: string): Variables => {
  const source = `var(--text-${toKebabCase(name)}`;
  return {
    [`${prefix}-font`]: `${source}-font)`,
    [`${prefix}-font-weight`]: `${source}-weight)`,
    [`${prefix}-font-size`]: `${source}-size)`,
    [`${prefix}-line-height`]: `${source}-line-height)`,
    [`${prefix}-letter-spacing`]: `${source}-letter-spacing)`,
  };
};

const look = (prefix: string, { fill, text, border }: Look): Variables => ({
  [`${prefix}-fill`]: color(fill),
  [`${prefix}-text`]: color(text),
  [`${prefix}-border`]: color(border),
});

/** `default` has no name in the variable: `--button-primary-fill`, but `--button-primary-hover-fill`. */
const withState = (prefix: string, state: string) =>
  state === 'default' ? prefix : `${prefix}-${state}`;

const space = (name: string) => `var(--space-${toKebabCase(name)})`;
const radius = (name: string) => `var(--radius-${toKebabCase(name)})`;
const px = (value: number) => `${value}px`;

/**
 * Every CSS variable the components in this package read, taken from the design system's looks
 * and component tokens. Write them next to the base tokens (`--color-*`, `--space-*` and so on):
 * values refer to those tokens, so a mode switch needs no new values here.
 */
export function componentVariables(designSystem: DesignSystem): Variables {
  const { components, looks } = designSystem;
  const borderWidth = px(components.borderWidth);
  const fullBorder = inputHasFullBorder(components.inputStyle);
  const variables: Variables = {
    '--button-height': px(components.buttonHeight),
    '--button-radius': radius(components.buttonRadius),
    '--button-padding-x': space(components.controlPaddingX),
    '--button-border-width': borderWidth,
    ...textStyle('--button', components.buttonText),
    '--input-height': px(components.inputHeight),
    '--input-radius': components.inputStyle === 'underlined' ? '0' : radius(components.inputRadius),
    '--input-padding-x': space(components.controlPaddingX),
    '--input-border-width': fullBorder ? borderWidth : `0 0 ${borderWidth}`,
    '--checkbox-radius': radius(components.checkboxRadius),
    '--checkbox-border-width': borderWidth,
    '--card-padding': space(components.cardPadding),
    '--card-radius': radius(components.cardRadius),
    '--card-shadow': `var(--shadow-${toKebabCase(components.cardShadow)})`,
    '--card-border-width': px(components.cardBorder ? components.borderWidth : 0),
    '--badge-radius': radius(components.badgeRadius),
  };

  for (const style of BUTTON_STYLES) {
    for (const state of BUTTON_STATES) {
      Object.assign(
        variables,
        look(withState(`--button-${style}`, state), looks.button[style][state]),
      );
    }
  }
  for (const state of INPUT_STATES) {
    Object.assign(variables, look(withState('--input', state), looks.input[state]));
  }
  for (const value of CHECKBOX_VALUES) {
    for (const state of CHECKBOX_STATES) {
      Object.assign(
        variables,
        look(withState(`--checkbox-${value}`, state), looks.checkbox[value][state]),
      );
    }
  }
  for (const tone of BADGE_TYPES) {
    Object.assign(variables, look(`--badge-${tone}`, looks.badge[tone]));
  }
  for (const part of TEXT_PARTS) {
    Object.assign(variables, textStyle(`--${toKebabCase(part)}`, looks.text[part]));
  }
  return variables;
}
