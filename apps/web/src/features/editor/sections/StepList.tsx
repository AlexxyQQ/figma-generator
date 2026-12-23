import { NumberField } from '../../../ui/NumberField';
import { LIMITS } from '../limits';
import { ResetLink } from '../ResetLink';
import styles from './StepList.module.css';

interface Step {
  id: string;
  label: string;
  value: number;
}

interface StepListProps {
  /** What the numbers mean: spacing draws a bar, radius draws a corner. */
  kind: 'spacing' | 'radius';
  steps: readonly Step[];
  overrides: Record<string, number> | undefined;
  onSet: (id: string, value: number | undefined) => void;
}

export function StepList({ kind, steps, overrides, onSet }: StepListProps) {
  const longest = Math.max(...steps.map((step) => step.value), 1);
  return (
    <ul className={styles.list}>
      {steps.map((step) => {
        const changed = overrides !== undefined && Object.hasOwn(overrides, step.id);
        return (
          <li key={step.id} className={styles.step}>
            <NumberField
              label={step.label}
              unit="px"
              {...LIMITS.pixels}
              value={step.value}
              onCommit={(value) => onSet(step.id, value)}
            />
            <div className={styles.visual} aria-hidden="true">
              {kind === 'spacing' ? (
                <span
                  className={styles.bar}
                  style={{ width: `${(step.value / longest) * 100}%` }}
                />
              ) : (
                <span className={styles.corner} style={{ borderTopLeftRadius: step.value }} />
              )}
            </div>
            {changed && (
              <div className={styles.status}>
                <span>Edited</span>
                <ResetLink
                  label={`Reset ${step.label}`}
                  onClick={() => onSet(step.id, undefined)}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
