import { ChevronRight } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import styles from './Disclosure.module.css';

interface DisclosureProps {
  title: string;
  /** Short text after the title, such as the current value. */
  summary?: string;
  open: boolean;
  onToggle: () => void;
  /** Buttons that belong to the header, such as a reset. They stay outside the toggle button. */
  actions?: ReactNode;
  size?: 'section' | 'row';
  children: ReactNode;
}

/** A heading with a button that shows or hides its content. Space and Enter work natively. */
export function Disclosure({
  title,
  summary,
  open,
  onToggle,
  actions,
  size = 'section',
  children,
}: DisclosureProps) {
  const regionId = useId();
  return (
    <section className={styles.disclosure} data-size={size}>
      <div className={styles.header}>
        <h3 className={styles.heading}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={regionId}
            onClick={onToggle}
          >
            <ChevronRight size={16} aria-hidden="true" className={styles.chevron} />
            <span className={styles.title}>{title}</span>
            {summary && <span className={styles.summary}>{summary}</span>}
          </button>
        </h3>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {open && (
        <fieldset id={regionId} aria-label={title} className={styles.content}>
          {children}
        </fieldset>
      )}
    </section>
  );
}
