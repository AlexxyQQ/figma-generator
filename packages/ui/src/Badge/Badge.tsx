import type { ComponentProps } from 'react';
import './Badge.css';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends ComponentProps<'span'> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  const classes = ['ds-badge', `ds-badge--${tone}`, className].filter(Boolean).join(' ');
  return <span className={classes} {...props} />;
}
