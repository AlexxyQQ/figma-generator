import type { ReactNode } from 'react';
import text from './text.module.css';
import views from './views.module.css';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={views.section}>
      <h3 className={`${views.sectionTitle} ${text.headingSm}`}>{title}</h3>
      {children}
    </section>
  );
}
