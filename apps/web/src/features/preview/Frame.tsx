import type { DesignSystem, ThemeMode } from '@dsg/core';
import type { ReactNode } from 'react';
import { previewVariables } from './cssVariables';
import styles from './Frame.module.css';

interface PreviewFrameProps {
  designSystem: DesignSystem;
  mode: ThemeMode;
  children: ReactNode;
  className?: string;
}

/** The only place generated values enter the page: as inline CSS variables on this element. */
export function PreviewFrame({ designSystem, mode, children, className }: PreviewFrameProps) {
  return (
    <section
      className={`${styles.frame} ${className ?? ''}`}
      style={previewVariables(designSystem, mode)}
      data-mode={mode}
      data-input-style={designSystem.components.inputStyle}
      aria-label={`${mode === 'light' ? 'Light' : 'Dark'} preview`}
    >
      {children}
    </section>
  );
}
