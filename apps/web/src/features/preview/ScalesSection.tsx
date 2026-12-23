import { type DesignSystem, SHADOW_NAMES } from '@dsg/core';
import { CopyButton } from './Copyable';
import styles from './Foundations.module.css';
import { Section } from './Section';
import text from './text.module.css';
import { radiusToken, shadowToken, spacingToken } from './tokenNames';
import views from './views.module.css';

/** The roles that point at one step, so a step shows the names components use for it. */
function rolesOf(roles: Record<string, string>, id: string): string[] {
  return Object.entries(roles)
    .filter(([, stepId]) => stepId === id)
    .map(([role]) => role);
}

function Spacing({ designSystem }: { designSystem: DesignSystem }) {
  const { steps, roles } = designSystem.spacing;
  return (
    <Section title="Spacing">
      <ul className={styles.list}>
        {steps.map((step) => (
          <li key={step.id} className={styles.scaleRow}>
            <span className={text.bodySm}>{step.label}</span>
            <span className={styles.spaceBar} style={{ width: `${step.value}px` }} />
            <span className={`${text.caption} ${views.caption}`}>{step.value}px</span>
            <span className={styles.roleNames}>
              {rolesOf(roles, step.id).map((role) => (
                <CopyButton key={role} token={spacingToken(role)} className={styles.roleName}>
                  <span className={text.caption}>{role}</span>
                </CopyButton>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Radius({ designSystem }: { designSystem: DesignSystem }) {
  const { steps, roles } = designSystem.radius;
  return (
    <Section title="Radius">
      <ul className={styles.tiles}>
        {steps.map((step) => (
          <li key={step.id} className={styles.tile}>
            <span className={styles.radiusBox} style={{ borderRadius: `${step.value}px` }} />
            <span className={text.bodySm}>{step.label}</span>
            <span className={`${text.caption} ${views.caption}`}>{step.value}px</span>
            <span className={styles.roleNames}>
              {rolesOf(roles, step.id).map((role) => (
                <CopyButton key={role} token={radiusToken(role)} className={styles.roleName}>
                  <span className={text.caption}>{role}</span>
                </CopyButton>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Shadows() {
  return (
    <Section title="Shadows">
      <ul className={styles.tiles}>
        {SHADOW_NAMES.map((name) => (
          <li key={name}>
            <CopyButton token={shadowToken(name)} className={styles.tile}>
              <span className={styles.shadowBox} style={{ boxShadow: `var(--shadow-${name})` }} />
              <span className={text.bodySm}>{name}</span>
            </CopyButton>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Borders({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <Section title="Border widths">
      <ul className={styles.list}>
        {designSystem.border.widths.steps.map((step) => (
          <li key={step.id} className={styles.scaleRow}>
            <span className={text.bodySm}>{step.label}</span>
            <span className={styles.line} style={{ borderTopWidth: `${step.value}px` }} />
            <span className={`${text.caption} ${views.caption}`}>{step.value}px</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Curve({ points }: { points: readonly [number, number, number, number] }) {
  const [x1, y1, x2, y2] = points;
  // The curve is drawn upside down in SVG, so y is flipped to read like a graph.
  return (
    <svg viewBox="-4 -4 48 48" width="48" height="48" className={styles.curve} aria-hidden="true">
      <path d={`M0 40 C${x1 * 40} ${40 - y1 * 40} ${x2 * 40} ${40 - y2 * 40} 40 0`} />
    </svg>
  );
}

function Motion({ designSystem }: { designSystem: DesignSystem }) {
  const { durations, easings } = designSystem.motion;
  return (
    <Section title="Motion">
      <ul className={styles.tiles}>
        {durations.steps.map((step) => (
          <li key={step.id} className={styles.tile}>
            <span className={text.bodySm}>{step.label}</span>
            <span className={`${text.caption} ${views.caption}`}>{step.value}ms</span>
          </li>
        ))}
      </ul>
      <ul className={styles.tiles}>
        {easings.steps.map((step) => (
          <li key={step.id} className={styles.tile}>
            <Curve points={step.value} />
            <span className={text.bodySm}>{step.label}</span>
            <span className={`${text.caption} ${views.caption}`}>
              cubic-bezier({step.value.join(', ')})
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Scales({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <>
      <Spacing designSystem={designSystem} />
      <Radius designSystem={designSystem} />
      <Shadows />
      <Borders designSystem={designSystem} />
      <Motion designSystem={designSystem} />
    </>
  );
}
