import { useEffect, useId, useState } from 'react';
import { Select } from '../../ui/Select';
import { CURATED_FONTS, isFontName } from '../preview/googleFonts';
import styles from './FontControl.module.css';

interface FontControlProps {
  label: string;
  value: string;
  onChange: (family: string) => void;
}

const CUSTOM = '__custom__';

export function FontControl({ label, value, onChange }: FontControlProps) {
  const id = useId();
  const isListed = (CURATED_FONTS as readonly string[]).includes(value);
  const [custom, setCustom] = useState(!isListed);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(value);
    setError(null);
    setCustom(!(CURATED_FONTS as readonly string[]).includes(value));
  }, [value]);

  function commit() {
    const name = draft.trim();
    if (!isFontName(name)) {
      setError('Use the exact name from Google Fonts, with letters and numbers only.');
      return;
    }
    setError(null);
    if (name !== value) onChange(name);
  }

  const options = [
    ...CURATED_FONTS.map((font) => ({ value: font as string, label: font })),
    { value: CUSTOM, label: 'Other font…' },
  ];

  return (
    <div className={styles.control}>
      <Select
        label={label}
        options={options}
        value={custom ? CUSTOM : value}
        onChange={(next) => (next === CUSTOM ? setCustom(true) : onChange(next))}
      />
      {custom && (
        <>
          <label htmlFor={id} className={styles.hidden}>
            {label} name
          </label>
          <input
            id={id}
            className={styles.input}
            value={draft}
            placeholder="Google Fonts name"
            spellCheck={false}
            maxLength={100}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => event.key === 'Enter' && commit()}
          />
          {error && (
            <p id={`${id}-error`} className={styles.error} role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  );
}
