import { type DesignSystem, RADIUS_NAMES, SHADOW_NAMES, SPACING_NAMES } from '@dsg/core';
import styles from './Foundations.module.css';
import { Section } from './Section';
import text from './text.module.css';
import views from './views.module.css';

export function Scales({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <>
      <Section title="Spacing">
        <ul className={styles.list}>
          {SPACING_NAMES.map((name) => (
            <li key={name} className={styles.scaleRow}>
              <span className={text.bodySm}>{name}</span>
              <span className={styles.spaceBar} style={{ width: `var(--space-${name})` }} />
              <span className={`${text.caption} ${views.caption}`}>
                {designSystem.spacing[name]}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Radius">
        <ul className={styles.tiles}>
          {RADIUS_NAMES.map((name) => (
            <li key={name} className={styles.tile}>
              <span
                className={styles.radiusBox}
                style={{ borderRadius: `var(--radius-${name})` }}
              />
              <span className={text.bodySm}>{name}</span>
              <span className={`${text.caption} ${views.caption}`}>
                {designSystem.radius[name]}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Shadows">
        <ul className={styles.tiles}>
          {SHADOW_NAMES.map((name) => (
            <li key={name} className={styles.tile}>
              <span className={styles.shadowBox} style={{ boxShadow: `var(--shadow-${name})` }} />
              <span className={text.bodySm}>{name}</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
