import { BreakpointRow } from './BreakpointRow';
import styles from './section.module.css';
import type { SectionProps } from './types';

export function LayoutSection({ changes, designSystem, set }: SectionProps) {
  const { breakpoints } = designSystem.layout;
  return (
    <div className={styles.list}>
      {breakpoints.map((breakpoint) => (
        <BreakpointRow
          key={breakpoint.id}
          breakpoint={breakpoint}
          all={breakpoints}
          changes={changes}
          set={set}
        />
      ))}
    </div>
  );
}
