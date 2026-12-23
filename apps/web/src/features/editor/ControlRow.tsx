import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './ControlRow.module.css';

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
          <button
            type="button"
            className={styles.reset}
            aria-label={`Reset ${title.toLowerCase()}`}
            onClick={onReset}
          >
            <RotateCcw size={12} aria-hidden="true" />
            Reset
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
