import type { ComponentProps } from 'react';
import './Card.css';

const join = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ');

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={join('ds-card', className)} {...props} />;
}

export interface CardTitleProps extends ComponentProps<'h3'> {
  /** Pick the level that fits the page, so the heading order stays correct. */
  as?: 'h2' | 'h3' | 'h4';
}

export function CardTitle({ as: Heading = 'h3', className, ...props }: CardTitleProps) {
  return <Heading className={join('ds-card__title', className)} {...props} />;
}

export function CardBody({ className, ...props }: ComponentProps<'p'>) {
  return <p className={join('ds-card__body', className)} {...props} />;
}
