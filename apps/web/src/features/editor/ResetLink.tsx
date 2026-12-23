import { RotateCcw } from 'lucide-react';
import styles from './ResetLink.module.css';

interface ResetLinkProps {
  label: string;
  onClick: () => void;
}

export function ResetLink({ label, onClick }: ResetLinkProps) {
  return (
    <button type="button" className={styles.reset} aria-label={label} onClick={onClick}>
      <RotateCcw size={12} aria-hidden="true" />
      Reset
    </button>
  );
}
