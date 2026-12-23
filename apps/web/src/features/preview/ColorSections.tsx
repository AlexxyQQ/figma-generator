import {
  type DesignSystem,
  PALETTE_NAMES,
  resolveColor,
  SEMANTIC_ROLES,
  type ThemeMode,
  toKebabCase,
} from '@dsg/core';
import { CopyButton } from './Copyable';
import styles from './Foundations.module.css';
import { Section } from './Section';
import text from './text.module.css';
import { colorToken, paletteToken } from './tokenNames';
import views from './views.module.css';

export function Palettes({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <Section title="Palettes">
      {PALETTE_NAMES.map((name) => (
        <div key={name} className={views.stack}>
          <span className={text.label}>{name}</span>
          <ul className={styles.steps}>
            {Object.entries(designSystem.palettes[name]).map(([step, hex]) => (
              <li key={step}>
                <CopyButton token={paletteToken(name, step, hex)} className={styles.step}>
                  <span
                    className={styles.swatch}
                    style={{
                      background: `var(--palette-${toKebabCase(name)}-${toKebabCase(step)})`,
                    }}
                  />
                  <span className={text.caption}>{step}</span>
                  <span className={`${text.caption} ${views.caption}`}>{hex}</span>
                </CopyButton>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}

export function SemanticColors({
  designSystem,
  mode,
}: {
  designSystem: DesignSystem;
  mode: ThemeMode;
}) {
  return (
    <Section title="Semantic colors">
      <ul className={styles.roles}>
        {SEMANTIC_ROLES.map((role) => {
          const hex = resolveColor(designSystem.palettes, designSystem.semantic[mode][role]);
          return (
            <li key={role}>
              <CopyButton token={colorToken(role, hex)} className={styles.role}>
                <span
                  className={styles.roleSwatch}
                  style={{ background: `var(--color-${toKebabCase(role)})` }}
                />
                <span className={text.bodySm}>{toKebabCase(role).replace(/-/g, ' ')}</span>
                <span className={`${text.caption} ${views.caption}`}>{hex}</span>
              </CopyButton>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
