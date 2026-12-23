import type { ComponentTokens, SemanticRole, TextStyleName } from './schema';

/**
 * Which color role each part of a component uses, per state. The web preview and the Figma plugin
 * both read these tables, so what people see in the browser is what they get in Figma.
 * Plain data without imports that run code, so it is safe to bundle into the Figma sandbox.
 */
export interface Look {
  fill?: SemanticRole;
  text: SemanticRole;
  border?: SemanticRole;
}

export type ButtonStyle = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonState = 'default' | 'hover' | 'disabled';
export type InputState = 'default' | 'focus' | 'error' | 'disabled';
export type CheckboxValue = 'off' | 'on';
export type CheckboxState = 'default' | 'disabled';
export type BadgeType = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

const DISABLED_FILLED: Look = { fill: 'surfaceSunken', text: 'textMuted' };

export const BUTTON_LOOKS: Record<ButtonStyle, Record<ButtonState, Look>> = {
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

const INPUT_STATES: Record<InputState, Look> = {
  default: { text: 'text', border: 'borderStrong' },
  focus: { text: 'text', border: 'focusRing' },
  error: { text: 'text', border: 'danger' },
  disabled: { fill: 'surfaceSunken', text: 'textMuted', border: 'border' },
};

export function inputLook(style: ComponentTokens['inputStyle'], state: InputState): Look {
  return { fill: INPUT_FILL[style], ...INPUT_STATES[state] };
}

/** Outlined inputs have a border all around. The other two only have a line at the bottom. */
export function inputHasFullBorder(style: ComponentTokens['inputStyle']): boolean {
  return style === 'outlined';
}

/** `text` is the color of the check mark. */
export const CHECKBOX_LOOKS: Record<CheckboxValue, Record<CheckboxState, Look>> = {
  off: {
    default: { fill: 'surface', text: 'onPrimary', border: 'borderStrong' },
    disabled: { fill: 'surfaceSunken', text: 'textMuted', border: 'border' },
  },
  on: {
    default: { fill: 'primary', text: 'onPrimary', border: 'primary' },
    disabled: { fill: 'border', text: 'textMuted', border: 'border' },
  },
};

export const BADGE_LOOKS: Record<BadgeType, Look> = {
  neutral: { fill: 'surfaceSunken', text: 'text' },
  brand: { fill: 'primarySubtle', text: 'onPrimarySubtle' },
  success: { fill: 'successSubtle', text: 'onSuccessSubtle' },
  warning: { fill: 'warningSubtle', text: 'onWarningSubtle' },
  danger: { fill: 'dangerSubtle', text: 'onDangerSubtle' },
  info: { fill: 'infoSubtle', text: 'onInfoSubtle' },
};

/** Text styles that are the same in every design. Buttons choose theirs with `buttonText`. */
export const COMPONENT_TEXT = {
  input: 'bodyMd',
  checkbox: 'bodyMd',
  badge: 'caption',
  cardTitle: 'headingSm',
  cardBody: 'bodySm',
} as const satisfies Record<string, TextStyleName>;
