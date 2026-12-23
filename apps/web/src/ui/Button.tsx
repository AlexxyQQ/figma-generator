import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'outline' | 'quiet';
  icon?: ReactNode;
}

export function Button({ variant = 'outline', icon, children, className, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${className ?? ''}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
