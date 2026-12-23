import {
  BADGE_LOOKS,
  type BadgeType,
  BUTTON_LOOKS,
  type ButtonStyle,
  CHECKBOX_LOOKS,
  COMPONENT_TEXT,
  type ComponentTokens,
  type InputState,
  inputLook,
} from '@dsg/core';
import type { ReactNode } from 'react';
import { lookStyle } from './looks';
import styles from './parts.module.css';
import text from './text.module.css';

type ForcedState = 'hover' | 'focus';

interface ButtonProps {
  kind?: ButtonStyle;
  forced?: ForcedState;
  disabled?: boolean;
  children: ReactNode;
}

/** Colors come from the same tables the Figma plugin uses. Forced states let us show hover and focus without a pointer. */
export function PreviewButton({ kind = 'primary', forced, disabled, children }: ButtonProps) {
  const looks = BUTTON_LOOKS[kind];
  return (
    <button
      type="button"
      className={`${styles.button} ${forced ? styles[forced] : ''}`}
      style={disabled ? lookStyle(looks.disabled) : lookStyle(looks.default, looks.hover)}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function PreviewBadge({ kind, children }: { kind: BadgeType; children: ReactNode }) {
  return (
    <span
      className={`${styles.badge} ${text[COMPONENT_TEXT.badge]}`}
      style={lookStyle(BADGE_LOOKS[kind])}
    >
      {children}
    </span>
  );
}

interface InputProps {
  inputStyle: ComponentTokens['inputStyle'];
  label: string;
  value?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  forcedFocus?: boolean;
  id: string;
}

function inputState({ error, disabled, forcedFocus }: InputProps): InputState {
  if (disabled) return 'disabled';
  if (error) return 'error';
  return forcedFocus ? 'focus' : 'default';
}

export function PreviewInput(props: InputProps) {
  const { inputStyle, label, value, hint, error, disabled, forcedFocus, id } = props;
  const note = error ?? hint;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.fieldLabel}>
        {label}
      </label>
      <input
        id={id}
        className={`${styles.input} ${text[COMPONENT_TEXT.input]} ${forcedFocus ? styles.focus : ''}`}
        style={lookStyle(inputLook(inputStyle, inputState(props)))}
        defaultValue={value}
        placeholder={value ? undefined : 'Type here'}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
      />
      {note && (
        <span id={`${id}-note`} className={styles.fieldNote} data-error={error ? '' : undefined}>
          {error ? `Error: ${error}` : note}
        </span>
      )}
    </div>
  );
}

interface CheckboxProps {
  label: string;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
}

export function PreviewCheckbox({ label, checked, indeterminate, disabled }: CheckboxProps) {
  const state = disabled ? 'disabled' : 'default';
  const value = checked || indeterminate ? 'on' : 'off';
  return (
    <label className={`${styles.checkboxRow} ${text[COMPONENT_TEXT.checkbox]}`}>
      <input
        type="checkbox"
        className={styles.checkbox}
        style={lookStyle(CHECKBOX_LOOKS[value][state], CHECKBOX_LOOKS.on[state])}
        defaultChecked={checked}
        disabled={disabled}
        ref={(node) => {
          if (node) node.indeterminate = Boolean(indeterminate);
        }}
      />
      {label}
    </label>
  );
}

export function PreviewCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.card} ${className ?? ''}`}>{children}</div>;
}
