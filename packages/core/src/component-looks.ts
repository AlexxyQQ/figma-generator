import type { ComponentLooks, ComponentTokens, SemanticRole } from './schema';

/**
 * The default look of every component: which color role each part uses, per state. `generate()`
 * merges a style's own changes on top and puts the result in `designSystem.looks`, which is the
 * only thing the preview, the exports and Figma read.
 */
export interface Look {
  fill?: SemanticRole;
  text: SemanticRole;
  border?: SemanticRole;
}

export const BUTTON_STYLES = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
export const BUTTON_STATES = ['default', 'hover', 'disabled'] as const;
export const INPUT_STATES = ['default', 'focus', 'error', 'disabled'] as const;
export const CHECKBOX_VALUES = ['off', 'on'] as const;
export const CHECKBOX_STATES = ['default', 'disabled'] as const;
export const BADGE_TYPES = ['neutral', 'brand', 'success', 'warning', 'danger', 'info'] as const;
/** Parts of components that always use the same text style. Buttons use `components.buttonText`. */
export const TEXT_PARTS = ['input', 'checkbox', 'badge', 'cardTitle', 'cardBody'] as const;

export type ButtonStyle = (typeof BUTTON_STYLES)[number];
export type ButtonState = (typeof BUTTON_STATES)[number];
export type InputState = (typeof INPUT_STATES)[number];
export type CheckboxValue = (typeof CHECKBOX_VALUES)[number];
export type CheckboxState = (typeof CHECKBOX_STATES)[number];
export type BadgeType = (typeof BADGE_TYPES)[number];
export type TextPart = (typeof TEXT_PARTS)[number];

const DISABLED_FILLED: Look = { fill: 'surfaceSunken', text: 'textMuted' };

const BUTTON: ComponentLooks['button'] = {
  primary: {
    default: { fill: 'primary', text: 'onPrimary' },
    hover: { fill: 'primaryHover', text: 'onPrimary' },
    disabled: DISABLED_FILLED,
  },
  secondary: {
    default: { fill: 'secondarySubtle', text: 'onSecondarySubtle' },
    hover: { fill: 'secondary', text: 'onSecondary' },
    disabled: DISABLED_FILLED,
  },
  outline: {
    default: { text: 'text', border: 'borderStrong' },
    hover: { fill: 'surfaceSunken', text: 'text', border: 'borderStrong' },
    disabled: { text: 'textMuted', border: 'border' },
  },
  ghost: {
    default: { text: 'primaryText' },
    hover: { fill: 'primarySubtle', text: 'onPrimarySubtle' },
    disabled: { text: 'textMuted' },
  },
  danger: {
    default: { fill: 'danger', text: 'onDanger' },
    hover: { fill: 'dangerHover', text: 'onDanger' },
    disabled: DISABLED_FILLED,
  },
};

const INPUT_FILL: Record<ComponentTokens['inputStyle'], SemanticRole | undefined> = {
  outlined: 'surface',
  filled: 'surfaceSunken',
  underlined: undefined,
};

const INPUT: ComponentLooks['input'] = {
  default: { text: 'text', border: 'borderStrong' },
  focus: { text: 'text', border: 'focusRing' },
  error: { text: 'text', border: 'danger' },
  disabled: { fill: 'surfaceSunken', text: 'textMuted', border: 'border' },
};

/** Outlined inputs have a border all around. The other two only have a line at the bottom. */
export function inputHasFullBorder(style: ComponentTokens['inputStyle']): boolean {
  return style === 'outlined';
}

/** `text` is the color of the check mark. */
const CHECKBOX: ComponentLooks['checkbox'] = {
  off: {
    default: { fill: 'surface', text: 'onPrimary', border: 'borderStrong' },
    disabled: { fill: 'surfaceSunken', text: 'textMuted', border: 'border' },
  },
  on: {
    default: { fill: 'primary', text: 'onPrimary', border: 'primary' },
    disabled: { fill: 'border', text: 'textMuted', border: 'border' },
  },
};

const BADGE: ComponentLooks['badge'] = {
  neutral: { fill: 'surfaceSunken', text: 'text' },
  brand: { fill: 'primarySubtle', text: 'onPrimarySubtle' },
  success: { fill: 'successSubtle', text: 'onSuccessSubtle' },
  warning: { fill: 'warningSubtle', text: 'onWarningSubtle' },
  danger: { fill: 'dangerSubtle', text: 'onDangerSubtle' },
  info: { fill: 'infoSubtle', text: 'onInfoSubtle' },
};

const TEXT: ComponentLooks['text'] = {
  input: 'bodyMd',
  checkbox: 'bodyMd',
  badge: 'caption',
  cardTitle: 'headingSm',
  cardBody: 'bodySm',
};

export function defaultLooks(inputStyle: ComponentTokens['inputStyle']): ComponentLooks {
  const fill = INPUT_FILL[inputStyle];
  const input = Object.fromEntries(
    INPUT_STATES.map((state) => [state, { fill, ...INPUT[state] }]),
  ) as ComponentLooks['input'];
  return { button: BUTTON, input, checkbox: CHECKBOX, badge: BADGE, text: TEXT };
}
