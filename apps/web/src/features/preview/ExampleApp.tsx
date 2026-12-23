import type { DesignSystem } from '@dsg/core';
import { Badge, Button, Card, Checkbox, Input } from '@dsg/ui';
import styles from './ExampleApp.module.css';
import text from './text.module.css';

const MEMBERS = [
  { name: 'Maya Okafor', email: 'maya@northwind.example', role: 'Owner', tone: 'brand' },
  { name: 'Jun Park', email: 'jun@northwind.example', role: 'Admin', tone: 'info' },
  { name: 'Lena Fischer', email: 'lena@northwind.example', role: 'Invited', tone: 'warning' },
] as const;

export function ExampleApp({ designSystem }: { designSystem: DesignSystem }) {
  return (
    <div className={styles.app}>
      <header className={styles.nav}>
        <strong className={text.headingSm}>{designSystem.meta.name}</strong>
        <nav aria-label="Example">
          <ul className={styles.links}>
            <li className={styles.active} aria-current="page">
              Team
            </li>
            <li>Billing</li>
            <li>Activity</li>
          </ul>
        </nav>
      </header>
      <main className={styles.main}>
        <div>
          <h2 className={`${text.headingLg} ${styles.title}`}>Team settings</h2>
          <p className={`${text.bodyMd} ${styles.muted}`}>Manage who can see this workspace.</p>
        </div>
        <div className={styles.notice} role="note">
          <Badge tone="info">Note</Badge>
          <span className={text.bodySm}>Changes apply to everyone right away.</span>
        </div>
        <div className={styles.columns}>
          <Card>
            <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
              <h3 className={`${text.headingSm} ${styles.title}`}>Workspace</h3>
              <Input label="Name" defaultValue="Northwind" />
              <Input label="Billing email" hint="Receipts are sent here" placeholder="Type here" />
              <Checkbox label="Send a weekly summary" defaultChecked />
              <div className={styles.actions}>
                <Button>Save changes</Button>
                <Button variant="ghost">Cancel</Button>
              </div>
            </form>
          </Card>
          <Card>
            <h3 className={`${text.headingSm} ${styles.title}`}>Members</h3>
            <ul className={styles.members}>
              {MEMBERS.map((member) => (
                <li key={member.email} className={styles.member}>
                  <span className={styles.memberText}>
                    <span className={text.label}>{member.name}</span>
                    <span className={`${text.caption} ${styles.muted}`}>{member.email}</span>
                  </span>
                  <Badge tone={member.tone}>{member.role}</Badge>
                </li>
              ))}
            </ul>
            <Button variant="outline">Invite member</Button>
          </Card>
        </div>
      </main>
    </div>
  );
}
