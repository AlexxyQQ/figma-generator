import { BADGE_TYPES, BUTTON_STYLES, type DesignSystem } from '@dsg/core';
import { Badge, Button, Card, CardBody, CardTitle, Checkbox, Input } from '@dsg/ui';
import type { ReactNode } from 'react';
import { Section } from './Section';
import text from './text.module.css';
import styles from './views.module.css';

function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={styles.item}>
      {children}
      <span className={`${styles.caption} ${text.caption}`}>{name}</span>
    </div>
  );
}

export function ComponentsView({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <div className={styles.view}>
      <Section title="Buttons">
        {BUTTON_STYLES.map((kind) => (
          <div key={kind} className={styles.row}>
            <State name={kind}>
              <Button variant={kind}>Button</Button>
            </State>
            <State name="hover">
              <Button variant={kind} data-state="hover">
                Button
              </Button>
            </State>
            <State name="focus">
              <Button variant={kind} data-state="focus">
                Button
              </Button>
            </State>
            <State name="disabled">
              <Button variant={kind} disabled>
                Button
              </Button>
            </State>
          </div>
        ))}
      </Section>
      <Section title={`Inputs (${designSystem.components.inputStyle})`}>
        <div className={styles.grid}>
          <Input label="Default" hint="Helper text" placeholder="Type here" />
          <Input label="Focused" defaultValue="Typing" data-state="focus" />
          <Input label="Error" defaultValue="name@" error="Enter a full email" />
          <Input label="Disabled" defaultValue="Locked" disabled />
        </div>
      </Section>
      <Section title="Checkboxes">
        <div className={styles.row}>
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Mixed" indeterminate />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled, checked" defaultChecked disabled />
        </div>
      </Section>
      <Section title="Cards and badges">
        <div className={styles.grid}>
          <Card>
            <div className={styles.stack}>
              <CardTitle as="h4">Card title</CardTitle>
              <CardBody>A short description that shows body text on a raised surface.</CardBody>
              <div>
                <Button>Action</Button>
              </div>
            </div>
          </Card>
          <Card>
            <div className={styles.row}>
              {BADGE_TYPES.map((tone) => (
                <Badge key={tone} tone={tone}>
                  {tone}
                </Badge>
              ))}
            </div>
          </Card>
        </div>
      </Section>
    </div>
  );
}
