import { useId } from 'react';
import styles from './Select.module.css';

interface SelectProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Select<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
}: SelectProps<T>) {
  const id = useId();
  return (
    <div className={styles.wrap}>
      <label htmlFor={id} className={hideLabel ? styles.hidden : styles.label}>
        {label}
      </label>
      <select
        id={id}
        className={styles.select}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
