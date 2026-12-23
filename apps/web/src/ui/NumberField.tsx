import { useEffect, useId, useState } from 'react';
import styles from './NumberField.module.css';

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Whole numbers only. */
  integer?: boolean;
  unit?: string;
  disabled?: boolean;
  /** Returns a message when the value breaks a rule the limits cannot say, or null when it is fine. */
  validate?: (value: number) => string | null;
  onCommit: (value: number) => void;
}

/**
 * Keeps what the user typed while they type, and applies it only when it is a valid number.
 * Leaving the field puts the last applied value back.
 */
export function NumberField({
  label,
  value,
  min,
  max,
  integer,
  unit,
  disabled,
  validate,
  onCommit,
}: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<string | null>(null);

  // Follow undo, redo and reset, but never rewrite what the user is typing: "1." stays "1.".
  useEffect(() => {
    setDraft((current) => (parse(current) === value ? current : String(value)));
    setError(null);
  }, [value]);

  function problem(text: string): { value?: number; message: string | null } {
    const parsed = parse(text);
    if (parsed === null) return { message: `Enter a number from ${min} to ${max}.` };
    if (integer && !Number.isInteger(parsed)) return { message: 'Use a whole number.' };
    if (parsed < min || parsed > max) return { message: `Use a number from ${min} to ${max}.` };
    return { value: parsed, message: validate?.(parsed) ?? null };
  }

  function update(text: string) {
    setDraft(text);
    const result = problem(text);
    setError(result.message);
    if (result.message === null && result.value !== undefined && result.value !== value) {
      onCommit(result.value);
    }
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.box}>
        <input
          id={id}
          className={styles.input}
          value={draft}
          disabled={disabled}
          inputMode={min < 0 ? undefined : 'decimal'}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => update(event.target.value)}
          onBlur={() => {
            setDraft(String(value));
            setError(null);
          }}
        />
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function parse(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
