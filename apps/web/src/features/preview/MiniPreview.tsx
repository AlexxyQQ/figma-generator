import { BADGE_LOOKS, BUTTON_LOOKS, type DesignSystem, inputLook } from '@dsg/core';
import { PreviewFrame } from './Frame';
import { lookStyle } from './looks';
import styles from './MiniPreview.module.css';
import text from './text.module.css';

/** A static thumbnail. It uses plain elements so a card can safely wrap it. */
export function MiniPreview({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <PreviewFrame designSystem={designSystem} mode="light" className={styles.mini}>
      <div className={styles.card}>
        <span className={text.headingSm}>Hello there</span>
        <span className={`${text.bodySm} ${styles.muted}`}>Pick a plan that fits.</span>
        <span
          className={styles.input}
          style={lookStyle(inputLook(designSystem.components.inputStyle, 'default'))}
        >
          <span className={`${text.bodySm} ${styles.muted}`}>Email</span>
        </span>
        <span className={styles.actions}>
          <span
            className={`${styles.button} ${text[designSystem.components.buttonText]}`}
            style={lookStyle(BUTTON_LOOKS.primary.default)}
          >
            Continue
          </span>
          <span className={`${styles.badge} ${text.caption}`} style={lookStyle(BADGE_LOOKS.brand)}>
            New
          </span>
          <span className={styles.check} />
        </span>
      </div>
    </PreviewFrame>
  );
}
