import type { DesignSystem } from '@dsg/core';
import styles from './ExampleApp.module.css';
import { PreviewBadge, PreviewButton, PreviewCard, PreviewCheckbox, PreviewInput } from './parts';
import text from './text.module.css';

const MEMBERS = [
  { name: 'Maya Okafor', email: 'maya@northwind.example', role: 'Owner', kind: 'brand' },
  { name: 'Jun Park', email: 'jun@northwind.example', role: 'Admin', kind: 'info' },
  { name: 'Lena Fischer', email: 'lena@northwind.example', role: 'Invited', kind: 'warning' },
] as const;

export function ExampleApp({ designSystem }: { designSystem: DesignSystem }) {
  const { inputStyle } = designSystem.components;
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
          <PreviewBadge kind="info">Note</PreviewBadge>
          <span className={text.bodySm}>Changes apply to everyone right away.</span>
        </div>
        <div className={styles.columns}>
          <PreviewCard>
            <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
              <h3 className={`${text.headingSm} ${styles.title}`}>Workspace</h3>
              <PreviewInput inputStyle={inputStyle} id="ex-name" label="Name" value="Northwind" />
              <PreviewInput
                inputStyle={inputStyle}
                id="ex-email"
                label="Billing email"
                hint="Receipts are sent here"
              />
              <PreviewCheckbox label="Send a weekly summary" checked />
              <div className={styles.actions}>
                <PreviewButton>Save changes</PreviewButton>
                <PreviewButton kind="ghost">Cancel</PreviewButton>
              </div>
            </form>
          </PreviewCard>
          <PreviewCard>
            <h3 className={`${text.headingSm} ${styles.title}`}>Members</h3>
            <ul className={styles.members}>
              {MEMBERS.map((member) => (
                <li key={member.email} className={styles.member}>
                  <span className={styles.memberText}>
                    <span className={text.label}>{member.name}</span>
                    <span className={`${text.caption} ${styles.muted}`}>{member.email}</span>
                  </span>
                  <PreviewBadge kind={member.kind}>{member.role}</PreviewBadge>
                </li>
              ))}
            </ul>
            <PreviewButton kind="outline">Invite member</PreviewButton>
          </PreviewCard>
        </div>
      </main>
    </div>
  );
}
