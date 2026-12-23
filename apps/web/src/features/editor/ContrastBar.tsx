import type { ContrastResult, SemanticRole } from '@dsg/core';
import { ChevronDown, CircleAlert, CircleCheck } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '../../ui/Button';
import styles from './ContrastBar.module.css';

interface ContrastBarProps {
  problems: ContrastResult[];
  fixApplied: boolean;
  onFix: () => void;
}

function roleName(role: SemanticRole): string {
  const words = role.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
  if (role === 'textMuted') return 'muted text';
  if (role.startsWith('on')) return `text on ${words.slice(3)}`;
  return words;
}

function describeProblem(result: ContrastResult): string {
  const ratio = result.ratio.toFixed(1);
  return `In ${result.mode} mode, ${roleName(result.foreground)} on ${roleName(result.background)} has a contrast of ${ratio} to 1. It needs at least ${result.required} to 1.`;
}

export function ContrastBar({ problems, fixApplied, onFix }: ContrastBarProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const count = problems.length;

  if (count === 0) {
    return (
      <div className={styles.bar}>
        <div className={styles.row} role="status">
          <p className={styles.summary}>
            <CircleCheck size={16} aria-hidden="true" />
            All text is readable
            {fixApplied && <span className={styles.note}>Automatic fixes are on</span>}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.bar}>
      <div className={styles.row} role="status">
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
        >
          <CircleAlert size={16} aria-hidden="true" />
          {count === 1 ? '1 problem' : `${count} problems`}
          <ChevronDown size={14} aria-hidden="true" data-open={open} className={styles.chevron} />
        </button>
        {fixApplied ? (
          <span className={styles.note}>Automatic fixes are on; some colors can't be fixed.</span>
        ) : (
          <Button variant="solid" onClick={onFix}>
            Fix all
          </Button>
        )}
      </div>
      <ul id={listId} className={styles.list} hidden={!open}>
        {problems.map((problem) => (
          <li key={`${problem.mode}-${problem.foreground}-${problem.background}`}>
            {describeProblem(problem)}
          </li>
        ))}
      </ul>
    </div>
  );
}
