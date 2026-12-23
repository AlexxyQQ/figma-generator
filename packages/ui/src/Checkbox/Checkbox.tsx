import { type ComponentProps, useEffect, useImperativeHandle, useRef } from 'react';
import './Checkbox.css';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  label: string;
  /** The "some selected" state. Browsers only allow setting it from script, so it is not an attribute. */
  indeterminate?: boolean;
}

export function Checkbox({
  label,
  indeterminate = false,
  className,
  ref,
  ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="ds-checkbox">
      <input
        {...props}
        ref={input}
        type="checkbox"
        className={['ds-checkbox__input', className].filter(Boolean).join(' ')}
      />
      <span className="ds-checkbox__label">{label}</span>
    </label>
  );
}
