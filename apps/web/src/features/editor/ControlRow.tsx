import type { ReactNode } from 'react';
import styles from './ControlRow.module.css';
import { ResetLink } from './ResetLink';

interface ControlRowProps {
  title: string;
  changed: boolean;
  onReset: () => void;
  children: ReactNode;
}

export function ControlRow({ title, changed, onReset, children }: ControlRowProps) {
  return (
    <div className={styles.row}>
      {changed && (
        <div className={styles.status}>
          <span className={styles.tag}>Edited</span>
          <ResetLink label={`Reset ${title.toLowerCase()}`} onClick={onReset} />
        </div>
      )}
      {children}
    </div>
  );
}
