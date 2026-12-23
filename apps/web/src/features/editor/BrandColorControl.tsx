import { hexSchema } from '@dsg/core';
import { useEffect, useId, useState } from 'react';
import styles from './BrandColorControl.module.css';

interface BrandColorControlProps {
  value: string;
  onChange: (hex: string) => void;
}

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

export function BrandColorControl({ value, onChange }: BrandColorControlProps) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  const error = draftError(draft);

  // Follow undo, redo and reset, which change the value from outside.
  useEffect(() => setDraft(value), [value]);

  function update(text: string) {
    setDraft(text);
    const hex = text.trim().startsWith('#') ? text.trim() : `#${text.trim()}`;
    if (HEX_PATTERN.test(hex)) onChange(hex.toLowerCase());
  }

  return (
    <div className={styles.control}>
      <label htmlFor={id} className={styles.label}>
        Brand color
      </label>
      <div className={styles.inputs}>
        <input
          type="color"
          className={styles.picker}
          aria-label="Brand color picker"
          value={HEX_PATTERN.test(draft) ? draft.toLowerCase() : value}
          onChange={(event) => update(event.target.value)}
        />
        <input
          id={id}
          className={styles.hex}
          value={draft}
          maxLength={9}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => update(event.target.value)}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function draftError(text: string): string | null {
  const trimmed = text.trim();
  const hex = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return hexSchema.safeParse(hex).success
    ? null
    : `"${trimmed}" is not a valid color. Use six digits, like #ffc800.`;
}
