import {
  BADGE_LOOKS,
  type BadgeType,
  BUTTON_LOOKS,
  type ButtonStyle,
  COMPONENT_TEXT,
  type DesignSystem,
} from '@dsg/core';
import type { ReactNode } from 'react';
import { PreviewBadge, PreviewButton, PreviewCard, PreviewCheckbox, PreviewInput } from './parts';
import { Section } from './Section';
import text from './text.module.css';
import styles from './views.module.css';

const BUTTON_KINDS = Object.keys(BUTTON_LOOKS) as ButtonStyle[];
const BADGE_KINDS = Object.keys(BADGE_LOOKS) as BadgeType[];

function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={styles.item}>
      {children}
      <span className={`${styles.caption} ${text.caption}`}>{name}</span>
    </div>
  );
}

export function ComponentsView({ designSystem }: { designSystem: DesignSystem }) {
  const { inputStyle } = designSystem.components;
  return (
    <div className={styles.view}>
      <Section title="Buttons">
        {BUTTON_KINDS.map((kind) => (
          <div key={kind} className={styles.row}>
            <State name={`${kind}`}>
              <PreviewButton kind={kind}>Button</PreviewButton>
            </State>
            <State name="hover">
              <PreviewButton kind={kind} forced="hover">
                Button
              </PreviewButton>
            </State>
            <State name="focus">
              <PreviewButton kind={kind} forced="focus">
                Button
              </PreviewButton>
            </State>
            <State name="disabled">
              <PreviewButton kind={kind} disabled>
                Button
              </PreviewButton>
            </State>
          </div>
        ))}
      </Section>
      <Section title={`Inputs (${inputStyle})`}>
        <div className={styles.grid}>
          <PreviewInput
            inputStyle={inputStyle}
            id="pv-in-default"
            label="Default"
            hint="Helper text"
          />
          <PreviewInput
            inputStyle={inputStyle}
            id="pv-in-focus"
            label="Focused"
            value="Typing"
            forcedFocus
          />
          <PreviewInput
            inputStyle={inputStyle}
            id="pv-in-error"
            label="Error"
            value="name@"
            error="Enter a full email"
          />
          <PreviewInput
            inputStyle={inputStyle}
            id="pv-in-disabled"
            label="Disabled"
            value="Locked"
            disabled
          />
        </div>
      </Section>
      <Section title="Checkboxes">
        <div className={styles.row}>
          <PreviewCheckbox label="Unchecked" />
          <PreviewCheckbox label="Checked" checked />
          <PreviewCheckbox label="Mixed" indeterminate />
          <PreviewCheckbox label="Disabled" disabled />
          <PreviewCheckbox label="Disabled, checked" checked disabled />
        </div>
      </Section>
      <Section title="Cards and badges">
        <div className={styles.grid}>
          <PreviewCard>
            <div className={styles.stack}>
              <h4 className={text[COMPONENT_TEXT.cardTitle]} style={{ margin: 0 }}>
                Card title
              </h4>
              <p className={text[COMPONENT_TEXT.cardBody]} style={{ margin: 0 }}>
                A short description that shows body text on a raised surface.
              </p>
              <div>
                <PreviewButton>Action</PreviewButton>
              </div>
            </div>
          </PreviewCard>
          <PreviewCard>
            <div className={styles.row}>
              {BADGE_KINDS.map((kind) => (
                <PreviewBadge key={kind} kind={kind}>
                  {kind}
                </PreviewBadge>
              ))}
            </div>
          </PreviewCard>
        </div>
      </Section>
    </div>
  );
}
