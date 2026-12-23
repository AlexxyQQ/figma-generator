import {
  type DesignSystem,
  PALETTE_NAMES,
  resolveColor,
  SEMANTIC_ROLES,
  type SemanticRole,
  TEXT_STYLE_NAMES,
  type ThemeMode,
  toKebabCase,
} from '@dsg/core';
import styles from './Foundations.module.css';
import { Scales } from './ScalesSection';
import { Section } from './Section';
import text from './text.module.css';
import views from './views.module.css';

const words = (name: string) => toKebabCase(name).replace(/-/g, ' ');

function Palettes({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <Section title="Palettes">
      {PALETTE_NAMES.map((name) => (
        <div key={name} className={views.stack}>
          <span className={text.label}>{name}</span>
          <ul className={styles.steps}>
            {Object.entries(designSystem.palettes[name]).map(([step, hex]) => (
              <li key={step} className={styles.step}>
                <span
                  className={styles.swatch}
                  style={{ background: `var(--palette-${name}-${step})` }}
                />
                <span className={text.caption}>{step}</span>
                <span className={`${text.caption} ${views.caption}`}>{hex}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}

function SemanticColors({ designSystem, mode }: { designSystem: DesignSystem; mode: ThemeMode }) {
  const hexOf = (role: SemanticRole) =>
    resolveColor(designSystem.palettes, designSystem.semantic[mode][role]);
  return (
    <Section title="Semantic colors">
      <ul className={styles.roles}>
        {SEMANTIC_ROLES.map((role) => (
          <li key={role} className={styles.role}>
            <span
              className={styles.roleSwatch}
              style={{ background: `var(--color-${toKebabCase(role)})` }}
            />
            <span className={text.bodySm}>{words(role)}</span>
            <span className={`${text.caption} ${views.caption}`}>{hexOf(role)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TypeScale({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <Section title="Type scale">
      <ul className={styles.list}>
        {TEXT_STYLE_NAMES.map((name) => {
          const style = designSystem.typography[name];
          return (
            <li key={name} className={styles.typeRow}>
              <span className={`${text.caption} ${views.caption}`}>
                {words(name)}
                <br />
                {style.fontSize}/{style.lineHeight} · {style.fontWeight}
              </span>
              <span className={text[name]}>Quiet type, clear hierarchy</span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function FoundationsView({
  designSystem,
  mode,
}: {
  designSystem: DesignSystem;
  mode: ThemeMode;
}) {
  return (
    <div className={views.view}>
      <Palettes designSystem={designSystem} />
      <SemanticColors designSystem={designSystem} mode={mode} />
      <TypeScale designSystem={designSystem} />
      <Scales designSystem={designSystem} />
    </div>
  );
}
