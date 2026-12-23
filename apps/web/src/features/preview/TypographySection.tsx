import { type DesignSystem, type TypeStyle, toKebabCase } from '@dsg/core';
import { CopyButton } from './Copyable';
import { fontFamilyCss } from './fontFamily';
import { Section } from './Section';
import styles from './TypographySection.module.css';
import text from './text.module.css';
import { typeToken } from './tokenNames';
import views from './views.module.css';

const SPECIMEN = 'Quiet type, clear hierarchy';
const PARAGRAPH =
  'Good type disappears into the work. Lines of about sixty characters are easy to follow, and a calm line height lets the eye find the next line without effort. Headings, labels and captions each get a clear job, so a screen can be scanned before it is read.';
const CODE = 'const color = tokens.primary; // 4f46e5';

const words = (name: string) => toKebabCase(name).replace(/-/g, ' ');

function groups(list: readonly TypeStyle[]): [string, TypeStyle[]][] {
  const byGroup = new Map<string, TypeStyle[]>();
  for (const style of list) byGroup.set(style.group, [...(byGroup.get(style.group) ?? []), style]);
  return [...byGroup];
}

function numbers({ fontSize, lineHeight }: { fontSize: number; lineHeight: number }): string {
  return `${fontSize}/${lineHeight}`;
}

function Specimen({ designSystem, style }: { designSystem: DesignSystem; style: TypeStyle }) {
  const { value, compact } = style;
  const roles = Object.entries(designSystem.typography.roles)
    .filter(([, id]) => id === style.id)
    .map(([role]) => role);
  const [firstRole] = roles;
  const sample = (
    <span
      className={styles.sample}
      style={{
        fontFamily: fontFamilyCss(designSystem, value.fontFamily),
        fontWeight: value.fontWeight,
        fontSize: value.fontSize,
        lineHeight: `${value.lineHeight}px`,
        letterSpacing: value.letterSpacing,
      }}
    >
      {SPECIMEN}
    </span>
  );
  return (
    <li className={styles.row}>
      <span className={styles.meta}>
        <span className={text.label}>{style.label}</span>
        <span className={`${text.caption} ${views.caption}`}>
          {numbers(value)} · weight {value.fontWeight}
          {compact && <> · compact {numbers(compact)}</>}
        </span>
        {roles.length > 0 && (
          <span className={`${text.caption} ${views.caption}`}>
            Used as {roles.map(words).join(', ')}
          </span>
        )}
      </span>
      {firstRole ? <CopyButton token={typeToken(firstRole)}>{sample}</CopyButton> : sample}
    </li>
  );
}

export function TypographySection({ designSystem }: { designSystem: DesignSystem }) {
  const { families, styles: scale } = designSystem.typography;
  return (
    <Section title="Typography">
      <p className={`${text.bodySm} ${views.caption}`}>
        Headings: {families.heading.name} · Body: {families.body.name} · Mono: {families.mono.name}
      </p>
      {groups(scale).map(([group, members]) => (
        <div key={group} className={views.stack}>
          <h4 className={`${text.label} ${styles.group}`}>{group}</h4>
          <ul className={styles.list}>
            {members.map((style) => (
              <Specimen key={style.id} designSystem={designSystem} style={style} />
            ))}
          </ul>
        </div>
      ))}
      <div className={styles.samples}>
        <div className={views.stack}>
          <h4 className={`${text.label} ${styles.group}`}>Paragraph</h4>
          <p className={`${text.bodyMd} ${styles.paragraph}`}>{PARAGRAPH}</p>
        </div>
        <div className={views.stack}>
          <h4 className={`${text.label} ${styles.group}`}>Heading and body</h4>
          <div className={styles.pairing}>
            <p className={`${text.headingLg} ${styles.flush}`}>Plan your week</p>
            <p className={`${text.bodyMd} ${styles.flush}`}>
              Pair a heading with body text and check that the contrast in size and weight is clear.
            </p>
          </div>
        </div>
        <div className={views.stack}>
          <h4 className={`${text.label} ${styles.group}`}>Monospace</h4>
          <pre
            className={`${text.bodySm} ${styles.code}`}
            style={{ fontFamily: fontFamilyCss(designSystem, families.mono.name) }}
          >
            {CODE}
          </pre>
        </div>
      </div>
    </Section>
  );
}
