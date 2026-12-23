import type { DesignSystem } from '@dsg/core';
import { Card } from '@dsg/ui';
import { PreviewFrame } from './Frame';
import styles from './MiniPreview.module.css';
import text from './text.module.css';

/** A static thumbnail. The pieces are plain elements wearing the component classes, so a card can safely wrap it. */
export function MiniPreview({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <PreviewFrame designSystem={designSystem} mode="light" className={styles.mini}>
      <Card className={styles.card}>
        <span className={text.headingSm}>Hello there</span>
        <span className={`${text.bodySm} ${styles.muted}`}>Pick a plan that fits.</span>
        <span className={`ds-input ${styles.input}`}>
          <span className={`${text.bodySm} ${styles.muted}`}>Email</span>
        </span>
        <span className={styles.actions}>
          <span className="ds-button ds-button--primary">Continue</span>
          <span className="ds-badge ds-badge--brand">New</span>
          <span className={styles.check} />
        </span>
      </Card>
    </PreviewFrame>
  );
}
