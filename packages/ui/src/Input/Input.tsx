import { type ComponentProps, useId } from 'react';
import './Input.css';

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  label: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className, ref, ...props }: InputProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;
  const describedBy = [props['aria-describedby'], note ? noteId : undefined]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="ds-field">
      <label htmlFor={inputId} className="ds-field__label">
        {label}
      </label>
      <input
        {...props}
        ref={ref}
        id={inputId}
        className={['ds-input', className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy || undefined}
      />
      {note && (
        <span id={noteId} className="ds-field__note" data-error={error ? '' : undefined}>
          {error ? `Error: ${error}` : note}
        </span>
      )}
    </div>
  );
}
