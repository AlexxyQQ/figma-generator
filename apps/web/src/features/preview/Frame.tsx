import '@dsg/ui/styles.css';
import type { DesignSystem, ThemeMode } from '@dsg/core';
import type { ReactNode } from 'react';
import { previewVariables } from './cssVariables';
import styles from './Frame.module.css';
import { GridOverlay } from './GridOverlay';

interface PreviewFrameProps {
  designSystem: DesignSystem;
  mode: ThemeMode;
  children: ReactNode;
  className?: string;
  showGrid?: boolean;
}

/** The only place generated values enter the page: as inline CSS variables on this element. */
export function PreviewFrame({
  designSystem,
  mode,
  children,
  className,
  showGrid,
}: PreviewFrameProps) {
  return (
    <section
      className={`${styles.frame} ${className ?? ''}`}
      style={previewVariables(designSystem, mode)}
      data-mode={mode}
      aria-label={`${mode === 'light' ? 'Light' : 'Dark'} preview`}
    >
      {children}
      {showGrid && <GridOverlay breakpoints={designSystem.layout.breakpoints} />}
    </section>
  );
}
